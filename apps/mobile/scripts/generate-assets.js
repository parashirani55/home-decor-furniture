const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generate() {
  const logoPath = path.resolve(__dirname, '../assets/home-decor-logo.png');
  const bgIvory = { r: 248, g: 245, b: 239, alpha: 1 }; // #F8F5EF
  const bgIvoryHex = '#F8F5EF';

  console.log('Generating Expo image assets...');
  
  // 1. icon.png (1024x1024) - Ivory background with centered logo
  const logoBuffer = await sharp(logoPath)
    .resize(720, 720, { fit: 'inside' })
    .toBuffer();
  
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: bgIvory,
    }
  })
    .composite([{ input: logoBuffer, gravity: 'centre' }])
    .png()
    .toFile(path.resolve(__dirname, '../assets/images/icon.png'));

  // 2. android-icon-foreground.png (1024x1024 transparent, logo within 66% safe zone ~600px)
  const fgLogoBuffer = await sharp(logoPath)
    .resize(600, 600, { fit: 'inside' })
    .toBuffer();

  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    }
  })
    .composite([{ input: fgLogoBuffer, gravity: 'centre' }])
    .png()
    .toFile(path.resolve(__dirname, '../assets/images/android-icon-foreground.png'));

  // 3. android-icon-background.png (1024x1024 solid Ivory)
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: bgIvory,
    }
  })
    .png()
    .toFile(path.resolve(__dirname, '../assets/images/android-icon-background.png'));

  // 4. splash-icon.png (512x512 transparent logo)
  await sharp(logoPath)
    .resize(480, 480, { fit: 'inside' })
    .toFile(path.resolve(__dirname, '../assets/images/splash-icon.png'));

  // 5. favicon.png (196x196)
  const favLogo = await sharp(logoPath)
    .resize(150, 150, { fit: 'inside' })
    .toBuffer();
  await sharp({
    create: {
      width: 196,
      height: 196,
      channels: 4,
      background: bgIvory,
    }
  })
    .composite([{ input: favLogo, gravity: 'centre' }])
    .png()
    .toFile(path.resolve(__dirname, '../assets/images/favicon.png'));

  console.log('Generating Android native mipmap and drawable assets...');

  // Android mipmap sizes:
  // density: [launcherSize, adaptiveSize]
  const densities = [
    { dir: 'mipmap-mdpi', launcher: 48, adaptive: 108 },
    { dir: 'mipmap-hdpi', launcher: 72, adaptive: 162 },
    { dir: 'mipmap-xhdpi', launcher: 96, adaptive: 216 },
    { dir: 'mipmap-xxhdpi', launcher: 144, adaptive: 324 },
    { dir: 'mipmap-xxxhdpi', launcher: 192, adaptive: 432 },
  ];

  const resBase = path.resolve(__dirname, '../android/app/src/main/res');

  for (const d of densities) {
    const targetDir = path.join(resBase, d.dir);
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

    // ic_launcher.webp (legacy square launcher on Ivory background)
    const legacyLogo = await sharp(logoPath)
      .resize(Math.round(d.launcher * 0.82), Math.round(d.launcher * 0.82), { fit: 'inside' })
      .toBuffer();
    await sharp({
      create: {
        width: d.launcher,
        height: d.launcher,
        channels: 4,
        background: bgIvory,
      }
    })
      .composite([{ input: legacyLogo, gravity: 'centre' }])
      .webp({ quality: 90 })
      .toFile(path.join(targetDir, 'ic_launcher.webp'));

    // ic_launcher_round.webp (round launcher on Ivory background)
    // create a circle mask
    const circleMaskSvg = `<svg width="${d.launcher}" height="${d.launcher}">
      <circle cx="${d.launcher/2}" cy="${d.launcher/2}" r="${d.launcher/2}" fill="#fff"/>
    </svg>`;
    const roundBase = await sharp({
      create: {
        width: d.launcher,
        height: d.launcher,
        channels: 4,
        background: bgIvory,
      }
    })
      .composite([{ input: legacyLogo, gravity: 'centre' }])
      .png()
      .toBuffer();
    
    await sharp(roundBase)
      .composite([{ input: Buffer.from(circleMaskSvg), blend: 'dest-in' }])
      .webp({ quality: 90 })
      .toFile(path.join(targetDir, 'ic_launcher_round.webp'));

    // ic_launcher_foreground.webp (adaptive foreground, logo within 66%)
    const fgSize = Math.round(d.adaptive * 0.62);
    const fgBuf = await sharp(logoPath)
      .resize(fgSize, fgSize, { fit: 'inside' })
      .toBuffer();
    await sharp({
      create: {
        width: d.adaptive,
        height: d.adaptive,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      }
    })
      .composite([{ input: fgBuf, gravity: 'centre' }])
      .webp({ quality: 90 })
      .toFile(path.join(targetDir, 'ic_launcher_foreground.webp'));

    // ic_launcher_background.webp (adaptive background solid ivory)
    await sharp({
      create: {
        width: d.adaptive,
        height: d.adaptive,
        channels: 4,
        background: bgIvory,
      }
    })
      .webp({ quality: 90 })
      .toFile(path.join(targetDir, 'ic_launcher_background.webp'));

    // ic_launcher_monochrome.webp
    await sharp({
      create: {
        width: d.adaptive,
        height: d.adaptive,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      }
    })
      .composite([{ input: fgBuf, gravity: 'centre' }])
      .webp({ quality: 90 })
      .toFile(path.join(targetDir, 'ic_launcher_monochrome.webp'));

    console.log(`Updated ${d.dir} icons.`);
  }

  // Splashscreen logos for drawables
  const splashDensities = [
    { dir: 'drawable-mdpi', size: 200 },
    { dir: 'drawable-hdpi', size: 300 },
    { dir: 'drawable-xhdpi', size: 400 },
    { dir: 'drawable-xxhdpi', size: 600 },
    { dir: 'drawable-xxxhdpi', size: 800 },
  ];

  for (const s of splashDensities) {
    const splashDir = path.join(resBase, s.dir);
    if (!fs.existsSync(splashDir)) fs.mkdirSync(splashDir, { recursive: true });

    await sharp(logoPath)
      .resize(s.size, s.size, { fit: 'inside' })
      .png()
      .toFile(path.join(splashDir, 'splashscreen_logo.png'));

    console.log(`Updated ${s.dir}/splashscreen_logo.png (${s.size}px)`);
  }

  console.log('All launcher icons and splash drawables generated successfully!');
}

generate().catch(err => {
  console.error('Error generating assets:', err);
  process.exit(1);
});
