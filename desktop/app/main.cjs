const { app, BrowserWindow, WebContentsView, protocol, net, Menu, ipcMain } = require('electron');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readdirSync, readFileSync, writeFileSync, mkdirSync } = require('node:fs');

const TITLE = 'Working Title Corgi Game';
const CHROME_HEIGHT = 38;
const root = join(__dirname, 'play');
const files = new Set(readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(root.length + 1).replaceAll('\\', '/')));
const sandbox = { sandbox: true, contextIsolation: true, nodeIntegration: false };

protocol.registerSchemesAsPrivileged([{ scheme: 'corgi', privileges: {
  standard: true, secure: true, supportFetchAPI: true
} }]);
app.setName(TITLE);
app.setPath('userData', join(app.getPath('exe'), '..', 'desktop-profile'));
app.setAppUserModelId('WorkingTitle.CorgiGame');

/* whether the player last chose full screen */
const choice = () => join(app.getPath('userData'), 'window.json');
function remembered() {
  try { return JSON.parse(readFileSync(choice(), 'utf8')).fullScreen === true; } catch { return false; }
}
function remember(fullScreen) {
  try {
    mkdirSync(app.getPath('userData'), { recursive: true });
    writeFileSync(choice(), JSON.stringify({ fullScreen }));
  } catch (error) { console.error(error); }
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  protocol.handle('corgi', request => {
    const url = new URL(request.url);
    const file = url.pathname.slice(1) || 'index.html';
    if (url.host !== 'game' || request.method !== 'GET' || !files.has(file)) {
      return new Response('Not found', { status: 404 });
    }
    return net.fetch(pathToFileURL(join(root, file)).href);
  });

  const window = new BrowserWindow({
    title: TITLE, width: 1280, height: 800, minWidth: 700, minHeight: 460,
    backgroundColor: '#171510', icon: join(__dirname, 'icon.png'),
    show: false, titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#171510', symbolColor: '#f4e5cb', height: CHROME_HEIGHT },
    webPreferences: sandbox
  });
  const game = new WebContentsView({ webPreferences: {
    ...sandbox, backgroundThrottling: false, preload: join(__dirname, 'preload.cjs')
  } });
  const gameOrigin = 'corgi://game';
  const session = game.webContents.session;
  session.setPermissionCheckHandler((contents, permission, origin) => {
    return permission !== 'hid' || (contents === game.webContents && origin === gameOrigin);
  });
  session.setDevicePermissionHandler(({ deviceType, origin, device }) => {
    return deviceType === 'hid' && origin === gameOrigin && device.vendorId === 0x28de &&
      [0x1302, 0x1303, 0x1304, 0x1305].includes(device.productId);
  });
  game.setBackgroundColor('#171510');
  game.setVisible(false);
  window.contentView.addChildView(game);
  let run = 0;
  let timer;
  let ready = false;

  function resize() {
    if (window.isDestroyed()) return;
    const [width, height] = window.getContentSize();
    const y = window.isFullScreen() ? 0 : CHROME_HEIGHT;
    game.setBounds({ x: 0, y, width, height: Math.max(0, height - y) });
  }

  function status(message = '') {
    if (window.webContents.isDestroyed()) return;
    window.webContents.executeJavaScript(
      'window.startupStatus(' + JSON.stringify(message) + ')'
    ).catch(() => {});
  }

  function fail(message) {
    if (window.isDestroyed()) return;
    ++run;
    clearTimeout(timer);
    ready = false;
    game.setVisible(false);
    if (window.isFullScreen()) window.setFullScreen(false);
    status(message);
    window.webContents.focus();
  }

  async function start() {
    const active = ++run;
    const deadline = Date.now() + 120000;
    clearTimeout(timer);
    status();
    ready = false;
    game.setVisible(false);
    game.webContents.setBackgroundThrottling(false);
    try {
      await game.webContents.loadURL('corgi://game/index.html');
    } catch {
      if (run === active) fail('The game files could not be opened.');
      return;
    }
    async function check() {
      if (run !== active || game.webContents.isDestroyed()) return;
      const state = await game.webContents.executeJavaScript(
        '({ready: Boolean(window.ready), failed: Boolean(window.failed)})'
      ).catch(() => null);
      if (run !== active) return;
      if (state?.failed) return fail('The game could not initialize its renderer.');
      if (state?.ready) {
        resize();
        game.setVisible(true);
        game.webContents.setBackgroundThrottling(true);
        game.webContents.focus();
        ready = true;
      } else if (Date.now() >= deadline) {
        fail('The game took too long to start.');
      } else {
        timer = setTimeout(check, 125);
      }
    }
    await check();
  }

  /* only the player's own choice is remembered, not the way out after a failure */
  function choose(fullScreen) {
    window.setFullScreen(fullScreen);
    remember(fullScreen);
  }

  function report() {
    if (!game.webContents.isDestroyed()) game.webContents.send('fullscreen-changed', window.isFullScreen());
  }

  ipcMain.handle('fullscreen-get', event => event.sender === game.webContents && window.isFullScreen());
  ipcMain.on('fullscreen-set', (event, value) => {
    if (event.sender === game.webContents) choose(value === true);
  });

  function shortcut(event, input) {
    if (input.type === 'keyDown' && !input.isAutoRepeat &&
        (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      event.preventDefault();
      choose(!window.isFullScreen());
    }
  }

  for (const contents of [window.webContents, game.webContents]) {
    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    contents.on('before-input-event', shortcut);
  }

  window.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
    if (url === 'corgi-shell://retry/' && !ready) void start();
  });
  game.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
    if (url === 'corgi://quit/') app.quit();
  });
  game.webContents.on('page-title-updated', event => event.preventDefault());
  game.webContents.on('render-process-gone', () => fail('The game renderer closed unexpectedly.'));
  for (const event of ['resize', 'enter-full-screen', 'leave-full-screen']) window.on(event, resize);
  for (const event of ['enter-full-screen', 'leave-full-screen']) window.on(event, report);
  window.on('closed', () => {
    ++run;
    clearTimeout(timer);
    if (!game.webContents.isDestroyed()) game.webContents.close();
  });

  await window.loadFile(join(__dirname, 'startup.html'));
  resize();
  window.show();
  if (remembered()) window.setFullScreen(true);
  resize();
  void start();
}).catch(error => {
  console.error(error);
  app.quit();
});
app.on('window-all-closed', () => app.quit());
