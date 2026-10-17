import fs from 'fs';
import path from 'path';
import https from 'https';

const imagesToDownload = [
  {
    name: 'hero-banner.jpg',
    url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=80',
    folder: 'images',
  },
  {
    name: 'spotlight-craft.jpg',
    url: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80',
    folder: 'images',
  },
  {
    name: 'dining-chairs.jpg',
    url: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1000&q=80',
    folder: 'images',
  },
  {
    name: 'furniture-placeholder.jpg',
    url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
    folder: 'images',
  },
  // Category images
  {
    name: 'cat_dining-chairs.jpg',
    url: 'https://images.unsplash.com/photo-1580481077195-c26685121e42?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_dining-tables.jpg',
    url: 'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_dining-sets.jpg',
    url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_jhullas.jpg',
    url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_center-tables.jpg',
    url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_benches.jpg',
    url: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_beds.jpg',
    url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_wardrobes.jpg',
    url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_sofas.jpg',
    url: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
  {
    name: 'cat_custom-furniture.jpg',
    url: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=1000&q=80',
    folder: 'images/catalog',
  },
];

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    https
      .get(url, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          // Follow redirect
          return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
        }
        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(destPath, () => {});
          return reject(new Error(`Status ${response.statusCode} for ${url}`));
        }
        response.pipe(file);
        file.on('finish', () => {
          file.close(() => resolve(destPath));
        });
      })
      .on('error', (err) => {
        file.close();
        fs.unlink(destPath, () => {});
        reject(err);
      });
  });
}

const baseDirs = [
  'e:/varina/b2b-ecommerce-platform/apps/storefront/public',
  'e:/varina/b2b-ecommerce-platform/apps/admin/public',
  'e:/varina/b2b-ecommerce-platform/apps/backend/public',
];

async function main() {
  console.log('Starting stock image downloads...');

  for (const item of imagesToDownload) {
    const primaryDir = path.join(baseDirs[0], item.folder);
    fs.mkdirSync(primaryDir, { recursive: true });
    const targetFile = path.join(primaryDir, item.name);

    console.log(`Downloading ${item.name}...`);
    try {
      await downloadFile(item.url, targetFile);
      const stat = fs.statSync(targetFile);
      console.log(`✓ ${item.name} saved (${Math.round(stat.size / 1024)} KB)`);

      // Copy to admin and backend public dirs
      for (let i = 1; i < baseDirs.length; i++) {
        const destDir = path.join(baseDirs[i], item.folder);
        fs.mkdirSync(destDir, { recursive: true });
        fs.copyFileSync(targetFile, path.join(destDir, item.name));
      }
    } catch (err) {
      console.error(`Failed to download ${item.name}:`, err.message);
    }
  }

  // Also copy favicons and logos across all public dirs
  const faviconFiles = [
    'favicon.ico',
    'favicon.png',
    'apple-touch-icon.png',
    'varina-favicon.png',
  ];

  for (const fav of faviconFiles) {
    const src = path.join(baseDirs[0], fav);
    if (fs.existsSync(src)) {
      for (let i = 1; i < baseDirs.length; i++) {
        fs.copyFileSync(src, path.join(baseDirs[i], fav));
      }
      // Also copy to apps/admin/app/favicon.ico
      if (fav === 'favicon.ico') {
        fs.copyFileSync(src, 'e:/varina/b2b-ecommerce-platform/apps/admin/app/favicon.ico');
      }
    }
  }

  // Copy images directory logos as well
  const logoSrc = path.join(baseDirs[0], 'images');
  const files = fs.readdirSync(logoSrc);
  for (const f of files) {
    if (f.startsWith('varina-')) {
      for (let i = 1; i < baseDirs.length; i++) {
        const dest = path.join(baseDirs[i], 'images', f);
        fs.copyFileSync(path.join(logoSrc, f), dest);
      }
    }
  }

  console.log('All stock images, logos, and favicons synchronized successfully!');
}

main().catch(console.error);
