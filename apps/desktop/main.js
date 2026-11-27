const { app, BrowserWindow, Menu, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const https = require('https');
const http = require('http');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 1080,
    minHeight: 700,
    title: 'Varina Furniture — Windows Desktop Edition (Since 1977)',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#FAF8F5',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  // Load the desktop application UI
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // Open links marked target="_blank" in external system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createApplicationMenu();
}

function createApplicationMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Print Order / Invoice',
          accelerator: 'CmdOrCtrl+P',
          click: () => {
            if (mainWindow) mainWindow.webContents.print();
          },
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'Alt+F4',
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload', accelerator: 'CmdOrCtrl+R' },
        { role: 'forceReload', accelerator: 'CmdOrCtrl+Shift+R' },
        { type: 'separator' },
        { role: 'resetZoom', accelerator: 'CmdOrCtrl+0' },
        { role: 'zoomIn', accelerator: 'CmdOrCtrl+Plus' },
        { role: 'zoomOut', accelerator: 'CmdOrCtrl+-' },
        { type: 'separator' },
        { role: 'togglefullscreen', accelerator: 'F11' },
      ],
    },
    {
      label: 'Backend',
      submenu: [
        {
          label: 'Check Cloud API Health',
          click: async () => {
            try {
              const res = await testBackendConnection('https://varina-api.onrender.com/api/v1/cms/banners');
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: 'Varina Cloud API Status',
                message: res.ok ? 'Cloud Backend is Online & Connected!' : 'Backend Connection Issue',
                detail: `Status: ${res.status}\nTarget: https://varina-api.onrender.com/api/v1\nMessage: ${res.message}`,
              });
            } catch (err) {
              dialog.showMessageBox(mainWindow, {
                type: 'error',
                title: 'Connection Error',
                message: 'Failed to connect to backend',
                detail: err.message,
              });
            }
          },
        },
        {
          label: 'Check Local API Health (Port 5000)',
          click: async () => {
            try {
              const res = await testBackendConnection('http://localhost:5000/api/v1/cms/banners');
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: 'Local Backend Status',
                message: res.ok ? 'Local Backend is Online!' : 'Local Backend is Offline',
                detail: `Status: ${res.status}\nTarget: http://localhost:5000/api/v1\nMessage: ${res.message}`,
              });
            } catch (err) {
              dialog.showMessageBox(mainWindow, {
                type: 'warning',
                title: 'Local Backend Offline',
                message: 'No local backend detected on port 5000',
                detail: 'Ensure npm run dev is running in apps/backend or continue using the Cloud API.',
              });
            }
          },
        },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About Varina Furniture',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Varina Furniture Desktop',
              message: 'Varina Furniture — Windows Desktop Edition\nVersion 1.0.0 (Since 1977)',
              detail:
                'We Furnish Your Dream.\nManufactured with authentic Saagwood craftsmanship in Rajkot, Gujarat.\nConnected live to Varina API & Admin Dashboard.',
            });
          },
        },
        {
          label: 'Open Web Storefront',
          click: () => {
            shell.openExternal('https://varinafurniture.in');
          },
        },
        {
          label: 'Open Admin Dashboard',
          click: () => {
            shell.openExternal('https://varina-admin.vercel.app/');
          },
        },
      ],
    },
  ];

  // Developer tools toggle in development
  if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
    template.push({
      label: 'Developer',
      submenu: [{ role: 'toggleDevTools', accelerator: 'CmdOrCtrl+Shift+I' }],
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function testBackendConnection(targetUrl) {
  return new Promise((resolve) => {
    const isHttps = targetUrl.startsWith('https');
    const client = isHttps ? https : http;
    const req = client.get(targetUrl, { timeout: 6000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          ok: res.statusCode >= 200 && res.statusCode < 400,
          status: res.statusCode,
          message: 'Response received successfully.',
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        ok: false,
        status: 0,
        message: err.message,
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        ok: false,
        status: 408,
        message: 'Request timed out.',
      });
    });
  });
}

// IPC Handlers
ipcMain.handle('get-app-info', () => {
  return {
    name: 'Varina Furniture',
    version: '1.0.0',
    platform: process.platform,
    arch: process.arch,
  };
});

ipcMain.handle('test-backend-connection', async (_event, url) => {
  return await testBackendConnection(url);
});

ipcMain.on('open-external', (_event, url) => {
  if (url && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:'))) {
    shell.openExternal(url);
  }
});

ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

// App Lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
