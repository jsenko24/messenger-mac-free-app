const {
  app, BrowserWindow, WebContentsView, Menu, Notification, ipcMain, session, shell, dialog,
  systemPreferences, nativeTheme, net, clipboard, desktopCapturer, powerSaveBlocker, screen
} = require('electron');
const fs = require('fs');
const path = require('path');
const { HOME, INSIDE, parse, isMeta, route, isCall, cleanLink } = require('./policy');
const { Unread } = require('./unread');
const { Settings, SOUNDS } = require('./settings');

const STRIP = 30; // wysokość paska z przyciskami okna
const PARTITION = 'persist:messenger';
const PAGE_CSS = fs.readFileSync(path.join(__dirname, 'page.css'), 'utf8');
const SYSTEM_SOUNDS = new Set(['Glass', 'Ping', 'Pop', 'Tink', 'Hero', 'Funk', 'Submarine']);

// Facebook ma widzieć zwykłego Chrome'a.
app.userAgentFallback = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome.split('.')[0]}.0.0.0 Safari/537.36`;

let settings, win, view, prefsWin, quitting = false;
let state = { screen: 'loading', look: {} };
let lockTimer = null, unlocking = false, lastGood = HOME, failed = false;
const unread = new Unread();
const notes = new Set();   // trzymamy powiadomienia, żeby kliknięcie zawsze działało
const calls = new Set();   // okna rozmów
let callNote = null;

const page = () => (view && !view.webContents.isDestroyed() ? view.webContents : null);
const load = url => page()?.loadURL(url).catch(() => {}); // błąd obsługuje did-fail-load
const dark = () => nativeTheme.shouldUseDarkColors;
const pref = key => settings.data[key];

/* ---------- stan okna ---------- */
function pushState() {
  if (!win || win.isDestroyed()) return;
  for (const w of [win, prefsWin]) if (w && !w.isDestroyed()) w.webContents.send('ui:state', { ...state, dark: dark() });
}
function show(screenName) {
  state.screen = screenName;
  view.setVisible(screenName === 'ready');
  if (screenName === 'ready') page()?.focus();
  pushState();
}
function layout() {
  if (!win || win.isDestroyed()) return;
  const { width, height } = win.getContentBounds();
  view.setBounds({ x: 0, y: STRIP, width, height: Math.max(0, height - STRIP) });
}

/* ---------- sesja: uprawnienia, pobieranie, udostępnianie ekranu ---------- */
const ALLOWED = new Set(['media', 'notifications', 'fullscreen', 'clipboard-sanitized-write', 'speaker-selection', 'display-capture']);
function setupSession() {
  const ses = session.fromPartition(PARTITION);
  ses.setUserAgent(app.userAgentFallback, 'pl-PL,pl,en-US,en');
  ses.setPermissionRequestHandler(async (wc, permission, done, details) => {
    if (!ALLOWED.has(permission) || !isMeta(details.requestingUrl || wc?.getURL())) return done(false);
    if (permission === 'media') {
      const types = details.mediaTypes || [];
      for (const [type, device, label] of [['audio', 'microphone', 'mikrofonu'], ['video', 'camera', 'kamery']]) {
        if (types.includes(type) && !(await systemPreferences.askForMediaAccess(device))) { explainAccess(device, label); return done(false); }
      }
    }
    done(true);
  });
  ses.setPermissionCheckHandler((_wc, permission, origin) => ALLOWED.has(permission) && isMeta(origin));
  ses.setDisplayMediaRequestHandler(async (request, done) => {
    if (!isMeta(request.securityOrigin)) return done({});
    try {
      // Nowszy macOS pokazuje własny wybór okna i nie dochodzi tutaj. Starszy musi zapytać, zanim cokolwiek udostępni.
      const { response } = await dialog.showMessageBox({ message: 'Udostępnić cały ekran w tej rozmowie?', detail: 'Rozmówcy zobaczą wszystko, co jest na głównym ekranie.', buttons: ['Udostępnij', 'Nie udostępniaj'], defaultId: 1, cancelId: 1 });
      if (response !== 0) return done({});
      const [first] = await desktopCapturer.getSources({ types: ['screen'] });
      done(first ? { video: first } : {});
    } catch { done({}); }
  }, { useSystemPicker: true });
  ses.on('will-download', (_e, item) => {
    item.setSavePath(freePath(app.getPath('downloads'), item.getFilename()));
    item.on('updated', () => { if (item.getTotalBytes()) win?.setProgressBar(item.getReceivedBytes() / item.getTotalBytes()); });
    item.once('done', (_event, result) => {
      win?.setProgressBar(-1);
      if (result !== 'completed') return;
      app.dock?.downloadFinished(item.getSavePath());
      post({ title: 'Pobrano plik', body: path.basename(item.getSavePath()), silent: true }, () => shell.showItemInFolder(item.getSavePath()));
    });
  });
}
function freePath(dir, name) {
  const { name: base, ext } = path.parse(path.basename(name) || 'plik');
  for (let n = 1; ; n++) {
    const file = path.join(dir, n === 1 ? base + ext : `${base} (${n})${ext}`);
    if (!fs.existsSync(file)) return file;
  }
}
async function explainAccess(device, label) {
  const { response } = await dialog.showMessageBox(win, {
    message: `Messenger nie ma dostępu do ${label}`, detail: 'Włącz go w Ustawieniach systemowych, a potem zadzwoń jeszcze raz.',
    buttons: ['Otwórz ustawienia', 'Zamknij'], defaultId: 0, cancelId: 1
  });
  if (response === 0) shell.openExternal(`x-apple.systempreferences:com.apple.preference.security?Privacy_${device === 'camera' ? 'Camera' : 'Microphone'}`);
}

/* ---------- strona i okna rozmów ---------- */
const webPreferences = extra => ({ partition: PARTITION, contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: true, ...extra });

function openOutside(url) {
  const clean = cleanLink(url);
  if (clean) shell.openExternal(clean);
}
function contextMenu(wc, p) {
  const items = [];
  const chat = wc === page() && isMeta(p.linkURL) && (parse(p.linkURL).pathname.match(/\/t\/([^/]+)/) || [])[1];
  if (chat) items.push({ label: pref('pins').some(x => x.id === chat) ? 'Odepnij czat' : 'Przypnij czat', click: () => wc.send('page:do', 'pinId', chat) }, { type: 'separator' });
  for (const word of p.dictionarySuggestions) items.push({ label: word, click: () => wc.replaceMisspelling(word) });
  if (p.misspelledWord) items.push({ label: 'Dodaj do słownika', click: () => wc.session.addWordToSpellCheckerDictionary(p.misspelledWord) }, { type: 'separator' });
  if (p.isEditable) items.push({ label: 'Wytnij', role: 'cut' });
  if (p.isEditable || p.selectionText) items.push({ label: 'Kopiuj', role: 'copy' });
  if (p.isEditable) items.push({ label: 'Wklej', role: 'paste' });
  if (p.linkURL) items.push({ label: 'Kopiuj link', click: () => clipboard.writeText(cleanLink(p.linkURL) || p.linkURL) });
  if (p.mediaType === 'image') items.push({ label: 'Kopiuj zdjęcie', click: () => wc.copyImageAt(p.x, p.y) }, { label: 'Zapisz zdjęcie', click: () => wc.downloadURL(p.srcURL) });
  if (items.length) Menu.buildFromTemplate(items).popup();
}
function wire(wc, isMain) {
  wc.on('context-menu', (_e, p) => contextMenu(wc, p));
  wc.setWindowOpenHandler(({ url }) => {
    // Rozmowa startuje jako puste okno i dopiero potem dostaje adres.
    if (url === 'about:blank' || isCall(url)) {
      return { action: 'allow', overrideBrowserWindowOptions: {
        width: 1000, height: 700, minWidth: 420, minHeight: 420, title: 'Rozmowa', backgroundColor: '#000000', autoHideMenuBar: true,
        parent: undefined, webPreferences: webPreferences({ backgroundThrottling: false })
      } };
    }
    const kind = route(url);
    if (kind === 'file') wc.downloadURL(url);
    else if (kind === 'inside' && page()) load(url);
    else openOutside(url);
    return { action: 'deny' };
  });
  wc.on('did-create-window', child => {
    calls.add(child);
    const awake = powerSaveBlocker.start('prevent-display-sleep');
    child.setAlwaysOnTop(pref('alwaysOnTop'));
    wire(child.webContents, false);
    child.on('closed', () => { calls.delete(child); powerSaveBlocker.stop(awake); });
  });
  const guard = event => {
    if (event.url === 'about:blank') return;
    const kind = route(event.url);
    if (kind === 'inside' || kind === 'home') return;
    event.preventDefault();
    if (kind === 'file') wc.downloadURL(event.url); else openOutside(event.url);
  };
  wc.on('will-navigate', guard);
  if (isMain) wc.on('will-redirect', event => { if (event.isMainFrame && route(event.url) === 'outside' && !isMeta(event.url)) guard(event); });
}

function createWindow() {
  const saved = pref('bounds');
  const fits = saved && screen.getAllDisplays().some(({ workArea: a }) => saved.x < a.x + a.width - 60 && saved.x + saved.width > a.x + 60 && saved.y >= a.y - 10 && saved.y < a.y + a.height - 60);
  win = new BrowserWindow({
    width: 1080, height: 740, ...(fits ? saved : {}), minWidth: 420, minHeight: 480, show: false, title: 'Messenger',
    titleBarStyle: 'hidden', trafficLightPosition: { x: 13, y: 9 }, backgroundColor: dark() ? '#000000' : '#ffffff',
    alwaysOnTop: pref('alwaysOnTop'),
    webPreferences: { preload: path.join(__dirname, 'ui-preload.js'), contextIsolation: true, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'shell.html'));
  view = new WebContentsView({ webPreferences: webPreferences({ preload: path.join(__dirname, 'page.js') }) });
  view.setBackgroundColor(dark() ? '#000000' : '#ffffff');
  view.setVisible(false);
  win.contentView.addChildView(view);
  layout();
  const wc = view.webContents;
  wire(wc, true);

  wc.on('did-start-navigation', e => { if (e.isMainFrame && !e.isSameDocument) { failed = false; unread.clear(); } });
  wc.on('did-navigate', (_e, url) => landed(url));
  wc.on('did-navigate-in-page', (_e, url, isMainFrame) => { if (isMainFrame) landed(url, true); });
  wc.on('dom-ready', () => { wc.setZoomLevel(pref('zoom')); if (failed) return; if (state.screen === 'loading' || state.screen === 'offline') show('ready'); });
  wc.on('did-fail-load', (_e, code, _d, _url, isMainFrame) => { if (!isMainFrame || code === -3) return; failed = true; if (state.screen !== 'locked') show('offline'); });
  // Internet wrócił: czaty wczytują się same.
  setInterval(() => { if (failed && net.isOnline() && !wc.isDestroyed() && !wc.isLoading()) load(lastGood); }, 8000);
  wc.on('render-process-gone', (_e, info) => { if (!quitting && info.reason !== 'clean-exit') setTimeout(() => page()?.reload(), 1000); });

  for (const name of ['resize', 'enter-full-screen', 'leave-full-screen']) win.on(name, layout);
  const remember = () => { if (!win.isFullScreen() && !win.isMinimized()) settings.set({ bounds: win.getNormalBounds() }); };
  win.on('resized', remember);
  win.on('moved', remember);
  win.on('page-title-updated', e => e.preventDefault());
  win.on('focus', () => { clearTimeout(lockTimer); if (state.screen === 'ready') page()?.focus(); });
  win.on('blur', scheduleLock);
  win.on('hide', scheduleLock);
  // Czerwony przycisk chowa okno, żeby wiadomości i połączenia nadal przychodziły.
  win.on('close', event => {
    if (quitting) return;
    event.preventDefault();
    if (!win.isFullScreen()) return win.hide();
    win.once('leave-full-screen', () => win.hide());
    win.setFullScreen(false);
  });
}

function landed(url, inPage) {
  const kind = route(url);
  if (kind === 'home') return load(HOME);
  if (kind === 'inside') { if (/^\/messages/.test(parse(url).pathname)) lastGood = url; return; }
  if (!isMeta(url)) return;
  // Strona sama przeszła gdzieś poza czaty: pokazujemy to w przeglądarce i wracamy.
  openOutside(url);
  load(inPage ? lastGood : HOME);
}

async function signedIn() {
  const found = await session.fromPartition(PARTITION).cookies.get({ url: HOME, name: 'c_user' });
  return found.length > 0;
}
async function begin() {
  if (!(await signedIn())) return show('welcome');
  if (pref('touchID')) { load(HOME); return show('locked'); }
  show('loading');
  load(HOME);
}
function present() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  if (state.screen === 'locked') unlock();
}

/* ---------- blokada Touch ID ---------- */
function scheduleLock() {
  clearTimeout(lockTimer);
  if (!pref('touchID') || state.screen !== 'ready') return;
  lockTimer = setTimeout(() => { if (!win.isFocused() && !calls.size) lock(); }, pref('lockDelay') * 1000);
}
async function lock() { if (pref('touchID') && await signedIn()) show('locked'); }
async function unlock() {
  if (unlocking || state.screen !== 'locked') return;
  if (!systemPreferences.canPromptTouchID()) { state.lockNote = 'Touch ID jest teraz niedostępne. Otwórz pokrywę Maca i spróbuj ponownie.'; return pushState(); }
  unlocking = true;
  try { await systemPreferences.promptTouchID('otworzyć Twoje czaty'); state.lockNote = ''; show(failed ? 'offline' : 'ready'); }
  catch { state.lockNote = 'Nie udało się odblokować. Spróbuj jeszcze raz.'; pushState(); }
  finally { unlocking = false; }
}

/* ---------- powiadomienia ---------- */
function soundName(name) {
  if (!name || name === 'none') return undefined;
  return SYSTEM_SOUNDS.has(name) ? name : `${name}.aiff`;
}
function post(options, onClick) {
  if (!Notification.isSupported()) return null;
  const note = new Notification(options);
  notes.add(note);
  note.on('click', () => { notes.delete(note); onClick?.(); });
  note.on('close', () => notes.delete(note));
  note.on('failed', (_e, error) => { notes.delete(note); console.error('notification', error); });
  note.show();
  return note;
}
function notifyMessage({ href, name, preview }) {
  const secret = !pref('preview') || pref('touchID') && state.screen === 'locked';
  const sound = pref('contactSounds')[name] || pref('sound');
  post({
    title: secret ? 'Messenger' : name || 'Messenger', body: secret ? 'Masz nową wiadomość' : preview || 'Nowa wiadomość',
    silent: sound === 'none', sound: soundName(sound)
  }, () => { present(); page()?.send('page:do', 'open', href); });
  if (pref('bounce') && !win.isFocused()) app.dock?.bounce('informational');
}
function setBadge() { app.dock?.setBadge(pref('badge') && unread.count ? String(unread.count) : ''); }

const fromPage = event => page() && event.sender === page() && event.senderFrame === page().mainFrame && isMeta(event.senderFrame.url);
ipcMain.on('page:boot', event => { event.returnValue = { inside: INSIDE.source, css: PAGE_CSS, dark: dark(), info: pref('infoPanel'), pins: pref('pins') }; });
ipcMain.on('page:outside', (event, url) => { if (fromPage(event) && route(url) === 'outside') openOutside(url); });
ipcMain.on('page:pins', (event, pins) => { if (fromPage(event) && Array.isArray(pins)) settings.set({ pins: pins.map(p => ({ id: String(p?.id), href: String(p?.href), name: String(p?.name), avatar: String(p?.avatar || '') })) }); });
ipcMain.on('page:info', (event, on) => { if (fromPage(event)) settings.set({ infoPanel: on === true }); });
ipcMain.on('page:look', (event, look) => { if (fromPage(event)) { state.look = look; pushState(); } });
ipcMain.on('page:rows', (event, rows, baseline) => {
  if (!fromPage(event) || !Array.isArray(rows)) return;
  const clean = rows.filter(r => typeof r?.href === 'string' && r.href.startsWith('/')).map(r => ({ href: r.href, name: String(r.name), preview: String(r.preview), unread: !!r.unread, muted: !!r.muted, old: !!r.old }));
  const fresh = unread.update(clean, baseline === true);
  setBadge();
  if (!pref('notifications') || win.isVisible() && win.isFocused() && state.screen === 'ready' && !pref('notifyWhenActive')) return;
  fresh.slice(0, 3).forEach(notifyMessage);
});
ipcMain.on('page:call', (event, who) => {
  if (!fromPage(event)) return;
  callNote?.close();
  callNote = null;
  if (!who || win.isVisible() && win.isFocused()) return;
  // Blokada chowa treść czatów, ale o połączeniu trzeba wiedzieć od razu.
  callNote = post({ title: pref('preview') ? String(who) : 'Messenger', body: 'Dzwoni do Ciebie. Kliknij, żeby odebrać.', silent: false }, present);
  app.dock?.bounce('critical');
});

/* ---------- ustawienia ---------- */
const fromUi = event => [win, prefsWin].some(w => w && !w.isDestroyed() && event.sender === w.webContents);
const snapshot = async () => ({
  settings: settings.all, sounds: SOUNDS, name: app.name, version: app.getVersion(), state: { ...state, dark: dark() },
  touch: systemPreferences.canPromptTouchID(), login: app.getLoginItemSettings().openAtLogin, signedIn: await signedIn()
});
function apply(patch) {
  settings.set(patch);
  if ('theme' in patch) nativeTheme.themeSource = pref('theme');
  if ('spellcheck' in patch) spelling();
  if ('zoom' in patch) page()?.setZoomLevel(pref('zoom'));
  if ('alwaysOnTop' in patch) win.setAlwaysOnTop(pref('alwaysOnTop'));
  if ('badge' in patch) setBadge();
  buildMenu();
}
const spelling = () => {
  const ses = session.fromPartition(PARTITION);
  ses.setSpellCheckerEnabled(pref('spellcheck'));
};
ipcMain.handle('ui:get', event => fromUi(event) ? snapshot() : null);
ipcMain.handle('ui:set', async (event, patch) => {
  if (!fromUi(event) || !patch) return null;
  if (typeof patch.login === 'boolean') app.setLoginItemSettings({ openAtLogin: patch.login });
  // Wyłączenie blokady też wymaga odcisku, inaczej blokada nic by nie dawała.
  if (typeof patch.touchID === 'boolean' && patch.touchID !== pref('touchID')) {
    try { await systemPreferences.promptTouchID(patch.touchID ? 'włączyć blokadę czatów' : 'wyłączyć blokadę czatów'); }
    catch { delete patch.touchID; }
  }
  apply(patch);
  return snapshot();
});
const commands = {
  login: () => { show('loading'); load(HOME); },
  retry: () => { show('loading'); load(lastGood); },
  unlock,
  test: () => { post({ title: 'Powiadomienia działają', body: 'Tak będzie wyglądać nowa wiadomość.', silent: pref('sound') === 'none', sound: soundName(pref('sound')) }, present); },
  notificationSettings: () => shell.openExternal('x-apple.systempreferences:com.apple.Notifications-Settings.extension'),
  signOut: async () => {
    const { response } = await dialog.showMessageBox(prefsWin || win, {
      type: 'warning', message: 'Wylogować się z Messengera na tym Macu?', buttons: ['Wyloguj', 'Zostań'], defaultId: 1, cancelId: 1,
      detail: 'Czaty zostaną na Facebooku. Przy szyfrowanych czatach po ponownym zalogowaniu może być potrzebny kod PIN.'
    });
    if (response !== 0) return;
    unread.clear();
    setBadge();
    page().stop();
    await session.fromPartition(PARTITION).clearStorageData();
    settings.set({ touchID: false, pins: [] });
    state.look = {};
    show('welcome');
  }
};
ipcMain.handle('ui:run', async (event, name) => { if (fromUi(event) && Object.hasOwn(commands, name)) await commands[name](); });

function openPrefs() {
  if (state.screen === 'locked') return present();
  if (prefsWin) return prefsWin.focus();
  prefsWin = new BrowserWindow({
    width: 760, height: 560, minWidth: 640, minHeight: 440, show: false, title: 'Ustawienia', titleBarStyle: 'hidden', trafficLightPosition: { x: 13, y: 12 },
    minimizable: false, fullscreenable: false, backgroundColor: dark() ? '#000000' : '#ffffff',
    webPreferences: { preload: path.join(__dirname, 'ui-preload.js'), contextIsolation: true, sandbox: true }
  });
  prefsWin.loadFile(path.join(__dirname, 'settings.html'));
  prefsWin.once('ready-to-show', () => prefsWin.show());
  prefsWin.on('closed', () => { prefsWin = null; });
}

function buildMenu() {
  const go = (action, arg) => () => { if (state.screen !== 'ready') return present(); present(); page()?.send('page:do', action, arg); };
  const zoom = level => () => apply({ zoom: Math.min(4, Math.max(-2, level)) });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Messenger', submenu: [
      { label: `O aplikacji ${app.name}`, role: 'about' }, { type: 'separator' },
      { label: 'Ustawienia…', accelerator: 'Cmd+,', click: openPrefs },
      { label: 'Zablokuj teraz', accelerator: 'Cmd+Shift+L', enabled: pref('touchID'), click: lock }, { type: 'separator' },
      { label: 'Ukryj Messengera', role: 'hide' }, { label: 'Ukryj pozostałe', role: 'hideOthers' }, { type: 'separator' },
      { label: 'Zakończ Messengera', role: 'quit' }
    ] },
    { label: 'Plik', submenu: [
      { label: 'Nowa wiadomość', accelerator: 'Cmd+N', click: go('compose') },
      { label: 'Zamknij okno', role: 'close' }
    ] },
    { label: 'Edycja', submenu: [
      { label: 'Cofnij', role: 'undo' }, { label: 'Ponów', role: 'redo' }, { type: 'separator' },
      { label: 'Wytnij', role: 'cut' }, { label: 'Kopiuj', role: 'copy' }, { label: 'Wklej', role: 'paste' },
      { label: 'Wklej bez formatowania', role: 'pasteAndMatchStyle' }, { label: 'Zaznacz wszystko', role: 'selectAll' }
    ] },
    { label: 'Czaty', submenu: [
      { label: 'Szukaj', accelerator: 'Cmd+K', click: go('search') }, { type: 'separator' },
      { label: 'Przypnij lub odepnij czat', accelerator: 'Cmd+Shift+P', click: go('pin') },
      { label: 'Następny czat', accelerator: 'Ctrl+Tab', click: go('step', 1) },
      { label: 'Poprzedni czat', accelerator: 'Ctrl+Shift+Tab', click: go('step', -1) }, { type: 'separator' },
      ...Array.from({ length: 9 }, (_, n) => ({ label: `Czat ${n + 1}`, accelerator: `Cmd+${n + 1}`, click: go('nth', n) }))
    ] },
    { label: 'Widok', submenu: [
      ...[['Ciemny', 'dark'], ['Jasny', 'light'], ['Jak w systemie', 'system']].map(([label, value]) => ({ label, type: 'radio', checked: pref('theme') === value, click: () => apply({ theme: value }) })),
      { type: 'separator' },
      { label: 'Większy tekst', accelerator: 'Cmd+Plus', click: () => zoom(pref('zoom') + 0.5)() },
      { label: 'Mniejszy tekst', accelerator: 'Cmd+-', click: () => zoom(pref('zoom') - 0.5)() },
      { label: 'Domyślny rozmiar', accelerator: 'Cmd+0', click: zoom(0) }, { type: 'separator' },
      { label: 'Pokaż lub schowaj informacje o czacie', accelerator: 'Cmd+I', click: go('info') },
      { label: 'Zawsze na wierzchu', type: 'checkbox', checked: pref('alwaysOnTop'), click: item => apply({ alwaysOnTop: item.checked }) },
      { label: 'Odśwież', accelerator: 'Cmd+R', click: () => { if (state.screen === 'ready') page()?.reload(); } },
      { label: 'Pełny ekran', role: 'togglefullscreen' }
    ] },
    { label: 'Okno', role: 'window', submenu: [
      { label: 'Minimalizuj', role: 'minimize' }, { label: 'Powiększ', role: 'zoom' }, { type: 'separator' },
      { label: 'Pokaż Messengera', accelerator: 'Cmd+Shift+M', click: present }
    ] }
  ]));
}

/* ---------- start ---------- */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', present);
  app.on('activate', present);
  app.on('before-quit', () => { quitting = true; if (settings) session.fromPartition(PARTITION).cookies.flushStore().catch(() => {}); });
  app.on('window-all-closed', () => {});
  app.whenReady().then(async () => {
    settings = new Settings(app.getPath('userData'), path.join(app.getPath('appData'), 'macbook-messenger', 'settings.json'));
    nativeTheme.themeSource = pref('theme');
    app.setAboutPanelOptions({ credits: 'Nieoficjalna aplikacja, niezwiązana z firmą Meta.', copyright: '' });
    setupSession();
    spelling();
    buildMenu();
    createWindow();
    nativeTheme.on('updated', () => {
      page()?.send('page:theme', dark());
      view.setBackgroundColor(dark() ? '#000000' : '#ffffff');
      win.setBackgroundColor(dark() ? '#000000' : '#ffffff');
      pushState();
    });
    win.once('ready-to-show', () => {
      if (pref('startHidden') && app.getLoginItemSettings().wasOpenedAtLogin) return;
      present();
    });
    await begin();
  });
}
