// Rysuje ikonę aplikacji i logo do ekranów startowych.
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'assets');
// Własny znak projektu: dwa dymki. To nie jest logo firmy Meta.
const mark = `<path fill="#ffb454" d="M430 90h370c88 0 150 62 150 150v190c0 88-62 150-150 150h-20v92c0 22-25 34-42 20L604 580H430c-88 0-150-62-150-150V240c0-88 62-150 150-150z"/>
<path fill="#fff" stroke="#12443f" stroke-width="34" d="M200 350h360c88 0 150 62 150 150v180c0 88-62 150-150 150H396L262 938c-17 14-42 2-42-20v-88h-20C112 830 50 768 50 680V500c0-88 62-150 150-150z"/>
<g fill="#12443f"><circle cx="230" cy="590" r="42"/><circle cx="380" cy="590" r="42"/><circle cx="530" cy="590" r="42"/></g>`;
const back = '<linearGradient id="b" x2="0" y2="1"><stop stop-color="#1f8a7d"/><stop offset="1" stop-color="#12544d"/></linearGradient>';
const svgs = {
  'icon.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs>${back}<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dy="10" stdDeviation="12" flood-opacity=".28"/></filter></defs><rect x="100" y="100" width="824" height="824" rx="186" fill="url(#b)" filter="url(#s)"/><svg x="232" y="232" width="560" height="560" viewBox="0 0 1000 1000">${mark}</svg></svg>`,
  'logo.png': `<svg xmlns="http://www.w3.org/2000/svg" width="416" height="416" viewBox="0 0 1000 1000"><defs>${back}</defs><rect width="1000" height="1000" rx="226" fill="url(#b)"/><svg x="170" y="165" width="660" height="660" viewBox="0 0 1000 1000">${mark}</svg></svg>`
};
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false });
  await w.loadURL('data:text/html,<p>');
  for (const [name, svg] of Object.entries(svgs)) {
    const url = await w.webContents.executeJavaScript(`new Promise((ok,no)=>{const i=new Image();i.onerror=()=>no('svg');i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);ok(c.toDataURL('image/png'))};i.src='data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}'})`);
    fs.writeFileSync(path.join(out, name), Buffer.from(url.split(',')[1], 'base64'));
  }
  app.quit();
});
