const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { route, isCall, cleanLink, isMeta } = require('../src/policy');
const { Unread } = require('../src/unread');
const { Settings, sanitize } = require('../src/settings');
const fb = p => `https://www.facebook.com${p}`;
test('czaty, logowanie i rozmowy zostają w aplikacji', () => {
  for (const p of ['/messages/', '/messages/t/123', '/messages/e2ee/t/1', '/login.php?next=x', '/login/device-based/regular/login/', '/checkpoint/1/', '/two_step_verification/two_factor/', '/groupcall/ROOM:1/', '/recover/initiate/', '/privacy/consent/?x', '/messenger_media/?thread_id=1']) assert.equal(route(fb(p)), 'inside', p);
});
test('reszta wychodzi do przeglądarki', () => {
  for (const u of [fb('/jan.kowalski'), fb('/marketplace/'), fb('/groups/1'), 'https://example.com', 'https://facebook.com.evil.pl/messages/', 'http://www.facebook.com/messages/', 'https://l.facebook.com/l.php?u=https%3A%2F%2Fonet.pl', 'zle']) assert.equal(route(u), 'outside', u);
  assert.equal(route(fb('/')), 'home');
  assert.equal(route('https://cdn.fbsbx.com/v/a.pdf?dl=1'), 'file');
});
test('adresy podobne do Facebooka nie dostają uprawnień', () => {
  assert.equal(isMeta('https://evilfacebook.com'), false);
  assert.equal(isMeta('http://facebook.com'), false);
  assert.equal(isMeta(fb('')), true);
});
test('okna rozmów', () => { assert.ok(isCall(fb('/groupcall/ROOM:1/?call_id=2'))); assert.ok(!isCall(fb('/messages/t/1'))); });
test('linki są czyszczone, a dziwne protokoły blokowane', () => {
  assert.equal(cleanLink('https://l.facebook.com/l.php?u=https%3A%2F%2Fonet.pl%2Fa%3Fid%3D1%26fbclid%3Dzz&h=q'), 'https://onet.pl/a?id=1');
  for (const u of ['file:///etc/passwd', 'javascript:alert(1)', 'x-apple:a', 'https://l.facebook.com/l.php?u=file%3A%2F%2F%2Fetc']) assert.equal(cleanLink(u), null, u);
});
const row = (href, unread, preview = 'hej') => ({ href, name: href, preview, unread });
test('powiadomienie tylko o nowych', () => {
  const u = new Unread();
  assert.equal(u.update([row('/t/1', true), row('/t/2', false)], true).length, 0);
  assert.equal(u.count, 1);
  assert.equal(u.update([row('/t/1', true)], false).length, 0);
  assert.deepEqual(u.update([row('/t/2', true), row('/t/1', true, 'druga')], false).map(r => r.href), ['/t/2', '/t/1']);
  u.update([row('/t/1', false), row('/t/2', false)], false);
  assert.equal(u.count, 0);
  assert.equal(u.update([row('/t/1', true, 'druga')], false).length, 1, 'ta sama treść po przeczytaniu to nowa wiadomość');
});
test('stare nieprzeczytane doczytane na dole nie powiadamiają', () => {
  const u = new Unread(), rows = Array.from({ length: 8 }, (_, i) => row(`/t/${i}`, false));
  u.update(rows, true);
  assert.equal(u.update([...rows, row('/t/99', true)], false).length, 0);
});
test('ustawienia: zapis, odczyt, import z 5.0, śmieci', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-')), v5 = path.join(dir, 'v5.json');
  fs.writeFileSync(v5, JSON.stringify({ sound: 'Crystal', privateNotifications: true, contactSounds: { Ola: 'Pop' }, zoom: 100 }));
  const s = new Settings(dir, v5);
  assert.equal(s.data.sound, 'Crystal'); assert.equal(s.data.preview, false); assert.equal(s.data.zoom, 0); assert.deepEqual(s.data.contactSounds, { Ola: 'Pop' });
  s.set({ theme: 'light', bzdura: 1, lockDelay: 7 });
  const again = new Settings(dir, v5);
  assert.equal(again.data.theme, 'light'); assert.equal(again.data.lockDelay, 60); assert.ok(!('bzdura' in again.data));
  assert.deepEqual(sanitize({ sound: '../../x', badge: 'tak' }), {});
  const pin = { id: '1', href: '/messages/t/1/', name: 'Ola', avatar: '' };
  assert.equal(sanitize({ pins: [pin] }).pins.length, 1);
  for (const bad of [[pin, pin], [{ ...pin, href: 'https://x.pl' }], [{ ...pin, id: '"x' }], 'a']) assert.deepEqual(sanitize({ pins: bad }), {});
  fs.rmSync(dir, { recursive: true });
});
test('wyciszone i stare nie powiadamiają', () => {
  const u = new Unread(); u.update([], true);
  assert.equal(u.update([{ ...row('/t/1', true), muted: true }, { ...row('/t/2', true), old: true }], false).length, 0);
  assert.equal(u.count, 1);
});
