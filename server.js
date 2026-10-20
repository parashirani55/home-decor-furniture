// ==============================================================================
// Varina Furniture - Master Node.js Gateway for cPanel / LiteSpeed / Passenger
// Entry Point: server.js
// Domain: http://shop.varinafurniture.in/
//
// Routing Architecture:
//   - http://shop.varinafurniture.in/        -> Luxury Storefront (Next.js)
//   - http://shop.varinafurniture.in/admin   -> Executive Admin Dashboard (Next.js)
//   - http://shop.varinafurniture.in/api     -> Central REST API Engine (Express + MySQL)
//   - http://shop.varinafurniture.in/uploads -> Static Uploaded Assets & Imagery
// ==============================================================================

const http = require('http');
const net = require('net');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

// 1. Load Environment Variables (from .env.production or .env)
const envPaths = process.platform === 'win32'
  ? [
      path.resolve(__dirname, 'apps/backend/.env'),
      path.resolve(__dirname, '.env'),
    ]
  : [
      path.resolve(__dirname, '.env.production'),
      path.resolve(__dirname, '.env'),
      path.resolve(__dirname, 'apps/backend/.env'),
    ];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    for (const line of envContent.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

// Normalize and tune DATABASE_URL for robust MySQL connection on Linux/cPanel
if (process.env.DATABASE_URL) {
  let dbUrl = process.env.DATABASE_URL;
  // Replace localhost with 127.0.0.1 to eliminate IPv6 ::1 lookup/timeout issues
  dbUrl = dbUrl.replace('@localhost:', '@127.0.0.1:');
  if (!dbUrl.includes('connect_timeout')) {
    const sep = dbUrl.includes('?') ? '&' : '?';
    dbUrl = `${dbUrl}${sep}connection_limit=10&connect_timeout=30&pool_timeout=30&socket_timeout=30`;
  }
  process.env.DATABASE_URL = dbUrl;
}

// Ensure apps/backend/.env exists with valid tuned DATABASE_URL on production (Linux/cPanel)
const backendEnvPath = path.resolve(__dirname, 'apps/backend/.env');
if (process.platform !== 'win32' && process.env.DATABASE_URL) {
  try {
    const envData = [
      `NODE_ENV=production`,
      `PORT=5000`,
      `DATABASE_URL="${process.env.DATABASE_URL}"`,
      `JWT_SECRET="${process.env.JWT_SECRET || 'varina-luxury-furniture-secret-key-2026'}"`,
      `JWT_REFRESH_SECRET="${process.env.JWT_REFRESH_SECRET || 'varina-luxury-furniture-refresh-key-2026'}"`,
      `CORS_ORIGIN="${process.env.CORS_ORIGIN || '*'}"`,
    ].join('\n');
    fs.writeFileSync(backendEnvPath, envData, 'utf8');
    console.log('[Varina Master Server] Synchronized apps/backend/.env configuration.');
  } catch (e) {
    console.warn('[Varina Master Server] Warning writing apps/backend/.env:', e.message);
  }
}

// 2. Gateway Port & Socket Allocation
const rawPort = process.env.PORT || '8080';
const isSocket = isNaN(Number(rawPort));
const MAIN_PORT = isSocket ? rawPort : parseInt(rawPort, 10);

// Dynamic Free Port Finder - Guarantees NO "EADDRINUSE" port conflict on shared cPanel
function getFreePort(preferred) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.listen(preferred, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
    srv.on('error', () => {
      const srv2 = net.createServer();
      srv2.listen(0, '127.0.0.1', () => {
        const port = srv2.address().port;
        srv2.close(() => resolve(port));
      });
      srv2.on('error', () => resolve(preferred + 500));
    });
  });
}

let API_PORT = 15000;
let STORE_PORT = 13000;
let ADMIN_PORT = 13001;

const isWin = process.platform === 'win32';
const nodeCmd = process.execPath || 'node';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const children = [];
const serviceLogs = {};
const serviceStatus = {};
const restartLimits = {};

