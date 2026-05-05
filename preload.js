const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileDialog: () => ipcRenderer.invoke('save-file-dialog'),
  readVault: (filePath) => ipcRenderer.invoke('read-vault', filePath),
  writeVault: (filePath, data) => ipcRenderer.invoke('write-vault', filePath, data),
  onMenuOpenVault: (callback) => {
    const listener = (_event) => callback();
    ipcRenderer.on('menu-open-vault', listener);
    return () => ipcRenderer.removeListener('menu-open-vault', listener);
  },
  onMenuCreateVault: (callback) => {
    const listener = (_event) => callback();
    ipcRenderer.on('menu-create-vault', listener);
    return () => ipcRenderer.removeListener('menu-create-vault', listener);
  }
});
