const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mm', {
  get: () => ipcRenderer.invoke('ui:get'),
  set: patch => ipcRenderer.invoke('ui:set', patch),
  run: name => ipcRenderer.invoke('ui:run', name),
  on: fn => ipcRenderer.on('ui:state', (_e, state) => fn(state))
});
