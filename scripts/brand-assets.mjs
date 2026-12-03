// Makes the web versions of the brand files in brand/ (logo, favicons and the
// link-preview image). Run `npm run brand` after changing a file in brand/.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BRAND = 'brand';
const PUBLIC = 'public';

await mkdir(`${PUBLIC}/brand`, { recursive: true });

// Header logo: the icon (from Combo.png) and the wordmark (from Wordmark.png)
// side by side, on a transparent background. The wordmark is drawn larger,
// relative to the icon, than in Combo.png, so it reads better at header size.
// 150px tall, so it stays sharp on high-density screens.
const LOGO_HEIGHT = 150;
// Wordmark height as a share of the icon height (Combo.png has about 0.3).
const WORDMARK_SCALE = 0.4;
const iconArt = await cutOut(`${BRAND}/Combo.png`, 2, { left: 0, top: 0, width: 840, height: 1440 });
const wordArt = await cutOut(`${BRAND}/Wordmark.png`, 2);
const comboWord = await cutOut(`${BRAND}/Combo.png`, 2, { left: 840, top: 0, width: 1720, height: 1440 });
console.log(`Wordmark/icon height in Combo.png: ${(comboWord.box.height / iconArt.box.height).toFixed(2)}`);

const iconPng = await sharp(iconArt.data, { raw: iconArt.raw })
  .extract(iconArt.box)
  .resize({ height: LOGO_HEIGHT })
  .png()
  .toBuffer({ resolveWithObject: true });
const wordHeight = Math.round(LOGO_HEIGHT * WORDMARK_SCALE);
const wordPng = await sharp(wordArt.data, { raw: wordArt.raw })
  .extract(wordArt.box)
  .resize({ height: wordHeight })
  .png()
  .toBuffer({ resolveWithObject: true });
const gap = Math.round(LOGO_HEIGHT * 0.12);
const logoWidth = iconPng.info.width + gap + wordPng.info.width;
await sharp({ create: { width: logoWidth, height: LOGO_HEIGHT, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: iconPng.data, left: 0, top: 0 },
    { input: wordPng.data, left: iconPng.info.width + gap, top: Math.round((LOGO_HEIGHT - wordHeight) / 2) },
  ])
  .png({ palette: true, compressionLevel: 9 })
  .toFile(`${PUBLIC}/brand/logo.png`);
console.log(`Header logo: ${logoWidth} x ${LOGO_HEIGHT} (set these in src/components/Logo.astro)`);

// Icon on a transparent square, for favicons.
const icon = await cutOut(`${BRAND}/Icon.png`, 4);
const iconSquare = await sharp(icon.data, { raw: icon.raw })
  .extract(icon.box)
  .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const pngAt = (size) => sharp(iconSquare).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
await writeFile(`${PUBLIC}/brand/icon-192.png`, await pngAt(192));
await writeFile(
  `${PUBLIC}/favicon.ico`,
  ico([
    { size: 16, buf: await pngAt(16) },
    { size: 32, buf: await pngAt(32) },
    { size: 48, buf: await pngAt(48) },
  ]),
);

// iOS home-screen icon: needs a solid background, so the icon sits on white with some room.
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#ffffff' } })
  .composite([{ input: await sharp(iconSquare).resize(140, 140).toBuffer(), gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(`${PUBLIC}/apple-touch-icon.png`);

// Link-preview image (1200 x 630), cropped around the middle of the YouTube banner.
await sharp(`${BRAND}/Youtube Banner.png`)
  .extract({ left: 435, top: 300, width: 1600, height: 840 })
  .resize(1200, 630)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(`${PUBLIC}/brand/og.jpg`);

console.log('Brand assets written to public/ and public/brand/');

/**
 * Loads a logo drawn on white (or one region of it) and makes the white
 * transparent. Pixels next to the background are "un-blended" from white, so
 * anti-aliased edges stay smooth on any light background. Returns the pixels
 * and the box around what's visible.
 */
async function cutOut(file, padding, region) {
  const image = region ? sharp(file).extract(region) : sharp(file);
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const bg = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= 248) bg[i] = 1;
  }

  const out = Buffer.from(data);
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      if (bg[i]) {
        out[p + 3] = 0;
        continue;
      }
      if (nearBackground(x, y)) {
        const lowest = Math.min(data[p], data[p + 1], data[p + 2]);
        const alpha = (255 - lowest) / 255;
        for (let c = 0; c < 3; c++) out[p + c] = Math.round(255 - (255 - data[p + c]) / alpha);
        out[p + 3] = Math.round(alpha * 255);
      }
      if (out[p + 3] > 8) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }

  const left = Math.max(0, minX - padding);
  const top = Math.max(0, minY - padding);
  return {
    data: out,
    raw: { width: w, height: h, channels: 4 },
    box: {
      left,
      top,
      width: Math.min(w, maxX + padding + 1) - left,
      height: Math.min(h, maxY + padding + 1) - top,
    },
  };

  function nearBackground(x, y) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h && bg[yy * w + xx]) return true;
      }
    }
    return false;
  }
}

/** Packs PNGs into a .ico file (each image stored as PNG, which every current browser reads). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = header.length + dir.length;
  images.forEach(({ size, buf }, n) => {
    const o = n * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(buf.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, dir, ...images.map((i) => i.buf)]);
}
