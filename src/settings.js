const fs = require('fs');
const path = require('path');
const SOUNDS = ['Bubble', 'Crystal', 'Pulse', 'Spark', 'Soft Pop', 'Glass', 'Ping', 'Pop', 'Tink', 'Hero', 'Funk', 'Submarine'];
const defaults = {
  theme: 'dark', notifications: true, preview: true, notifyWhenActive: false, sound: 'Bubble', contactSounds: {},
  badge: true, bounce: true, touchID: false, lockDelay: 60, alwaysOnTop: false, startHidden: false,
  spellcheck: true, zoom: 0, infoPanel: false, pins: [], bounds: null
};
const checks = {
  theme: v => ['dark', 'light', 'system'].includes(v),
  sound: v => v === 'none' || SOUNDS.includes(v),
  lockDelay: v => [0, 30, 60, 300, 900].includes(v),
  zoom: v => typeof v === 'number' && v >= -2 && v <= 4,
  bounds: v => v === null || (!!v && ['x', 'y', 'width', 'height'].every(k => Number.isFinite(v[k]))),
  pins: v => Array.isArray(v) && v.length <= 100 && v.every(p => p && /^[\w.-]+$/.test(p.id) && /^\/(messages\/|t\/)/.test(p.href) && typeof p.name === 'string' && (p.avatar === '' || /^https:\/\//.test(p.avatar))) && new Set(v.map(p => p.id)).size === v.length,
  contactSounds: v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(s => s === 'none' || SOUNDS.includes(s))
};
function sanitize(input) {
  const out = {};
  for (const key of Object.keys(defaults)) {
    if (!input || !Object.hasOwn(input, key)) continue;
    const ok = checks[key] ? checks[key](input[key]) : typeof input[key] === typeof defaults[key];
    if (ok) out[key] = input[key];
  }
  return out;
}
// Ustawienia z wersji 5.0, żeby nie ustawiać wszystkiego od nowa.
function fromV5(old) {
  return sanitize({
    notifications: old.notifications, preview: !old.privateNotifications, notifyWhenActive: old.notifyWhenActive,
    sound: old.sound, contactSounds: old.contactSounds, badge: old.badge, bounce: old.bounceDock, touchID: old.touchID,
    lockDelay: old.lockDelay, alwaysOnTop: old.alwaysOnTop, startHidden: old.startHidden, spellcheck: old.spellcheck
  });
}
class Settings {
  constructor(dir, v5File) {
    this.file = path.join(dir, 'settings.json');
    this.data = { ...defaults };
    const read = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
    const own = read(this.file);
    const old = own ? null : v5File && read(v5File);
    Object.assign(this.data, own ? sanitize(own) : old ? fromV5(old) : {});
  }
  get all() { return structuredClone(this.data); }
  set(patch) {
    Object.assign(this.data, sanitize(patch));
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(this.data, null, 2));
  }
}
module.exports = { Settings, SOUNDS, sanitize, fromV5 };
