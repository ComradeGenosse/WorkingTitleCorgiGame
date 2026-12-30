const { contextBridge, ipcRenderer } = require('electron');

/* the one thing the game may ask of its window: full screen */
contextBridge.exposeInMainWorld('corgiDesktop', {
  isFullScreen: () => ipcRenderer.invoke('fullscreen-get'),
  setFullScreen: value => ipcRenderer.send('fullscreen-set', Boolean(value)),
  onFullScreen: heard => ipcRenderer.on('fullscreen-changed', (_event, value) => heard(value))
});
