const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

// Detect dev vs production
const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),

      // 🔐 Security-safe defaults
      contextIsolation: true,
      nodeIntegration: false,

      // ✅ REQUIRED FOR PhET <webview>
      webviewTag: true
    }
  });

  if (isDev) {
    win.loadURL("http://localhost:5173");
    // win.webContents.openDevTools(); // optional
  } else {
    win.loadFile(path.join(__dirname, "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// IPC example (safe)
ipcMain.handle("example:ping", async (_event, payload) => {
  return { pong: true, payload };
});
