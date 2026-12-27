// Działa obok strony Facebooka, w odizolowanym świecie: widzi listę czatów, ale strona nie widzi tego kodu.
const { ipcRenderer, webFrame, contextBridge } = require('electron');
const boot = ipcRenderer.sendSync('page:boot');
const inside = new RegExp(boot.inside);
const isChat = () => /^\/(messages|t\/|messenger_media)/.test(location.pathname);
let css = null;

if (window === window.top && /(^|\.)facebook\.com$/.test(location.hostname)) start();

function start() {
  // Powiadomienia pokazuje aplikacja. Strona dostaje cichą atrapę, więc nie ma podwójnych.
  contextBridge.executeInMainWorld({ func: () => {
    class Quiet extends EventTarget {
      constructor(title) { super(); this.title = String(title); this.onclick = null; }
      close() {}
      static get permission() { return 'granted'; }
      static requestPermission(done) { done?.('granted'); return Promise.resolve('granted'); }
    }
    Object.defineProperty(window, 'Notification', { value: Quiet, writable: true, configurable: true });
    if (window.ServiceWorkerRegistration) ServiceWorkerRegistration.prototype.showNotification = () => Promise.resolve();
  } });
  applyCss(boot.css);
  applyTheme(boot.dark);
  ipcRenderer.on('page:css', (_e, text) => applyCss(text));
  ipcRenderer.on('page:theme', (_e, dark) => { boot.dark = dark; applyTheme(dark); report(); });
  ipcRenderer.on('page:pins', (_e, list) => { pins = list; placePins(); });
  ipcRenderer.on('page:do', (_e, action, arg) => actions[action]?.(arg));
  document.addEventListener('click', guardLink, true);
  document.addEventListener('DOMContentLoaded', watch, { once: true });
}

function applyCss(text) {
  if (css) webFrame.removeInsertedCSS(css);
  css = webFrame.insertCSS(text, { cssOrigin: 'author' });
}

function applyTheme(dark) {
  const html = document.documentElement;
  if (!html) return;
  const want = dark ? '__fb-dark-mode' : '__fb-light-mode';
  const drop = dark ? '__fb-light-mode' : '__fb-dark-mode';
  if (html.classList.contains(drop)) html.classList.remove(drop);
  if (!html.classList.contains(want)) html.classList.add(want);
  if (html.toggleAttribute) html.toggleAttribute('data-mm-chat', isChat());
}

