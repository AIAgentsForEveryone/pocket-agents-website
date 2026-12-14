// Generates the favicon set, app icons and the Open Graph image into public/.
// Run once with `npm run generate:images` and commit the output, so Cloudflare builds
// don't depend on fonts installed on the build machine.
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";

const OUT = new URL("../public/", import.meta.url);
await mkdir(OUT, { recursive: true });

const TEAL = "#0F766E";
const ROBOT =
  "M11,2h2v2.06C16.39,4.55 19,7.47 19,11v6a3,3 0,0 1,-3 3H8a3,3 0,0 1,-3 -3v-6c0,-3.53 2.61,-6.45 6,-6.94V2zM9,10.5a1.5,1.5 0,1 0,0 3a1.5,1.5 0,1 0,0 -3zM15,10.5a1.5,1.5 0,1 0,0 3a1.5,1.5 0,1 0,0 -3zM9,16v1.5h6V16H9z";

// Rounded icon for browsers; full-bleed square for Apple/Android, which apply their own mask.
const icon = (rounded) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <rect width="24" height="24" ${rounded ? 'rx="5"' : ""} fill="${TEAL}"/>
  <g transform="translate(3.6 3.6) scale(0.7)"><path fill="#fff" d="${ROBOT}"/></g>
</svg>`;

await writeFile(new URL("favicon.svg", OUT), icon(true));

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 24) }).resize(size, size).png().toBuffer();

for (const [name, size, rounded] of [
  ["apple-touch-icon.png", 180, false],
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
]) {
  await writeFile(new URL(name, OUT), await png(icon(rounded), size));
}

// favicon.ico: a single 32x32 PNG wrapped in an ICO container (supported by all browsers).
const ico32 = await png(icon(true), 32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(ico32.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
await writeFile(new URL("favicon.ico", OUT), Buffer.concat([header, ico32]));

// Open Graph image, 1200x630.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F766E"/><stop offset="1" stop-color="#134E4A"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1060" cy="90" r="260" fill="#5EEAD4" opacity="0.08"/>
  <circle cx="1120" cy="600" r="200" fill="#5EEAD4" opacity="0.06"/>
  <g transform="translate(80 80)">
    <rect width="96" height="96" rx="22" fill="#FFFFFF"/>
    <g transform="translate(14.4 14.4) scale(2.8)"><path fill="${TEAL}" d="${ROBOT}"/></g>
  </g>
  <text x="200" y="146" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="44" font-weight="700" fill="#FFFFFF">Pocket Agents</text>
  <text x="80" y="300" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="68" font-weight="700" fill="#FFFFFF">Helpful AI agents that</text>
  <text x="80" y="384" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="68" font-weight="700" fill="#FFFFFF">run on your phone.</text>
  <text x="80" y="470" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="32" fill="#CCFBF1">Meal plans, morning briefings, LinkedIn posts and more.</text>
  <text x="80" y="520" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="32" fill="#CCFBF1">Your AI key stays on your phone.</text>
  <text x="80" y="585" font-family="DM Sans, Fira Sans, DejaVu Sans, sans-serif" font-size="26" fill="#99F6E4">getpocketagents.com · Free on Android</text>
</svg>`;
await writeFile(new URL("og-image.png", OUT), await sharp(Buffer.from(og)).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer());

console.log("Images written to public/");
