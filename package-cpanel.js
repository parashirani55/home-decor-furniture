// ==============================================================================
// Varina Furniture - Automated cPanel Deployment Packager
// Creates a clean, ready-to-upload ZIP file for cPanel / LiteSpeed hosting
// ==============================================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = __dirname;
const deployDir = path.resolve(rootDir, 'deploy-package');
const zipFile = path.resolve(rootDir, 'varina-cpanel-deploy.zip');

console.log('📦 Starting Varina Furniture Deployment Packaging...');

// 1. Clean previous build folders
if (fs.existsSync(deployDir)) {
  console.log('Cleaning previous deploy-package directory...');
  fs.rmSync(deployDir, { recursive: true, force: true });
}
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

fs.mkdirSync(deployDir, { recursive: true });

// Helper to copy files/folders recursively
function copySync(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`[WARN] Source path does not exist: ${src}`);
    return;
  }
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const file of fs.readdirSync(src)) {
      copySync(path.join(src, file), path.join(dest, file));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// 2. Copy Root Assets
console.log('Copying root orchestrator and config files...');
copySync(path.join(rootDir, 'server.js'), path.join(deployDir, 'server.js'));
copySync(path.join(rootDir, 'package.json'), path.join(deployDir, 'package.json'));

if (fs.existsSync(path.join(rootDir, '.env.production'))) {
  copySync(path.join(rootDir, '.env.production'), path.join(deployDir, '.env.production'));
} else if (fs.existsSync(path.join(rootDir, '.env'))) {
  copySync(path.join(rootDir, '.env'), path.join(deployDir, '.env.production'));
}

if (fs.existsSync(path.join(rootDir, '.htaccess'))) {
  copySync(path.join(rootDir, '.htaccess'), path.join(deployDir, '.htaccess'));
}

if (fs.existsSync(path.join(rootDir, 'varina_complete_database.sql'))) {
  copySync(path.join(rootDir, 'varina_complete_database.sql'), path.join(deployDir, 'varina_complete_database.sql'));
}

// 3. Copy Backend
console.log('Copying Backend build artifacts...');
copySync(path.join(rootDir, 'apps/backend/package.json'), path.join(deployDir, 'apps/backend/package.json'));
copySync(path.join(rootDir, 'apps/backend/dist'), path.join(deployDir, 'apps/backend/dist'));
copySync(path.join(rootDir, 'apps/backend/prisma'), path.join(deployDir, 'apps/backend/prisma'));
copySync(path.join(rootDir, 'apps/backend/public'), path.join(deployDir, 'apps/backend/public'));

// Guarantee apps/backend/.env is included
if (fs.existsSync(path.join(rootDir, '.env.production'))) {
  copySync(path.join(rootDir, '.env.production'), path.join(deployDir, 'apps/backend/.env'));
  copySync(path.join(rootDir, '.env.production'), path.join(deployDir, 'apps/backend/.env.production'));
}

// 4. Copy Admin
console.log('Copying Admin Dashboard build artifacts...');
copySync(path.join(rootDir, 'apps/admin/package.json'), path.join(deployDir, 'apps/admin/package.json'));
copySync(path.join(rootDir, 'apps/admin/next.config.js'), path.join(deployDir, 'apps/admin/next.config.js'));
copySync(path.join(rootDir, 'apps/admin/public'), path.join(deployDir, 'apps/admin/public'));
copySync(path.join(rootDir, 'apps/admin/.next'), path.join(deployDir, 'apps/admin/.next'));

// 5. Copy Storefront
console.log('Copying Storefront build artifacts...');
copySync(path.join(rootDir, 'apps/storefront/package.json'), path.join(deployDir, 'apps/storefront/package.json'));
if (fs.existsSync(path.join(rootDir, 'apps/storefront/next.config.js'))) {
  copySync(path.join(rootDir, 'apps/storefront/next.config.js'), path.join(deployDir, 'apps/storefront/next.config.js'));
}
if (fs.existsSync(path.join(rootDir, 'apps/storefront/next.config.mjs'))) {
  copySync(path.join(rootDir, 'apps/storefront/next.config.mjs'), path.join(deployDir, 'apps/storefront/next.config.mjs'));
}
copySync(path.join(rootDir, 'apps/storefront/public'), path.join(deployDir, 'apps/storefront/public'));
copySync(path.join(rootDir, 'apps/storefront/.next'), path.join(deployDir, 'apps/storefront/.next'));

// Remove duplicate uploads folder from admin and storefront public
// Uploads are strictly served by Backend API via /uploads proxy, eliminating Next.js scandir crashes
const adminUploads = path.join(deployDir, 'apps/admin/public/uploads');
const storeUploads = path.join(deployDir, 'apps/storefront/public/uploads');
if (fs.existsSync(adminUploads)) fs.rmSync(adminUploads, { recursive: true, force: true });
if (fs.existsSync(storeUploads)) fs.rmSync(storeUploads, { recursive: true, force: true });

// 6. Copy Packages
if (fs.existsSync(path.join(rootDir, 'packages'))) {
  console.log('Copying shared packages...');
  copySync(path.join(rootDir, 'packages'), path.join(deployDir, 'packages'));
}

// 7. Copy pre-compiled Prisma Runtime & Linux Engine Binaries
// Prevents cPanel CloudLinux out-of-memory errors by providing pre-built binaries
if (fs.existsSync(path.join(rootDir, 'node_modules/.prisma'))) {
  console.log('Copying pre-compiled Prisma Linux engines...');
  copySync(path.join(rootDir, 'node_modules/.prisma'), path.join(deployDir, 'node_modules/.prisma'));
  copySync(path.join(rootDir, 'node_modules/.prisma'), path.join(deployDir, 'apps/backend/node_modules/.prisma'));
}
if (fs.existsSync(path.join(rootDir, 'node_modules/@prisma/client'))) {
  console.log('Copying pre-compiled @prisma/client runtime...');
  copySync(path.join(rootDir, 'node_modules/@prisma/client'), path.join(deployDir, 'node_modules/@prisma/client'));
  copySync(path.join(rootDir, 'node_modules/@prisma/client'), path.join(deployDir, 'apps/backend/node_modules/@prisma/client'));
}

if (fs.existsSync(path.join(rootDir, 'node_modules/express-rate-limit'))) {
  console.log('Copying express-rate-limit...');
  copySync(path.join(rootDir, 'node_modules/express-rate-limit'), path.join(deployDir, 'node_modules/express-rate-limit'));
}

// 7. Compress into ZIP archive
console.log('Compressing files into varina-cpanel-deploy.zip...');
try {
  const psCmd = `powershell -Command "Get-ChildItem -Path '${deployDir}' -Force | Compress-Archive -DestinationPath '${zipFile}' -Force"`;
  execSync(psCmd, { stdio: 'inherit' });
  console.log(`\n✅ SUCCESS! Deployment package created:\n   ${zipFile}`);
  console.log(`\nSize: ${(fs.statSync(zipFile).size / (1024 * 1024)).toFixed(2)} MB`);
} catch (err) {
  console.error('Failed to create ZIP archive with PowerShell:', err.message);
  console.log(`The uncompressed files are available in: ${deployDir}`);
}
