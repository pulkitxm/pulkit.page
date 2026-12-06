import sharp from "sharp";

const channelTolerance = 24;
const changedShareLimit = 0.0002;

export async function differsVisibly(previous: Buffer, next: Buffer): Promise<boolean> {
  if (previous.equals(next)) {
    return false;
  }
  const [left, right] = await Promise.all(
    [previous, next].map((image) =>
      sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ),
  );
  if (
    !(left && right) ||
    left.info.width !== right.info.width ||
    left.info.height !== right.info.height
  ) {
    return true;
  }
  let changed = 0;
  for (let index = 0; index < left.data.length; index += 3) {
    for (let channel = 0; channel < 3; channel++) {
      const delta = Math.abs(
        (left.data[index + channel] ?? 0) - (right.data[index + channel] ?? 0),
      );
      if (delta > channelTolerance) {
        changed++;
        break;
      }
    }
  }
  return changed / (left.info.width * left.info.height) > changedShareLimit;
}

export function encodeScreenshot(png: Buffer): Promise<Buffer> {
  return sharp(png).webp({ quality: 90, effort: 6 }).toBuffer();
}