// 3. Fix POSIX Permissions & Clean Redundant Folders on Linux
function fixAllPermissions(targetDir) {
  if (process.platform === 'win32') return;
  try {
    const stat = fs.statSync(targetDir);
    if (stat.isDirectory()) {
      fs.chmodSync(targetDir, 0o755);
      for (const file of fs.readdirSync(targetDir)) {
        fixAllPermissions(path.join(targetDir, file));
      }
    } else {
      if (targetDir.endsWith('.so.node') || targetDir.endsWith('.sh') || targetDir.endsWith('.node')) {
        fs.chmodSync(targetDir, 0o755);
      } else {
        fs.chmodSync(targetDir, 0o644);
      }
    }
  } catch (e) {}
}

// Setup and discover Prisma Query Engine for Linux (Debian OpenSSL 1.0.x / 1.1.x / 3.0.x / RHEL)
function setupPrismaEngines() {
  if (process.platform === 'win32') {
    return null;
  }
  const engineNames = [
    'libquery_engine-debian-openssl-1.0.x.so.node',
    'libquery_engine-debian-openssl-1.1.x.so.node',
    'libquery_engine-debian-openssl-3.0.x.so.node',
    'libquery_engine-rhel-openssl-1.0.x.so.node',
    'libquery_engine-rhel-openssl-3.0.x.so.node',
  ];

  const searchDirs = [
    path.resolve(__dirname, 'node_modules/.prisma/client'),
    path.resolve(__dirname, 'apps/backend/node_modules/.prisma/client'),
    '/tmp/prisma-engines',
  ];

  let resolvedEngine = null;
  for (const name of engineNames) {
    for (const dir of searchDirs) {
      const candidate = path.join(dir, name);
      if (fs.existsSync(candidate)) {
        resolvedEngine = candidate;
        break;
      }
    }
    if (resolvedEngine) break;
  }

  // On Linux/cPanel, replicate engine to fallback directories that Prisma searches
  if (process.platform !== 'win32') {
    const fallbackDirs = [
      '/tmp/prisma-engines',
      '/home/eliteinf/nodevenv/shop.varinafurniture.in/20/lib/node_modules/.prisma/client',
      path.resolve(__dirname, 'apps/backend/node_modules/.prisma/client'),
      path.resolve(__dirname, 'node_modules/.prisma/client'),
    ];

    const sourceEngine = resolvedEngine || path.resolve(__dirname, 'node_modules/.prisma/client/libquery_engine-debian-openssl-1.0.x.so.node');

    for (const targetDir of fallbackDirs) {
      try {
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true, mode: 0o755 });
        }
        for (const dir of searchDirs) {
          if (!fs.existsSync(dir)) continue;
          for (const file of fs.readdirSync(dir)) {
            if (file.endsWith('.so.node')) {
              const src = path.join(dir, file);
              const dst = path.join(targetDir, file);
              if (!fs.existsSync(dst)) {
                fs.copyFileSync(src, dst);
              }
              try { fs.chmodSync(dst, 0o755); } catch (e) {}
            }
          }
        }
      } catch (e) {}
    }
  }

  return resolvedEngine;
}


// Ensure required public directories exist
const ensureDirs = [
  path.resolve(__dirname, 'apps/backend/public/uploads/catalog'),
  path.resolve(__dirname, 'apps/backend/public/images'),
  path.resolve(__dirname, 'apps/storefront/public'),
  path.resolve(__dirname, 'apps/admin/public'),
];

for (const d of ensureDirs) {
  try {
    if (!fs.existsSync(d)) {
      fs.mkdirSync(d, { recursive: true });
    }
  } catch (e) {}
}

// Auto-link root node_modules into sub-apps if missing
const rootNodeModules = path.resolve(__dirname, 'node_modules');
if (fs.existsSync(rootNodeModules)) {
  for (const appDir of ['apps/backend', 'apps/admin', 'apps/storefront']) {
    const subModules = path.resolve(__dirname, appDir, 'node_modules');
    if (!fs.existsSync(subModules)) {
      try {
        fs.symlinkSync(rootNodeModules, subModules, 'junction');
      } catch (e) {}
    }
  }
}

