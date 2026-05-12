import sharp from 'sharp';
import { readdir } from 'fs/promises';
import path from 'path';

const dir = './public/assets/iphone-sequence';

// Watermark region in 1920×1080 frames.
// "Veo" sits in bottom-right — refined to ~1770–1920 x 1040–1080
const WM_LEFT   = 1750;
const WM_TOP    = 1040;
const WM_WIDTH  = 170;
const WM_HEIGHT = 40;

async function getSampleColor(inputPath) {
  // Sample pixels just ABOVE the watermark to get the actual background color there
  const { data } = await sharp(inputPath)
    .extract({ left: WM_LEFT, top: WM_TOP - 12, width: WM_WIDTH, height: 8 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Average RGB of the sample region
  let r = 0, g = 0, b = 0, count = data.length / 3;
  for (let i = 0; i < data.length; i += 3) {
    r += data[i]; g += data[i+1]; b += data[i+2];
  }
  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count),
  };
}

async function removeWatermark(filePath) {
  const { r, g, b } = await getSampleColor(filePath);
  const overlay = await sharp({
    create: { width: WM_WIDTH, height: WM_HEIGHT, channels: 3, background: { r, g, b } }
  }).jpeg().toBuffer();

  await sharp(filePath)
    .composite([{ input: overlay, left: WM_LEFT, top: WM_TOP, blend: 'over' }])
    .jpeg({ quality: 92 })
    .toFile(`${filePath}.tmp`);

  // Replace original
  const { rename } = await import('fs/promises');
  await rename(`${filePath}.tmp`, filePath);
}

async function main() {
  const files = (await readdir(dir))
    .filter(f => f.endsWith('.jpg'))
    .sort();

  console.log(`Processing ${files.length} frames...`);
  let done = 0;

  // Process in batches of 10 for speed
  const batchSize = 10;
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    await Promise.all(batch.map(f => removeWatermark(path.join(dir, f))));
    done += batch.length;
    process.stdout.write(`\r  ${done}/${files.length} frames done`);
  }
  console.log('\n✅ All frames cleaned. Watermark permanently removed!');
}

main().catch(console.error);
