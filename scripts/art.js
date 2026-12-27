// Rysuje obrazki na stronę projektu: npx electron scripts/art.js [folder] [nazwa...]. Animacja: nazwa „demo”.
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const [out = '/tmp/mm-art', ...only] = process.argv.slice(2);
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, width: 1280, height: 800, webPreferences: { offscreen: true } });
  await w.loadFile(path.join(__dirname, '../docs/art/scene.html'));
  const wc = w.webContents, run = code => wc.executeJavaScript(code);
  wc.debugger.attach();
  const cdp = (m, p) => wc.debugger.sendCommand(m, p);
  await cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  fs.mkdirSync(out, { recursive: true });
  const shot = async (name, [width, height], scale) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    await run('Promise.all([...document.images].map(i=>i.decode()))');
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const want = n => !only.length || only.includes(n);
  for (const n of await run('Object.keys(scenes)')) for (const l of (await run(`scenes[${JSON.stringify(n)}].length`)) ? ['pl', 'en'] : ['']) {
    if (want(n)) await shot(l ? `${n}-${l}` : n, await run(`scenes.${n}('${l}')`), 2);
  }
  if (only.includes('still')) for (const t of [1.8, 4.7, 7.6, 10.7]) await shot(`still-${t}`, await run(`demo(${t})`), 1);
  if (want('demo')) { const fps = 20, n = Math.round(await run('LENGTH') * fps); for (let i = 0; i < n; i++) await shot(`f${String(i).padStart(4, '0')}`, await run(`demo(${i / fps})`), 1.25); }
  app.quit();
});