function startService(name, cwd, cmd, args, envVars = {}) {
  console.log(`[Varina Master Server] Starting ${name}...`);
  serviceLogs[name] = [`[${new Date().toISOString()}] Launching ${cmd} ${args.join(' ')}`];
  serviceStatus[name] = 'Starting';

  const childEnv = {
    ...process.env,
    NODE_PATH: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(__dirname, cwd, 'node_modules'),
      process.env.NODE_PATH || '',
    ].filter(Boolean).join(path.delimiter),
    ...envVars,
  };

  const child = spawn(cmd, args, {
    cwd: path.resolve(__dirname, cwd),
    env: childEnv,
    stdio: 'pipe',
    shell: false,
  });

  const appendLog = (data) => {
    const text = data.toString();
    console.log(`[${name}] ${text.trim()}`);
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (!serviceLogs[name]) serviceLogs[name] = [];
    serviceLogs[name].push(...lines);
    if (serviceLogs[name].length > 100) {
      serviceLogs[name] = serviceLogs[name].slice(-100);
    }
  };

  if (child.stdout) child.stdout.on('data', appendLog);
  if (child.stderr) child.stderr.on('data', appendLog);

  child.on('spawn', () => {
    serviceStatus[name] = 'Running';
  });

  child.on('error', (err) => {
    console.error(`[${name}] Failed to start:`, err.message);
    serviceStatus[name] = `Error: ${err.message}`;
    if (!serviceLogs[name]) serviceLogs[name] = [];
    serviceLogs[name].push(`[ERROR] ${err.message}`);
  });


  child.on('exit', (code, signal) => {
    console.warn(`[${name}] Process exited with code ${code} / signal ${signal}`);
    serviceStatus[name] = `Exited (code ${code})`;
    if (!serviceLogs[name]) serviceLogs[name] = [];
    serviceLogs[name].push(`[EXIT] Code ${code}, Signal ${signal}`);

    if (code !== 0) {
      restartLimits[name] = (restartLimits[name] || 0) + 1;
      if (restartLimits[name] <= 5) {
        const delay = 5000;
        console.log(`[Varina Master Server] Auto-restarting ${name} in ${delay / 1000}s (attempt ${restartLimits[name]}/5)...`);
        setTimeout(() => {
          startService(name, cwd, cmd, args, envVars);
        }, delay);
      }
    }
  });

  children.push(child);
  return child;
}

function findNextBin(appDir) {
  const localBin = path.resolve(__dirname, appDir, 'node_modules/next/dist/bin/next');
  if (fs.existsSync(localBin)) return localBin;
  const rootBin = path.resolve(__dirname, 'node_modules/next/dist/bin/next');
  if (fs.existsSync(rootBin)) return rootBin;
  return null;
}

// 4. Native Zero-Dependency HTTP Proxy Router
function proxyRequest(req, res, targetPort) {
  const options = {
    hostname: '127.0.0.1',
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      'x-forwarded-for': req.socket.remoteAddress || '',
      'x-forwarded-proto': req.headers['x-forwarded-proto'] || 'http',
      'x-forwarded-host': req.headers.host || '',
    },
  };

  const proxy = http.request(options, (targetRes) => {
    res.writeHead(targetRes.statusCode, targetRes.headers);
    targetRes.pipe(res, { end: true });
  });

  proxy.setTimeout(12000, () => {
    proxy.destroy(new Error('Internal process took more than 12s to respond'));
  });

  proxy.on('error', (err) => {
    res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
    const hasDependencies = fs.existsSync(path.resolve(__dirname, 'node_modules/express'));

    if (!hasDependencies) {
      res.end(`
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:50px auto;padding:32px;background:#fff;border-radius:12px;border:1px solid #e5e7eb;box-shadow:0 4px 12px rgba(0,0,0,0.06);color:#1f2937;">
          <h2 style="color:#811812;margin-top:0;">Varina Furniture — Setup Required</h2>
          <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:14px;border-radius:4px;margin:18px 0;font-size:14px;color:#92400e;">
            <strong>Step Missing: Dependencies not installed yet</strong><br/>
            Node modules were not found on the server.
          </div>
          <p style="font-size:15px;line-height:1.6;">To finish your installation with zero terminal work:</p>
          <ol style="font-size:14px;line-height:1.8;padding-left:20px;color:#4b5563;">
            <li>Go back to your cPanel <b>Setup Node.js App</b> page.</li>
            <li>Scroll down to <b>Detected configuration files</b> (where <code>package.json</code> is listed).</li>
            <li>Click the blue <b>"Run NPM Install"</b> button.</li>
            <li>Once complete, click <b>Restart</b> at the top.</li>
          </ol>
          <p style="font-size:13px;color:#9ca3af;margin-top:24px;">After restarting, refresh this page to access your live store.</p>
        </div>
      `);
    } else {
      res.end(`
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:800px;margin:40px auto;padding:32px;background:#fff;border-radius:12px;border:1px solid #e5e7eb;box-shadow:0 4px 12px rgba(0,0,0,0.06);color:#1f2937;">
          <h2 style="color:#811812;margin-top:0;">Varina Furniture — Starting Services</h2>
          <p style="color:#4b5563;">The platform is initializing internal micro-services. Please refresh in 10-15 seconds.</p>
          <div style="background:#0f172a;color:#f8fafc;padding:18px;border-radius:8px;font-family:monospace;font-size:12px;overflow:auto;max-height:420px;line-height:1.6;">
            <div><strong style="color:#38bdf8;">Status Overview:</strong></div>
            ${Object.entries(serviceStatus).map(([k, v]) => `<div>• ${k}: ${v}</div>`).join('')}
            <hr style="border:0;border-top:1px solid #334155;margin:12px 0;"/>
            <div><strong style="color:#38bdf8;">Detailed Service Diagnostics:</strong></div>
            ${Object.entries(serviceLogs).map(([k, logs]) => `
              <div style="margin-top:10px;color:#facc15;font-weight:bold;">[${k}]</div>
              ${logs.slice(-25).map(l => `<div style="padding-left:12px;white-space:pre-wrap;color:#e2e8f0;">${l}</div>`).join('')}
            `).join('')}
          </div>
          <p style="font-size:13px;color:#9ca3af;margin-top:18px;">Target Port: ${targetPort} | Status: Connecting...</p>
        </div>
      `);
    }
  });

  req.pipe(proxy, { end: true });
}

