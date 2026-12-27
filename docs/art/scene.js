// Obrazki na stronę projektu. Wszystkie osoby i wiadomości są wymyślone.
const $ = s => document.querySelector(s), stage = $('#stage');
const S = (d, w = 20, o = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${o}>${d}</svg>`;
const F = (d, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="currentColor">${d}</svg>`;
const I = {
  phone: F('<path d="M7 2.500 9.800 7c.4.7.3 1.500-.3 2.100L7.800 10.800c1.200 2.300 3.100 4.200 5.400 5.400l1.700-1.700c.6-.6 1.400-.7 2.100-.3l4.500 2.800c.6.4.9 1.200.5 1.900-1 1.800-2.500 2.800-4.500 2.600C9.600 20.700 3.300 14.400 2.500 6.500 2.300 4.500 3.300 3 5.100 2c.7-.4 1.500-.1 1.900.5z"/>'),
  video: F('<rect x="1" y="5" width="15" height="14" rx="4"/><path d="m17.500 10.500 4-3c.6-.5 1.500 0 1.500.8v7.400c0 .8-.9 1.300-1.500.8l-4-3z"/>', 25),
  info: F('<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zm0 4.700a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM10.200 10.800h2.900v5h1.200v1.900h-4.700v-1.900h1.200v-3.100h-.6z"/>'),
  plus: F('<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM11 7h2v4h4v2h-4v4h-2v-4H7v-2h4z"/>', 24),
  photo: F('<path fill-rule="evenodd" d="M5 3h14a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm2.500 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 18h14l-5-7-3.500 4.500L8.500 13z"/>', 23),
  smile: F('<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM8.500 7.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm7 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM7 13.500h10c-.5 2.500-2.500 4-5 4s-4.500-1.500-5-4z"/>'),
  like: F('<rect x="1.500" y="10" width="5" height="12" rx="1.500"/><path d="m8 11 4-8.500c1.800 0 3 1.300 3 3V9h5c1.500 0 2.500 1.300 2.200 2.700l-1.700 8c-.3 1.300-1.300 2.300-2.700 2.300H8z"/>', 25),
  send: F('<path d="M2.500 3.500 22.500 12l-20 8.500L5 13.500 14 12 5 10.500z"/>', 25),
  edit: S('<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="m10 14 1-4 7.500-7.500 3 3L14 13z"/>'),
  dots: F('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>', 20),
  find: S('<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>', 17),
  bell: S('<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'), mail: S('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'), user: S('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  ban: S('<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>'), box: S('<path d="M3 5h18v4H3zM5 9v11h14V9M10 13h4"/>'), bin: S('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>'), flag: S('<path d="M5 22V3h13l-3 5 3 5H5"/>'),
  phoneO: S('<path d="M6 3 9 8l-2 2c1 3 4 6 7 7l2-2 5 3c-1 3-3 4-5 3C9 20 4 14 3 7c0-2 1-3 3-4z"/>'), videoO: S('<rect x="2" y="6" width="13" height="12" rx="3"/><path d="m15 11 6-4v10l-6-4z"/>'),
  mic: F('<rect x="8.500" y="2" width="7" height="12" rx="3.500"/><path d="M5 10.500h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.900V22h-2v-4.600a7 7 0 0 1-6-6.900z"/>', 34),
  screen: F('<path fill-rule="evenodd" d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm8 2.500-4 4h2.700v4h2.600v-4H16zM8 19h8v2H8z"/>', 34),
  pin: '<svg width="100%" height="100%" viewBox="0 0 20 20"><path fill="currentColor" d="M12.500 1.800 18.200 7.500l-1.300 1.300-.9-.2-3.300 3.300.2 3.300-1.400 1.400-3.600-3.600L3.400 17.500l-.9-.9 4.500-4.500L3.400 8.500l1.400-1.400 3.300.2 3.300-3.300-.2-.9z"/></svg>',
  cursor: '<svg viewBox="0 0 24 24"><path d="M5 2.500v17l4.300-4 2.700 6.200 3-1.300-2.700-6.100h5.900z" fill="#111" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/></svg>'
};
// Proste portrety zamiast prawdziwych zdjęć.
const hair = {
  long: c => `<path d="M24 46c0-20 12-30 26-30s26 10 26 30v32H24z" fill="${c}"/>`, short: c => `<path d="M27 44c-2-20 10-29 24-29s25 9 22 29l-5-10c-12 1-24-1-31-5z" fill="${c}"/>`,
  bun: c => `<circle cx="50" cy="13" r="10" fill="${c}"/><path d="M26 46c0-19 11-27 24-27s24 8 24 27z" fill="${c}"/>`, curly: c => [[30, 32], [39, 22], [51, 18], [63, 22], [71, 32], [28, 44], [73, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/>`).join('')
};
function face(p) {
  if (p.art) return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${p.bg}"/>${p.art}</svg>`;
  const back = p.hair !== 'short', h = hair[p.hair](p.hc);
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${p.bg}"/>${back ? h : ''}<path d="M14 104c2-22 16-30 36-30s34 8 36 30z" fill="${p.top}"/><path d="M42 62h16v14c-4 6-12 6-16 0z" fill="${p.skin}"/><path d="M42 66h16v4c-5 4-11 4-16 0z" fill="#0002"/><ellipse cx="50" cy="48" rx="19" ry="22" fill="${p.skin}"/>${back ? `<path d="M31 45c1-13 9-18 19-18s18 5 19 18c-7-3-12-7-15-11-4 5-13 10-23 11z" fill="${p.hc}"/>` : h}<circle cx="43" cy="49" r="2.200" fill="#2a1c18"/><circle cx="57" cy="49" r="2.200" fill="#2a1c18"/><path d="M43 58c3 4 11 4 14 0" fill="none" stroke="#2a1c18" stroke-width="2.200" stroke-linecap="round"/>${p.glasses ? '<g fill="none" stroke="#2a1c18" stroke-width="2"><circle cx="42.500" cy="49" r="6.500"/><circle cx="57.500" cy="49" r="6.500"/><path d="M49 48.500h2"/></g>' : ''}</svg>`;
}
const hills = '<rect width="100" height="100" fill="#8ec9dd"/><circle cx="74" cy="24" r="9" fill="#ffe2a3"/><path d="M-5 82 32 26l22 34 14-18 40 44v20H-5z" fill="#3d6d86"/><path d="m32 26 11 17-7 5-6-5-7 6-3-4zM68 42l9 10-6 4-5-4-5 3-1-3z" fill="#fff"/><path d="M-5 84c30-14 60-8 110 0v20H-5z" fill="#1d4d48"/>';
const P = {
  ola: { n: 'Ola Przykładowa', hair: 'long', hc: '#7b3f22', skin: '#f4c9a8', top: '#e8743b', bg: '#ffdf9e', on: 1, a: 'Aktywna teraz' },
  kuba: { n: 'Kuba Testowy', hair: 'short', hc: '#2b211d', skin: '#e8b48c', top: '#2f6fb3', bg: '#bfe3d6', on: 1, a: 'Aktywny teraz' },
  narty: { n: 'Ekipa na narty', bg: '#8ec9dd', art: hills, a: '5 osób' },
  mama: { n: 'Mama', hair: 'bun', hc: '#8d5a3a', skin: '#f2c6a4', top: '#7c4d9e', bg: '#f3c6cf', a: 'Aktywna 2 godz. temu' },
  michal: { n: 'Michał Wzorcowy', hair: 'short', hc: '#b9793a', skin: '#f6d2b5', top: '#26343f', bg: '#c9d5ee', glasses: 1, a: 'Aktywny wczoraj' },
  zosia: { n: 'Zosia Demo', hair: 'curly', hc: '#1f1614', skin: '#a96f4b', top: '#f0b63a', bg: '#d3ead0', a: 'Aktywna wczoraj' },
  dom: { n: 'Rodzina', bg: '#e9d5b5', art: '<path d="M18 52 50 22l32 30v34H18z" fill="#c9573a"/><path d="M42 86V62h16v24z" fill="#5b2415"/><path d="M12 54 50 18l38 36" fill="none" stroke="#5b2415" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', a: '6 osób' },
  tomek: { n: 'Tomek Fikcyjny', hair: 'curly', hc: '#5a3520', skin: '#efc09a', top: '#3b7d4f', bg: '#ffd1b0', a: 'Aktywny 3 dni temu' }
};
const LAST = { ola: 'Ty: Jasne, będę! · 14 min', kuba: 'Dojechaliśmy na miejsce · 25 min', narty: 'Zbiórka o 6:00 · 1 godz.', mama: 'Ty: Zadzwonię wieczorem · 4 godz.', michal: 'Dzięki za pomoc! · 1 dzień', zosia: 'Płaczę ze śmiechu · 1 dzień', dom: 'Kto przyjeżdża w niedzielę? · 2 dni', tomek: 'Ty: Do zobaczenia · 3 dni' };
const pic = `<svg width="300" height="190" viewBox="0 18 100 63" preserveAspectRatio="xMidYMid slice">${hills}</svg>`;
const TALK = {
  ola: [['Hej! Widziałaś już tę apkę na Maca?', 1], ['Właśnie na nią patrzę'], ['Czaty mają własne okno'], ['Wreszcie nie gubię ich w kartach przeglądarki', 1], ['To co, sobota o 13?'], ['Jasne, będę!', 1]],
  kuba: [['Daj znać, jak dojedziecie', 1], ['Dojechaliśmy na miejsce'], [pic, 0, 1]],
  narty: [['Kto bierze auto?'], ['Mogę ja', 1], ['Super, zmieścimy się w piątkę'], ['Zbiórka o 6:00']]
};
const av = (id, s, on = P[id].on) => `<div class="av${on ? ' on' : ''}" style="width:${s}px;height:${s}px">${face(P[id])}</div>`;
const lights = '<div class="lights"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>';
const row = (id, y, o = {}) => `<div class="r${o.sel ? ' sel' : ''}${o.un ? ' un' : ''}" style="top:${y}px;z-index:${o.z || 0}">${av(id, 56)}<div class="t"><span class="n">${P[id].n}</span><span class="p">${o.last || LAST[id]}</span></div>${o.un ? '<i class="dot"></i>' : ''}${o.pin ? `<i class="pin">${I.pin}</i>` : ''}${o.more ? `<i class="more">${I.dots}</i>` : ''}</div>`;
const side = rows => `<div class="side"><div class="top"><b>Czaty</b><i class="rb">${I.dots}</i><i class="rb">${I.edit}</i></div><div class="q">${I.find}Szukaj w Messengerze</div><div class="tabs"><span>Wszystkie</span><span>Nieprzeczytane</span></div><div class="list">${rows}</div></div>`;
const bubbles = list => list.map(([t, me, img], i) => `<div class="m${me ? ' me' : ''}${img ? ' pic' : ''}${i && !!list[i - 1][1] !== !!me ? ' gap' : ''}">${t}</div>`).join('');
const chat = (id, o = {}) => `<div class="chat"><div class="head">${av(id, 40)}<div class="t"><b>${P[id].n}</b><small>${P[id].a}</small></div><div class="acts">${I.phone}${I.video}<span class="i">${I.info}</span></div></div><div class="msgs"><div class="time">Dzisiaj 12:46</div>${bubbles(o.talk || TALK[id])}${o.seen ? `<div class="seen">${o.seen}</div>` : ''}</div><div class="comp">${I.plus}${I.photo}<div class="box"><span class="${o.typed ? 'ty' : ''}">${o.typed || 'Aa'}</span><i style="color:var(--ic)">${I.smile}</i></div>${o.typed ? I.send : I.like}</div></div>`;
const info = (id, w = 300) => `<div class="info" style="width:${w}px;${w < 1 ? 'border:0' : ''}"><div>${av(id, 80)}<b>${P[id].n}</b><small>${P[id].a}</small><div class="trio"><span><i>${I.user}</i>Profil</span><span><i>${I.bell}</i>Wycisz</span><span><i>${I.find}</i>Szukaj</span></div><div class="ln">Informacje o czacie</div><div class="ln">Dostosuj czat</div><div class="ln">Multimedia i pliki</div><div class="ln">Prywatność i pomoc</div></div></div>`;
const win = (x, y, w, h, body, cls = '', z = 1) => `<div class="w ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;zoom:${z}">${lights}${body}</div>`;
const menu = (x, y, hot) => `<div class="menu" style="left:${x}px;top:${y}px"><div class="${hot ? 'h' : ''}"><i style="width:20px;height:20px">${I.pin}</i>Przypnij czat</div><div>${I.mail}Oznacz jako nieprzeczytane</div><div>${I.bell}Wycisz powiadomienia</div><div>${I.user}Wyświetl profil</div><hr><div>${I.phoneO}Połączenie głosowe</div><div>${I.videoO}Czat wideo</div><hr><div>${I.box}Zarchiwizuj czat</div></div>`;
const note = (who, text, st, when = 'teraz') => `<div class="note" style="${st}"><img src="../../assets/icon.png"><div class="t"><b>${who}</b>${text}</div><small>${when}</small></div>`;
const cursor = (x, y, s = 1) => `<div class="cur" style="left:${x}px;top:${y}px;transform:scale(${s})">${I.cursor}</div>`;
const ORDER = ['ola', 'kuba', 'narty', 'mama', 'michal', 'zosia', 'dom', 'tomek'];
const rows = (sel, o = {}, order = ORDER) => order.map((id, i) => row(id, i * 72, { sel: id === sel, ...o[id] })).join('');
// Dwa dymki z ikony jako duży kształt w tle.
const bub = (x, y, w, c, flip) => `<svg class="abs" style="left:${x}px;top:${y}px;${flip ? 'transform:scaleX(-1)' : ''}" width="${w}" viewBox="0 0 660 620"><path fill="${c}" d="M150 0h360c88 0 150 62 150 150v180c0 88-62 150-150 150H346L212 588c-17 14-42 2-42-20v-88h-20C62 480 0 418 0 330V150C0 62 62 0 150 0z"/></svg>`;
const put = (w, h, bg, html) => { stage.style.cssText = `width:${w}px;height:${h}px;background:${bg}`; stage.innerHTML = html; return [w, h]; };

const T = {
  pl: { tag: 'Twoje czaty we własnym oknie.', sub: 'Za darmo. Z otwartym kodem.', un: 'Projekt nieoficjalny, niezwiązany z firmą Meta', dl: 'Pobierz na Maca',
    in: ['Przeciągnij do Programów', 'Uruchom i kliknij „Gotowe”', 'Kliknij „Otwórz mimo to”'], apps: 'Programy', blocked: 'Nie otwarto aplikacji', why: 'Apple nie może sprawdzić, czy jest wolna od złośliwego oprogramowania.', ok: 'Gotowe', bin: 'Przenieś do Kosza', priv: 'Prywatność i ochrona', secu: 'Ochrona', stop: 'zablokowano, aby chronić Maca.', any: 'Otwórz mimo to',
    trust: [['Kod', 'Każdy może go przeczytać'], ['GitHub', 'Testuje i buduje instalator'], ['Potwierdzenie', 'Łączy plik z tym kodem'], ['Twój Mac', 'Sprawdzasz i instalujesz']] },
  en: { tag: 'Your chats in their own window.', sub: 'Free and open source.', un: 'Unofficial project, not affiliated with Meta', dl: 'Download for Mac',
    in: ['Drag it to Applications', 'Open it and click “Done”', 'Click “Open Anyway”'], apps: 'Applications', blocked: 'App Not Opened', why: 'Apple could not verify it is free of malware.', ok: 'Done', bin: 'Move to Trash', priv: 'Privacy & Security', secu: 'Security', stop: 'was blocked to protect your Mac.', any: 'Open Anyway',
    trust: [['Source', 'Anyone can read it'], ['GitHub', 'Tests and builds the installer'], ['Attestation', 'Ties the file to this source'], ['Your Mac', 'You verify and install']] }
};
const APP = 'Messenger Mac Free App';
const scenes = {
  banner: l => put(1280, 640, 'var(--green)', bub(560, -150, 980, '#14635a') +
    `<div class="abs" style="left:64px;top:64px;width:520px;color:#fff"><img src="../../assets/logo.png" width="92" style="margin-bottom:34px"><div class="big" style="font-size:78px">Messenger<br><span style="color:var(--amber)">Mac Free App</span></div><p style="font:600 27px/1.32 var(--round);margin-top:28px">${T[l].tag}<br>${T[l].sub}</p><p style="font-size:16px;margin-top:62px;color:#b9d6d1">${T[l].un}</p></div>` +
    win(600, 78, 1000, 700, side(rows('ola', { kuba: { un: 1, last: 'Wysyła zdjęcie · teraz' }, narty: { pin: 1 } }, ['narty', 'kuba', 'ola', 'mama', 'michal', 'zosia', 'dom', 'tomek'])) + chat('ola', { seen: 'Wyświetlono' }))),
  button: l => put(430, 92, 'var(--amber)', `<div class="big" style="height:92px;display:flex;align-items:center;justify-content:center;gap:16px;color:#12302c;font-size:33px">${S('<path d="M12 3v13M6 11l6 6 6-6M4 21h16"/>', 36, 'style="stroke-width:3"')}${T[l].dl}</div>`),
  notes: () => put(1280, 760, 'var(--amber)', bub(-120, 180, 900, '#ffc577', 1) + note('Kuba Testowy', 'Patrz, jaki widok z góry!', 'zoom:2;left:40px;top:44px;width:470px') + note('Ekipa na narty', 'Zbiórka o 6:00', 'zoom:2;left:70px;top:136px;width:440px;opacity:.97', '2 min') +
    `<div class="abs" style="right:92px;bottom:48px"><img src="../../assets/icon.png" width="300"><div style="position:absolute;right:4px;top:10px;min-width:92px;height:92px;border-radius:46px;background:#ff3b30;color:#fff;font:600 54px/92px var(--round);text-align:center;box-shadow:0 6px 16px #0004">2</div></div>`),
  pins: () => put(1280, 760, 'var(--green)', bub(520, 120, 900, '#14635a') + win(50, -65, 900, 700, side(rows('ola', { narty: { pin: 1 }, ola: { pin: 1 }, kuba: { more: 1 } }, ['narty', 'ola', 'kuba', 'mama', 'michal', 'zosia'])) + chat('ola') + menu(322, 250, 1), '', 1.62) + cursor(770, 338, 2)),
  call: () => put(1280, 760, 'var(--cream)', `<div class="w" style="left:90px;top:70px;width:1100px;height:760px;background:#e9b872"><div class="lights" style="zoom:1.300"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div><div class="abs" style="left:140px;top:-40px;width:820px;height:820px">${face({ ...P.ola, bg: '#e9b872' })}</div><div class="abs" style="right:28px;top:28px;width:250px;height:170px;border-radius:18px;overflow:hidden;box-shadow:0 0 0 3px #fff,0 14px 30px #0006"><div style="width:250px;height:250px;margin-top:-26px">${face(P.kuba)}</div></div><div class="abs" style="left:0;right:0;bottom:104px;display:flex;justify-content:center;gap:22px;color:#fff">${[[I.screen, '#1c2024d9'], [I.video.replace(/25/g, '36'), '#1c2024d9'], [I.mic, '#1c2024d9'], [`<span style="transform:rotate(135deg)">${I.phone.replace(/"22"/g, '"34"')}</span>`, '#ff3b30']].map(([i, c]) => `<span style="width:84px;height:84px;border-radius:50%;background:${c};display:grid;place-items:center">${i}</span>`).join('')}</div></div>`),
  lock: () => put(1280, 760, 'var(--amber)', bub(640, -60, 900, '#ffc577') + win(60, 32, 580, 384, '<div class="lock"><img src="../../assets/logo.png"><h1>Czaty są zablokowane</h1><p>Odblokuj je odciskiem palca.</p><span class="btn">Odblokuj przez Touch ID</span></div>', '', 1.7).replace('left:60px', 'left:87px')),
  themes: () => { const b = side(rows('ola', { narty: { pin: 1 }, kuba: { un: 1, last: 'Wysyła zdjęcie · teraz' } }, ['narty', 'kuba', 'ola', 'mama', 'michal', 'zosia'])) + chat('ola', { seen: 'Wyświetlono' });
    return put(1280, 760, 'var(--green)', win(56, 52, 900, 600, b, '', 1.3).replace('left:56px;top:52px', 'left:42px;top:46px') + `<div class="abs" style="inset:0;clip-path:polygon(56% 0,100% 0,100% 100%,40% 100%);background:var(--cream)">${win(42, 46, 900, 600, b, 'light', 1.3)}</div>`); },
  panel: () => put(1280, 760, 'var(--cream)', win(32, 32, 1040, 580, side(rows('ola', { narty: { pin: 1 } }, ['narty', 'ola', 'kuba', 'mama', 'michal'])) + chat('ola') + info('ola'), 'light', 1.17) + '<div class="abs" style="left:958px;bottom:84px;display:flex;gap:18px"><kbd>⌘</kbd><kbd>I</kbd></div>'),
  install: l => { const t = T[l], card = (i, html) => `<div class="abs" style="left:${40 + i * 410}px;top:40px;width:380px;height:400px"><div style="height:290px;border-radius:22px;background:${['#14635a', '#14635a', '#14635a'][i]};position:relative;overflow:hidden">${html}</div><div style="display:flex;gap:14px;align-items:center;margin-top:22px;color:#fff"><span class="big" style="flex:none;width:46px;height:46px;border-radius:50%;background:var(--amber);color:#12302c;display:grid;place-items:center;font-size:25px">${i + 1}</span><b style="font:700 21px/1.2 var(--round)">${t.in[i]}</b></div></div>`;
    const folder = '<svg width="104" height="88" viewBox="0 0 104 88"><path d="M4 14a8 8 0 0 1 8-8h24l9 10h47a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#3f9be0"/><path d="M4 30h96v46a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#6cbcf5"/><path d="M52 42 39 68m13-26 13 26M37 60h30" stroke="#2d7fc0" stroke-width="5" stroke-linecap="round" fill="none"/></svg>';
    return put(1280, 440, 'var(--green)', card(0, `<div style="display:flex;align-items:center;justify-content:center;height:100%;gap:18px;color:#fff;text-align:center;font-size:14px"><div><img src="../../assets/icon.png" width="124" style="margin:-8px"><br>${APP.replace(' Free', '<br>Free')}</div><svg width="64" height="40" viewBox="0 0 64 40" fill="none" stroke="#ffb454" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h52M40 5l16 15-16 15"/></svg><div>${folder}<div style="margin-top:12px">${t.apps}<br>&nbsp;</div></div></div>`) +
      card(1, `<div class="abs" style="left:60px;top:26px;width:260px;padding:22px 18px 18px;border-radius:20px;background:#f4f2f2;color:#1a1a1a;text-align:center;box-shadow:0 14px 34px #0005"><img src="../../assets/icon.png" width="58"><b style="display:block;margin:8px 0 5px">${t.blocked}</b><p style="font-size:12.5px;color:#555">${t.why}</p><div style="font-weight:600;margin-top:14px"><div style="background:#0a7cff;color:#fff;border-radius:9px;padding:7px">${t.ok}</div><div style="background:#0001;border-radius:9px;padding:7px;margin-top:7px;color:#999">${t.bin}</div></div></div>${''}`) +
      card(2, `<div class="abs" style="left:26px;top:34px;width:380px;height:300px;border-radius:14px 0 0 0;background:#f4f2f2;color:#1a1a1a;padding:20px 22px;box-shadow:0 14px 34px #0005"><b style="font-size:19px">${t.priv}</b><p style="font-weight:600;margin:18px 0 8px">${t.secu}</p><div style="width:310px;background:#fff;border-radius:12px;padding:14px;box-shadow:0 0 0 1px #0001;font-size:13.500px"><b>„${APP}”</b> ${t.stop}<div style="margin:14px 0 0 auto;width:max-content;background:#0a7cff;color:#fff;font-weight:600;font-size:15px;border-radius:9px;padding:8px 16px">${t.any}</div></div></div>`) ); },
  trust: l => { const ic = [S('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>', 58), S('<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10"/>', 58), S('<path d="M12 2.500 20 6v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>', 58), S('<rect x="4" y="4" width="16" height="11" rx="1.500"/><path d="M2 19h20"/>', 58)];
    return put(1280, 288, 'var(--cream)', T[l].trust.map(([a, b], i) => `<div class="abs" style="left:${36 + i * 310}px;top:44px;width:278px;text-align:center;color:#12302c"><div style="width:122px;height:112px;margin:0 auto 22px;position:relative;display:grid;place-items:center;color:${i === 2 ? '#12302c' : '#fff'}">${bub(0, 0, 122, i === 2 ? 'var(--amber)' : 'var(--green)').replace('class="abs"', 'class="abs" preserveAspectRatio="none" height="116"')}<span style="position:relative;top:-12px">${ic[i]}</span></div><div class="big" style="font-size:28px">${a}</div><p style="font-size:17px;margin-top:9px;color:#3f5a56">${b}</p></div>${i < 3 ? `<svg class="abs" style="left:${302 + i * 310}px;top:72px" width="58" height="36" viewBox="0 0 64 40" fill="none" stroke="#12302c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h52M40 5l16 15-16 15"/></svg>` : ''}`).join('')); }
};

/* ---------- animacja ---------- */
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const go = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const LENGTH = 13.2;
function demo(t) {
  const X = 60, Y = 50, W = 1160, H = 690, L = Y + 30 + 58 + 36 + 57; // L: górna krawędź listy
  const rise = go(t, 1, 1.5), pinned = go(t, 7.9, 8.5), msg = t > 1.15, open = t > 3.3 ? 'kuba' : 'ola';
  const reply = 'Ale widoki! Zazdroszczę', typed = t > 4 && t < 5.4 ? reply.slice(0, Math.round((t - 4) / 1.1 * reply.length)) : '';
  // miejsca na liście: start, po nowej wiadomości, po przypięciu
  const at = { ola: [0, 1, 2], mama: [1, 2, 3], kuba: [2, 0, 1], narty: [3, 3, 0], michal: [4, 4, 4], zosia: [5, 5, 5], dom: [6, 6, 6] };
  const list = Object.entries(at).map(([id, [a, b, c]]) => {
    const o = { sel: id === open, z: id === 'kuba' && rise < 1 || id === 'narty' && pinned > 0 ? 2 : 0, pin: id === 'narty' && t > 7.9, more: id === 'narty' && t > 6.5 && t < 7.9 };
    if (id === 'kuba' && msg) { o.un = t < 3.3; o.last = t > 5.4 ? `Ty: ${reply} · teraz` : 'Wysyła zdjęcie · teraz'; }
    return row(id, mix(mix(a, b, rise), c, pinned) * 72, o);
  }).join('');
  const talk = open === 'ola' ? TALK.ola : t > 5.4 ? [...TALK.kuba, [reply, 1]] : TALK.kuba;
  const panel = 300 * (go(t, 9.9, 10.2) - go(t, 11.4, 11.7));
  const nx = mix(420, 0, go(t, 1, 1.5)), no = 1 - go(t, 3.3, 3.55);
  // kursor: [czas dojścia, x, y]
  const row3 = L + 3 * 72 + 36, path = [[0, 760, 560], [2.2, 760, 560], [3.1, 1010, 74], [3.9, 1010, 74], [4.4, 900, 300], [5.7, 900, 300], [6.6, X + 306, row3], [7, X + 306, row3], [7.6, X + 400, 412], [8.6, X + 400, 412], [9.7, X + W - 32, Y + 32], [10.3, X + W - 32, Y + 32], [11.1, X + W - 332, Y + 32], [11.7, X + W - 332, Y + 32], [12.6, 760, 560], [99, 760, 560]];
  let k = path.findIndex(p => p[0] > t); const p = path[k - 1], q = path[k], m = go(t, p[0], q[0]);
  const press = [3.2, 7, 7.8, 9.85, 11.35].some(c => Math.abs(t - c) < .09) ? .82 : 1;
  put(1280, 790, 'var(--green)', win(X, Y, W, H, side(list) + chat(open, { talk, typed, seen: open === 'ola' ? 'Wyświetlono' : t > 5.9 ? 'Wysłano' : '' }) + info(open, panel)) +
    (t > 7.05 && t < 7.88 ? `<div class="w" style="overflow:visible;box-shadow:none;background:none;left:0;top:0">${menu(X + 326, 385, t > 7.45)}</div>` : '') +
    (no > 0 && t > 1 ? note('Kuba Testowy', 'Wysyła zdjęcie', `right:26px;top:24px;width:350px;transform:translateX(${nx}px);opacity:${no}`) : '') + cursor(mix(p[1], q[1], m), mix(p[2], q[2], m), press));
  // koniec płynnie przechodzi w początek
  const fade = go(t, 12.7, 13) ; if (fade) document.querySelectorAll('.w').forEach(e => e.style.opacity = 1 - fade * .999);
  if (t < .25) document.querySelectorAll('.w').forEach(e => e.style.opacity = go(t, 0, .25) || .001);
  return [1280, 790];
}