// Profil, post czy grupa otwierają się w przeglądarce, nie zamiast czatu.
function guardLink(event) {
  const link = event.target?.closest?.('a[href]');
  if (!link || event.button !== 0) return;
  let url;
  try { url = new URL(link.href, location.href); } catch { return; }
  if (!/(^|\.)facebook\.com$/.test(url.hostname) || /^lm?\./.test(url.hostname)) return;
  if (inside.test(url.pathname) || link.getAttribute('href').startsWith('#') || !isChat()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  ipcRenderer.send('page:outside', url.href);
}

const listNav = () => document.querySelector('[role="navigation"]:has(a[href*="/t/"])');
const chatLinks = () => {
  const seen = new Set();
  return [...(listNav()?.querySelectorAll('a[href*="/t/"]') || [])].filter(a => {
    const href = a.getAttribute('href');
    if (!/\/t\/[^/?]+/.test(href)) return false; // nagłówek „Czaty” też jest linkiem
    return !seen.has(href) && seen.add(href);
  });
};

// Przypięte czaty. Facebook tego nie ma, więc lista żyje w aplikacji. Wierszy Facebooka nie przenosimy, zmienia się tylko ich kolejność na ekranie.
let pins = boot.pins || [], menuChat = null, menuButton = null;
const PIN = 'M12.5 1.8 18.2 7.5l-1.3 1.3-.9-.2-3.3 3.3.2 3.3-1.4 1.4-3.6-3.6L3.400 17.500l-.9-.9 4.500-4.500L3.400 8.500l1.4-1.4 3.300.2 3.300-3.300-.2-.9z';
const chatId = href => (String(href).match(/\/t\/([^/?]+)/) || [])[1] || '';
const listItem = link => {
  let el = link.closest('[role="row"]') || link;
  while (el.parentElement && el.parentElement.children.length < 2 && el.parentElement.getAttribute('role') !== 'navigation') el = el.parentElement;
  return el;
};
const pinIndex = id => pins.findIndex(p => p.id === id);
function orderedLinks() {
  const rank = a => { const i = pinIndex(chatId(a.getAttribute('href'))); return i < 0 ? pins.length : i; };
  return chatLinks().sort((a, b) => rank(a) - rank(b));
}
function describe(link) {
  const name = [...link.querySelectorAll('[dir="auto"]')].map(e => e.textContent.trim()).find(Boolean) || link.getAttribute('aria-label') || '';
  const src = link.querySelector('img')?.src || '';
  return { id: chatId(link.getAttribute('href')), href: link.getAttribute('href'), name: name.slice(0, 100), avatar: src.startsWith('https://') ? src : '' };
}
function togglePin(id) {
  if (pinIndex(id) >= 0) pins = pins.filter(p => p.id !== id);
  else {
    const link = chatLinks().find(a => chatId(a.getAttribute('href')) === id);
    if (!link) return;
    pins = [...pins, describe(link)];
  }
  ipcRenderer.send('page:pins', pins);
  placePins();
}
// Czat, którego Facebook jeszcze nie wczytał (dawno nieużywany), dostaje własny prosty wiersz.
function ghostRow(pin) {
  const a = document.createElement('a'), face = document.createElement('span'), name = document.createElement('span');
  a.className = 'mm-ghost';
  a.dataset.mmGhost = pin.id;
  a.setAttribute('role', 'link');
  a.href = '#';
  face.textContent = pin.name.slice(0, 1).toUpperCase();
  if (pin.avatar) { const img = new Image(); img.alt = ''; img.onerror = () => img.remove(); img.src = pin.avatar; face.append(img); }
  name.textContent = pin.name;
  a.append(face, name);
  a.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); actions.open(pin.href); });
  return a;
}
function placePins() {
  const nav = listNav();
  if (!nav) return;
  const links = chatLinks();
  const items = links.map(a => [chatId(a.getAttribute('href')), listItem(a), a]);
  const box = items[0]?.[1].parentElement;
  // Filtr „Nieprzeczytane” i wyniki szukania pokazują tylko to, co pasuje.
  const tab = nav.querySelector('[role="tab"]');
  const all = !tab || tab.getAttribute('aria-selected') === 'true';
  const loaded = new Set();
  for (const [id, el] of items) {
    const at = pinIndex(id);
    if (el.parentElement !== box) continue;
    loaded.add(id);
    const order = at < 0 ? '' : String(at - 1000);
    if (el.style.order !== order) el.style.order = order;
    if (el.hasAttribute('data-mm-pin') !== at >= 0) el.toggleAttribute('data-mm-pin', at >= 0);
  }
  if (box && pins.length && !box.hasAttribute('data-mm-list')) box.setAttribute('data-mm-list', '');
  for (const ghost of nav.querySelectorAll('[data-mm-ghost]')) {
    if (!all || loaded.has(ghost.dataset.mmGhost) || pinIndex(ghost.dataset.mmGhost) < 0 || ghost.parentElement !== box) ghost.remove();
  }
  if (!all || !box) return;
  pins.forEach((pin, at) => {
    let ghost = nav.querySelector(`[data-mm-ghost="${CSS.escape(pin.id)}"]`);
    if (loaded.has(pin.id)) return;
    if (!ghost) { ghost = ghostRow(pin); box.append(ghost); }
    if (ghost.style.order !== String(at - 1000)) ghost.style.order = String(at - 1000);
  });
}
// „Przypnij czat” na górze menu „⋯” przy czacie.
document.addEventListener('click', event => {
  const button = event.target.closest?.('[role="navigation"] [role="row"] [role="button"][aria-label]');
  if (!event.isTrusted || !button) return;
  const link = button.closest('[role="row"]').querySelector('a[href*="/t/"]');
  menuChat = link ? chatId(link.getAttribute('href')) : null;
  menuButton = button;
}, true);
function addMenuItem() {
  if (!menuChat) return;
  const first = [...document.querySelectorAll('[role="menu"]')].pop()?.querySelector('[role="menuitem"]');
  if (!first || first.parentElement.querySelector('[data-mm-menu]')) return;
  const id = menuChat, item = first.cloneNode(true);
  item.setAttribute('data-mm-menu', '');
  const svg = item.querySelector('svg');
  if (svg) { const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path'); shape.setAttribute('d', PIN); svg.replaceChildren(shape); }
  const words = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
  let done = false;
  while (words.nextNode()) if (words.currentNode.data.trim()) { words.currentNode.data = done ? '' : pinIndex(id) < 0 ? 'Przypnij czat' : 'Odepnij czat'; done = true; }
  const run = event => { event.preventDefault(); event.stopPropagation(); menuChat = null; menuButton?.click(); togglePin(id); };
  item.addEventListener('click', run);
  item.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') run(event); });
  first.before(item);
}

// Panel informacji: domyślnie schowany, a wybór zostaje na kolejne czaty i uruchomienia.
let wantInfo = boot.info === true, infoClicks = 0, infoPath = '';
const infoButton = () => [...document.querySelectorAll('[role="main"] [aria-expanded][aria-label]')].find(el => {
  const box = el.getBoundingClientRect();
  return box.width && box.top >= 0 && box.top < 70 && /informacje o|conversation info|chat info/i.test(el.getAttribute('aria-label'));
});
function setInfo(on) {
  wantInfo = on;
  infoClicks = 0;
  document.documentElement.toggleAttribute('data-mm-info', on);
  ipcRenderer.send('page:info', on);
}
function syncInfo() {
  document.documentElement.toggleAttribute('data-mm-info', wantInfo);
  if (infoPath !== location.pathname) { infoPath = location.pathname; infoClicks = 0; }
  const button = infoButton();
  if (!button) return;
  if ((button.getAttribute('aria-expanded') === 'true') === wantInfo) { infoClicks = 0; return; }
  if (infoClicks++ < 3) button.click();
}
document.addEventListener('click', event => {
  if (!event.isTrusted) return;
  const button = infoButton();
  if (button?.contains(event.target)) setInfo(button.getAttribute('aria-expanded') !== 'true');
}, true);

const actions = {
  info() { const button = infoButton(); if (button) { setInfo(!wantInfo); syncInfo(); } },
  open(href) {
    const link = chatLinks().find(a => a.getAttribute('href') === href);
    if (link) link.click(); else if (/^\/(messages|t)\//.test(href)) location.assign(href);
  },
  nth(n) { orderedLinks()[n]?.click(); },
  pin() { const id = chatId(location.pathname); if (id) togglePin(id); },
  pinId(id) { togglePin(id); },
  step(delta) {
    const all = orderedLinks();
    if (!all.length) return;
    const now = all.findIndex(a => a.getAttribute('aria-current') === 'page' || location.pathname.startsWith(new URL(a.href).pathname.replace(/\/$/, '')));
    all[Math.min(all.length - 1, Math.max(0, now + delta))].click();
  },
  search() {
    const box = listNav()?.querySelector('input[type="search"], input[type="text"], input[role="combobox"], input:not([type])');
    box?.focus(); box?.click();
  },
  compose() {
    const link = document.querySelector('a[href*="/messages/new"]');
    if (link) link.click(); else location.assign('/messages/new/');
  }
};

let lastRows = null, lastLook = '', lastCall = '', timer = 0;
function watch() {
  applyTheme(boot.dark);
  new MutationObserver(() => applyTheme(boot.dark)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  // Najwyżej kilka odczytów na sekundę, nawet gdy strona zmienia się bez przerwy.
  // W ukrytym oknie zegar strony zwalnia, więc tam odczyt idzie od razu.
  let last = 0;
  const run = () => { clearTimeout(timer); timer = 0; last = Date.now(); report(); };
  const soon = () => { if (document.hidden && Date.now() - last > 250) run(); else if (!timer) timer = setTimeout(run, 250); };
  new MutationObserver(() => { addMenuItem(); soon(); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'aria-current', 'style'] });
  addEventListener('resize', soon);
  report();
}

function report() {
  document.documentElement.toggleAttribute('data-mm-chat', isChat());
  if (isChat()) { markCards(); syncInfo(); placePins(); }
  reportLook();
  if (!isChat()) return;
  reportRows();
  reportCall();
}

// Karty Facebooka (czat, panel informacji) mają odstęp i zaokrąglenie; CSS je zdejmuje.
function markCards() {
  let level = [...document.querySelectorAll('[role="main"]')];
  for (let depth = 0; level.length && depth < 14; depth++) {
    const next = [];
    for (const el of level) {
      if (!el.hasAttribute('data-mm-card') && (el.offsetHeight < innerHeight * 0.6 || el.offsetWidth < 200)) continue;
      const style = getComputedStyle(el);
      const card = el.hasAttribute('data-mm-card') || (style.borderRadius !== '0px' || el.classList.contains('xgu6akr')) && /rgb\(/.test(style.backgroundColor);
      if (!card) { next.push(...el.children); continue; }
      if (!el.offsetWidth) continue; // schowany panel zostaje oznaczony
      const kind = el.getBoundingClientRect().left > (listNav()?.getBoundingClientRect().right || 0) + 100 ? 'side' : 'chat';
      if (el.getAttribute('data-mm-card') !== kind) el.setAttribute('data-mm-card', kind);
    }
    level = next;
  }
}

// Czas przy czacie odróżnia nową wiadomość od starej, która dopiero się doczytała.
function isOld(row) {
  if (!/^(pl|en)/.test(document.documentElement.lang)) return false;
  const label = row.querySelector('a [aria-label]:not([role])')?.getAttribute('aria-label')?.toLowerCase();
  if (!label || /sekund|second|teraz|now|chwil|moment/.test(label)) return false;
  const minutes = label.match(/^(\d+|a)\s*min/);
  return !minutes || Number(minutes[1]) > 2;
}
const isMuted = row => [...row.querySelectorAll('svg title, [aria-label]')].some(el => /^(wyciszon|muted)/i.test(el.getAttribute('aria-label') || el.textContent));

const bold = el => Number(getComputedStyle(el).fontWeight) >= 600;
function reportRows() {
  const links = chatLinks();
  if (!links.length) return;
  const rows = links.slice(0, 60).map(a => {
    const texts = [];
    let unread = false;
    for (const el of a.querySelectorAll('[dir="auto"]')) {
      const text = el.textContent.trim();
      if (!text || texts.includes(text)) continue;
      texts.push(text);
      const deepest = [...el.querySelectorAll('span')].filter(s => s.textContent.trim()).pop() || el;
      if (texts.length <= 2 && (bold(el) || bold(deepest))) unread = true;
    }
    const row = a.closest('[role="row"]') || a.parentElement;
    return { muted: unread && isMuted(row), old: unread && isOld(row), href: a.getAttribute('href'), name: (texts[0] || '').slice(0, 100), preview: (texts[1] || '').slice(0, 300), unread };
  });
  const key = JSON.stringify(rows);
  if (key === lastRows) return;
  ipcRenderer.send('page:rows', rows, lastRows === null);
  lastRows = key;
}

// Ktoś dzwoni: strona pokazuje okienko z przyciskami. Szukamy go po treści, po polsku i angielsku.
const RING = /(dzwoni|połączenie przychodzące|incoming (video |audio )?call|is calling|calling you|video call from|audio call from)/i;
function reportCall() {
  let text = '';
  for (const el of document.querySelectorAll('[role="dialog"], [role="alertdialog"]')) {
    const all = el.textContent.trim();
    if (all.length < 400 && RING.test(all) && el.querySelectorAll('[role="button"], button').length >= 2) { text = (el.querySelector('[dir="auto"], h2')?.textContent || '').trim().slice(0, 100) || 'Ktoś'; break; }
  }
  if (text !== lastCall) { lastCall = text; ipcRenderer.send('page:call', text); }
}

function background(el) {
  for (; el; el = el.parentElement) {
    const c = getComputedStyle(el).backgroundColor;
    if (c && !/rgba\(.*, ?0\)|transparent/.test(c)) return c;
  }
  return '';
}
// Kolory i szerokość listy, żeby pasek okna wyglądał jak jedna całość ze stroną.
function reportLook() {
  const nav = isChat() ? listNav() : null;
  const box = nav?.getBoundingClientRect();
  const look = {
    chat: isChat(), ready: !!nav,
    side: box && box.width && box.left < innerWidth / 2 ? Math.round(box.right) : 0,
    sideColor: nav ? background(document.elementFromPoint(Math.max(1, box.left + 4), 2) || nav) : '',
    mainColor: background(document.elementFromPoint(innerWidth - 4, 2) || document.body)
  };
  const key = JSON.stringify(look);
  if (key !== lastLook) { lastLook = key; ipcRenderer.send('page:look', look); }
}
