// Makes the web versions of the brand files in brand/ (logo, favicons and the
// link-preview image). Run `npm run brand` after changing a file in brand/.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BRAND = 'brand';
const PUBLIC = 'public';

await mkdir(`${PUBLIC}/brand`, { recursive: true });

// Header logo: icon + wordmark, trimmed, on a transparent background.
// 150px tall, so it stays sharp on high-density screens at ~44px.
const combo = await cutOut(`${BRAND}/Combo.png`, 8);
await sharp(combo.data, { raw: combo.raw })
  .extract(combo.box)
  .resize({ height: 150 })
  .png({ palette: true, compressionLevel: 9 })
  .toFile(`${PUBLIC}/brand/logo.png`);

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
 * Loads a logo drawn on white and makes the white transparent. Pixels next to
 * the background are "un-blended" from white, so anti-aliased edges stay smooth
 * on any light background. Returns the pixels and the box around what's visible.
 */
async function cutOut(file, padding) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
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
