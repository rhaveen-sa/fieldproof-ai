// Makes public/og-image.png, the link preview image (1200x630) for the product page.
// It renders scripts/og-card.html. Run it from the frontend folder after you change the card:
//   node scripts/make-og-image.mjs
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const card = new URL("./og-card.html", import.meta.url).href;
const out = fileURLToPath(new URL("../public/og-image.png", import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(card, { waitUntil: "load" });
await page.screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out}`);
