const $ = id => document.getElementById(id);
const all = q => [...document.querySelectorAll(q)];
let sounds = [];
function tab(id) {
  all('article').forEach(a => a.classList.toggle('on', a.id === id));
  all('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === id));
}
function fill(select, value) {
  select.replaceChildren(...['none', ...sounds].map(s => new Option(s === 'none' ? 'Bez dźwięku' : s, s)));
  select.value = value;
}
function person(name = '', sound = 'Bubble') {
  const row = document.createElement('div'), input = document.createElement('input'), select = document.createElement('select'), del = document.createElement('button');
  row.className = 'person';
  Object.assign(input, { type: 'text', value: name, placeholder: 'Imię i nazwisko' });
  input.setAttribute('aria-label', 'Imię i nazwisko');
  select.setAttribute('aria-label', 'Dźwięk');
  fill(select, sound);
  del.textContent = 'Usuń';
  del.onclick = () => { row.remove(); people(); };
  input.onchange = select.onchange = people;
  row.append(input, select, del);
  $('people').append(row);
  return input;
}
function people() {
  const contactSounds = {};
  for (const row of all('.person')) { const name = row.children[0].value.trim(); if (name) contactSounds[name] = row.children[1].value; }
  window.mm.set({ contactSounds });
}
function draw(data) {
  if (!data) return;
  document.documentElement.classList.toggle('dark', data.state.dark);
  const values = { ...data.settings, login: data.login };
  for (const el of all('[data-key]')) {
    const value = values[el.dataset.key];
    if (el.type === 'checkbox') { el.checked = value; continue; }
    if (el.classList.contains('sounds')) { fill(el, value); continue; }
    if (![...el.options].some(o => o.value === String(value))) el.add(new Option('Własny', value));
    el.value = String(value);
  }
  const touch = all('[data-key=touchID]')[0];
  touch.disabled = !data.touch;
  if (!data.touch) $('touchNote').textContent = 'Touch ID jest teraz niedostępne na tym Macu.';
  $('version').textContent = `${data.name} ${data.version}`;
}
window.mm.get().then(data => {
  sounds = data.sounds;
  draw(data);
  Object.entries(data.settings.contactSounds).forEach(([name, sound]) => person(name, sound));
});
window.mm.on(state => document.documentElement.classList.toggle('dark', state.dark));
document.addEventListener('change', async e => {
  const key = e.target.dataset.key;
  if (!key) return;
  const value = e.target.type === 'checkbox' ? e.target.checked : 'number' in e.target.dataset ? Number(e.target.value) : e.target.value;
  draw(await window.mm.set({ [key]: value }));
});
document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (button?.dataset.tab) tab(button.dataset.tab);
  if (button?.dataset.run) window.mm.run(button.dataset.run);
});
$('add').onclick = () => person().focus();
tab('look');
