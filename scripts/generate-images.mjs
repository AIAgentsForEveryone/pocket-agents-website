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

// Open Graph image, 1200x630: the app's own colours and its real Home screen.
const F = "Roboto, DM Sans, Fira Sans, DejaVu Sans, sans-serif";
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FAF8FF"/>
  <rect x="790" y="40" width="370" height="550" rx="48" fill="#DAE2FF"/>
  <g transform="translate(72 72)">
    <rect width="72" height="72" rx="18" fill="${TEAL}"/>
    <g transform="translate(10.8 10.8) scale(2.1)"><path fill="#fff" d="${ROBOT}"/></g>
  </g>
  <text x="164" y="122" font-family="${F}" font-size="38" font-weight="700" fill="#1A1B21">Pocket Agents</text>
  <text x="72" y="262" font-family="${F}" font-size="62" font-weight="700" fill="#1A1B21">Everyday helpers that</text>
  <text x="72" y="338" font-family="${F}" font-size="62" font-weight="700" fill="#1A1B21">live on your phone.</text>
  <text x="72" y="420" font-family="${F}" font-size="30" fill="#45464F">38 free agents for reminders, money, documents,</text>
  <text x="72" y="462" font-family="${F}" font-size="30" fill="#45464F">family and travel. Most work without an AI key.</text>
  <rect x="72" y="514" width="360" height="56" rx="28" fill="#495D92"/>
  <text x="252" y="551" text-anchor="middle" font-family="${F}" font-size="24" font-weight="600" fill="#FFFFFF">getpocketagents.com</text>
</svg>`;
const shot = await sharp(new URL("../public/screens/home.webp", import.meta.url).pathname).resize(300, 533).toBuffer();
const mask = Buffer.from(`<svg width="300" height="533"><rect width="300" height="533" rx="26" fill="#fff"/></svg>`);
const rounded = await sharp(shot).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
const frame = Buffer.from(`<svg width="320" height="553"><rect width="320" height="553" rx="36" fill="#1B1C22"/></svg>`);
await writeFile(
  new URL("og-image.png", OUT),
  await sharp(Buffer.from(og))
    .composite([
      { input: frame, left: 815, top: 38 },
      { input: rounded, left: 825, top: 48 },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toBuffer(),
);

console.log("Images written to public/");
