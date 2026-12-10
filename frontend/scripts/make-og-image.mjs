// Makes public/og-image.png, the link preview image (1200x630) for the product page.
// It is a screenshot of the real product page hero, without the video controls and the buttons.
// Run it again when the hero changes:
//   npx vite build --base=/fieldproof-ai/ && npx vite preview --base=/fieldproof-ai/ --port 4174
//   node scripts/make-og-image.mjs http://127.0.0.1:4174/fieldproof-ai/
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const url = process.argv[2] || "http://127.0.0.1:4174/fieldproof-ai/";
const out = fileURLToPath(new URL("../public/og-image.png", import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => {
  const video = document.querySelector('[data-testid="landing-video"]');
  video?.removeAttribute("controls");
  if (video?.nextElementSibling) video.nextElementSibling.style.visibility = "hidden";
  const buttons = document.querySelector('[data-testid="landing-hero"] [data-testid="landing-actions"]');
  if (buttons) buttons.style.display = "none";
});
await page.waitForTimeout(300);
await page.screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out}`);
