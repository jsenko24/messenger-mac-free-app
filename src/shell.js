const $ = id => document.getElementById(id);
function draw(state) {
  document.documentElement.classList.toggle('dark', state.dark);
  for (const s of document.querySelectorAll('section')) s.classList.toggle('on', s.id === state.screen);
  const look = state.screen === 'ready' ? state.look || {} : {};
  $('side').style.width = `${look.side || 0}px`;
  $('side').style.display = look.side ? '' : 'none';
  $('side').style.background = look.sideColor || '';
  $('rest').style.background = look.mainColor || '';
  $('note').textContent = state.lockNote || 'Odblokuj je odciskiem palca.';
}
window.mm.on(draw);
window.mm.get().then(all => all && draw(all.state));
document.addEventListener('click', e => { const run = e.target.closest('[data-run]')?.dataset.run; if (run) window.mm.run(run); });
