import sharp from "sharp";

const inputPath = "public/anna3.png";
const outputPath = "public/anna-favicon.png";

// Load image (handles webp, png, jpg automatically) and resize to a working square
const base = sharp(inputPath).rotate();
const meta = await base.metadata();
const size = Math.min(meta.width || 1024, meta.height || 1024);

const { data, info } = await base
  .extract({
    left: Math.floor(((meta.width || size) - size) / 2),
    top: Math.floor(((meta.height || size) - size) / 2),
    width: size,
    height: size,
  })
  .resize(512, 512)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const w = info.width;
const h = info.height;

// Find bounding box of gold pixels (where red is noticeably higher than blue)
let minX = w,
  minY = h,
  maxX = 0,
  maxY = 0;

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const idx = (y * w + x) * 4;
    const r = data[idx];
    const b = data[idx + 2];
    if (r - b > 35) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

const coinW = Math.max(1, maxX - minX);
const coinH = Math.max(1, maxY - minY);
const coinSize = Math.max(coinW, coinH);
const cx = minX + coinW / 2;
const cy = minY + coinH / 2;
const radius = coinSize / 2;

// Punch out a true alpha circle around the coin
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const idx = (y * w + x) * 4;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist > radius - 0.5) {
      data[idx + 3] = 0;
    } else if (dist > radius - 2.5) {
      const aa = Math.max(0, Math.min(255, Math.round(((radius - 0.5 - dist) / 2) * 255)));
      data[idx + 3] = aa;
    }
  }
}

const cropLeft = Math.max(0, Math.min(w - 1, Math.floor(cx - radius)));
const cropTop = Math.max(0, Math.min(h - 1, Math.floor(cy - radius)));
const cropWidth = Math.max(1, Math.min(w - cropLeft, Math.ceil(coinSize)));
const cropHeight = Math.max(1, Math.min(h - cropTop, Math.ceil(coinSize)));

await sharp(data, { raw: { width: w, height: h, channels: 4 } })
  .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
  .resize(128, 128)
  .png()
  .toFile(outputPath);

console.log("Saved true transparent circular PNG to", outputPath);