// 5. Gateway HTTP Server
const server = http.createServer((req, res) => {
  const host = (req.headers.host || '').toLowerCase();
  const url = req.url || '/';

  // Immediate check if npm dependencies are installed
  const hasDependencies = fs.existsSync(path.resolve(__dirname, 'node_modules/express'));
  if (!hasDependencies) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:50px auto;padding:32px;background:#fff;border-radius:12px;border:1px solid #e5e7eb;box-shadow:0 4px 12px rgba(0,0,0,0.06);color:#1f2937;">
        <h2 style="color:#811812;margin-top:0;">Varina Furniture — Almost Ready!</h2>
        <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:14px;border-radius:4px;margin:18px 0;font-size:14px;color:#92400e;">
          <strong>One Click Remaining: Install Dependencies</strong><br/>
          Your application files are uploaded, but the Node packages have not been installed yet.
        </div>
        <p style="font-size:15px;line-height:1.6;">In your cPanel screen:</p>
        <ol style="font-size:14px;line-height:1.8;padding-left:20px;color:#4b5563;">
          <li>Go to your cPanel <b>Setup Node.js App</b> page.</li>
          <li>Scroll down to <b>Detected configuration files</b> (next to <code>package.json</code>).</li>
          <li>Click the blue <b>"Run NPM Install"</b> button.</li>
          <li>Once complete, click the blue <b>RESTART</b> button at the top.</li>
        </ol>
        <p style="font-size:13px;color:#9ca3af;margin-top:24px;">After restarting, this page will automatically display your live store.</p>
      </div>
    `);
  }

  // Subdomain routing (if subdomains are configured)
  if (host.startsWith('api.')) {
    return proxyRequest(req, res, API_PORT);
  }
  if (host.startsWith('admin.')) {
    return proxyRequest(req, res, ADMIN_PORT);
  }

  // Path-based routing on main domain (http://shop.varinafurniture.in/)
  if (url.startsWith('/api') || url.startsWith('/health') || url.startsWith('/uploads')) {
    return proxyRequest(req, res, API_PORT);
  }

  if (url.startsWith('/admin')) {
    return proxyRequest(req, res, ADMIN_PORT);
  }

  // Default: Storefront
  return proxyRequest(req, res, STORE_PORT);
});

// 6. Handle WebSocket Upgrades
server.on('upgrade', (req, socket, head) => {
  const host = (req.headers.host || '').toLowerCase();
  const url = req.url || '/';

  let targetPort = STORE_PORT;
  if (host.startsWith('admin.') || url.startsWith('/admin')) {
    targetPort = ADMIN_PORT;
  } else if (host.startsWith('api.') || url.startsWith('/api') || url.startsWith('/uploads')) {
    targetPort = API_PORT;
  }

  const options = {
    hostname: '127.0.0.1',
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: req.headers,
  };

  const proxyReq = http.request(options);
  proxyReq.on('upgrade', (targetRes, targetSocket, targetHead) => {
    socket.write(
      `HTTP/1.1 101 Switching Protocols\r\n` +
      Object.keys(targetRes.headers)
        .map((k) => `${k}: ${targetRes.headers[k]}`)
        .join('\r\n') +
      '\r\n\r\n'
    );
    targetSocket.pipe(socket);
    socket.pipe(targetSocket);
  });

  proxyReq.on('error', () => {
    socket.destroy();
  });

  proxyReq.end();
});

// 7. Master Bootloader Function
async function bootPlatform() {
  // Find guaranteed available, free ports
  API_PORT = await getFreePort(15000);
  STORE_PORT = await getFreePort(13000);
  ADMIN_PORT = await getFreePort(13001);

  console.log(`[Varina Master Server] Dynamic Ports Allocated: API=${API_PORT}, Store=${STORE_PORT}, Admin=${ADMIN_PORT}`);

  // Launch Internal Micro-Services
  // A) Backend REST API
  const backendDist = path.resolve(__dirname, 'apps/backend/dist/server.js');
  const prismaEngine = setupPrismaEngines();
  const backendEnv = {
    PORT: String(API_PORT),
    NODE_ENV: 'production',
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
  };
  if (prismaEngine) {
    backendEnv.PRISMA_QUERY_ENGINE_LIBRARY = prismaEngine;
    console.log(`[Varina Master Server] Using Prisma Query Engine: ${prismaEngine}`);
  }

  if (fs.existsSync(backendDist)) {
    startService('Backend API', 'apps/backend', nodeCmd, ['dist/server.js'], backendEnv);
  } else {
    startService('Backend API (TS)', 'apps/backend', npxCmd, ['tsx', 'src/server.ts'], backendEnv);
  }

  // B) Executive Administration Dashboard
  const adminNextBin = findNextBin('apps/admin');
  if (adminNextBin) {
    startService('Admin Dashboard', 'apps/admin', nodeCmd, [adminNextBin, 'start', '-p', String(ADMIN_PORT)], {
      PORT: String(ADMIN_PORT),
      NODE_ENV: 'production',
    });
  } else {
    startService('Admin Dashboard', 'apps/admin', npxCmd, ['next', 'start', '-p', String(ADMIN_PORT)], {
      PORT: String(ADMIN_PORT),
      NODE_ENV: 'production',
    });
  }

  // C) Customer Storefront
  const storeNextBin = findNextBin('apps/storefront');
  if (storeNextBin) {
    startService('Storefront Client', 'apps/storefront', nodeCmd, [storeNextBin, 'start', '-p', String(STORE_PORT)], {
      PORT: String(STORE_PORT),
      NODE_ENV: 'production',
    });
  } else {
    startService('Storefront Client', 'apps/storefront', npxCmd, ['next', 'start', '-p', String(STORE_PORT)], {
      PORT: String(STORE_PORT),
      NODE_ENV: 'production',
    });
  }

  // Start Gateway Listening
  server.listen(MAIN_PORT, () => {
    console.log('================================================================');
    console.log(' ✨ Varina Furniture Platform Online');
    console.log(` 🌐 Gateway Port:  ${MAIN_PORT}`);
    console.log(` 🛒 Storefront:    http://shop.varinafurniture.in/ (Port: ${STORE_PORT})`);
    console.log(` 👑 Admin Panel:   http://shop.varinafurniture.in/admin (Port: ${ADMIN_PORT})`);
    console.log(` ⚙️  REST API:      http://shop.varinafurniture.in/api/v1 (Port: ${API_PORT})`);
    console.log('================================================================');
  });
}

bootPlatform().catch((err) => {
  console.error('[Varina Master Server] Fatal error booting platform:', err);
  process.exit(1);
});

// Graceful termination
const shutdown = () => {
  console.log('[Varina Master Server] Shutting down child services...');
  for (const child of children) {
    try {
      child.kill('SIGTERM');
    } catch (e) {}
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
