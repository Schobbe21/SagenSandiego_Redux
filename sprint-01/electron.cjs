'use strict';

const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');

app.whenReady().then(() => {
 const offlineSession = session.fromPartition('persist:sagensandiego-offline');
 offlineSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']}, (_details,reply) => reply({cancel:true}));
 function openGame() {
  const window = new BrowserWindow({
   width: 1180,
   height: 840,
   webPreferences: {session:offlineSession, sandbox:true, contextIsolation:true}
  });
  window.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  window.loadFile(path.join(__dirname,'..','index.html'));
 }
 openGame();
 app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) openGame(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
