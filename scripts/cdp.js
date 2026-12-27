// Pomoc przy dopasowaniu wyglądu: node scripts/cdp.js <list|eval|shot> [fragment adresu] [kod|plik]
const port = process.env.PORT || 9333;
(async () => {
  const [cmd, match, arg] = process.argv.slice(2);
  const all = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  if (cmd === 'list') return console.log(all.map(t => `${t.type} ${t.url.slice(0, 110)}`).join('\n'));
  const target = all.find(t => t.type === 'page' && t.url.includes(match));
  if (!target) throw Error('brak okna');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(ok => ws.onopen = ok);
  const send = (method, params) => new Promise(ok => { ws.onmessage = e => ok(JSON.parse(e.data).result); ws.send(JSON.stringify({ id: 1, method, params })); });
  if (cmd === 'shot') require('fs').writeFileSync(arg, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  else { const r = await send('Runtime.evaluate', { expression: arg, awaitPromise: true, returnByValue: true, userGesture: true }); console.log(r.exceptionDetails ? r.exceptionDetails.exception?.description : JSON.stringify(r.result.value, null, 1)); }
  ws.close();
})().catch(e => { console.error(e.message); process.exit(1); });
