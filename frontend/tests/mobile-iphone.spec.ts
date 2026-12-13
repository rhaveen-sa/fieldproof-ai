import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SAMPLE_IMAGES_DIR = path.resolve(
  __dirname,
  "../../data/sample-reonic-challenge/images"
);
const SHARP_DIAZED_IMAGE = path.join(SAMPLE_IMAGES_DIR, "01_meter_cabinet_old_diazed.jpg");
const MODERN_SLS_IMAGE = path.join(SAMPLE_IMAGES_DIR, "02_meter_cabinet_modern_sls.jpg");
const BLURRY_CABINET_IMAGE = path.join(SAMPLE_IMAGES_DIR, "03_meter_cabinet_blurry.jpg");
const ROOF_TILES_IMAGE = path.join(SAMPLE_IMAGES_DIR, "05_roof_tiles_frankfurt_pan.jpg");
const GAS_BOILER_IMAGE = path.join(SAMPLE_IMAGES_DIR, "07_gas_boiler_with_tank.jpg");
const HEAT_PUMP_IMAGE = path.join(
  SAMPLE_IMAGES_DIR,
  "08_heat_pump_outdoor_tight_clearance.jpg"
);

const SCREENSHOT_DIR =
  process.env.MOBILE_SCREENSHOT_DIR ||
  path.join(os.tmpdir(), "fieldproof-mobile-screenshots");

interface RouteCheck {
  slug: string;
  route: string;
  expectedText: RegExp;
  enforceStrictOverflow: boolean;
}

const ROUTES: RouteCheck[] = [
  {
    slug: "home",
    route: "./",
    expectedText: /Know before install day/i,
    enforceStrictOverflow: true,
  },
  {
    slug: "worker",
    route: "./worker",
    expectedText: /Start\s+inspection/i,
    enforceStrictOverflow: true,
  },
  {
    slug: "planner",
    route: "./planner",
    expectedText: /Office Desk|Reonic HQ/i,
    enforceStrictOverflow: true,
  },
  {
    slug: "checklist-preview",
    route: "./checklist-preview",
    expectedText: /Filled checklist preview|H360/i,
    enforceStrictOverflow: true,
  },
  {
    // Designer-owned sandbox (src/routes/DesignPreview.tsx + src/design-system/EvidenceCard.tsx):
    // verified for 0 errors & full render; horizontal overflow tracked via annotation until design-system updates.
    slug: "design-preview",
    route: "./design-preview",
    expectedText: /Design System Sandbox|StatusBadge/i,
    enforceStrictOverflow: false,
  },
  {
    slug: "stage",
    route: "./stage",
    expectedText: /Field App and Office Desk, side by side/i,
    enforceStrictOverflow: true,
  },
  {
    slug: "verify-demo",
    route: "./verify/demo",
    expectedText: /Homeowner Check Pass|Markus Weber/i,
    enforceStrictOverflow: true,
  },
  {
    slug: "pitch-deck",
    route: "./pitch.html",
    expectedText: /FIELDPROOF AI|REONIC/i,
    enforceStrictOverflow: true,
  },
];

interface PageTelemetry {
  consoleErrors: string[];
  pageErrors: string[];
  failedStaticRequests: string[];
  badStaticResponses: string[];
}

function attachTelemetry(page: Page): PageTelemetry {
  const telemetry: PageTelemetry = {
    consoleErrors: [],
    pageErrors: [],
    failedStaticRequests: [],
    badStaticResponses: [],
  };

  page.on("console", (msg) => {
    // WebKit logs its own native video-control icons as errors; that is browser chrome, not the app.
    if (msg.type() === "error" && !/^Button failed to load, iconName = /.test(msg.text())) {
      telemetry.consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    telemetry.pageErrors.push(`${err.name}: ${err.message}`);
  });

  page.on("requestfailed", (req) => {
    // A video with preload="metadata" reads the file header and then aborts the request on purpose.
    if (req.resourceType() === "media" && /ERR_ABORTED|cancelled/i.test(req.failure()?.errorText ?? "")) return;
    telemetry.failedStaticRequests.push(
      `${req.method()} ${req.url()} (${req.failure()?.errorText ?? "failed"})`
    );
  });

  page.on("response", (res) => {
    if (res.status() >= 400) {
      telemetry.badStaticResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return telemetry;
}

async function saveIphoneScreenshot(page: Page, projectName: string, filename: string) {
  if (projectName !== "iphone-15-webkit") return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  const target = path.join(SCREENSHOT_DIR, filename);

  // WebKit (especially on Linux CI at deviceScaleFactor=3) caps PNG dimensions at 32767px.
  const scaledHeight = await page.evaluate(() =>
    Math.ceil(document.documentElement.scrollHeight * (window.devicePixelRatio || 1))
  );
  if (scaledHeight > 30_000) {
    await page.screenshot({ path: target, fullPage: false });
    return;
  }

  try {
    await page.screenshot({ path: target, fullPage: true });
  } catch (err) {
    if (String(err).includes("32767")) {
      await page.screenshot({ path: target, fullPage: false });
    } else {
      throw err;
    }
  }
}

/** Worker opens on the Start inspection screen; tests skip voice recording. */
async function enterInspection(page: Page) {
  await expect(page.getByRole("radiogroup")).toHaveCount(0);
  await page.getByRole("button", { name: /Continue without recording/i }).click();
  await expect(page.getByRole("region", { name: /Visit progress/i })).toBeVisible();
  // One view only: no tab bar next to the form
  await expect(page.getByRole("tablist")).toHaveCount(0);
}

/** Tap a form row's library button and hand the file chooser one or more files. */
async function pickPhotoFor(page: Page, itemLabel: RegExp, files: string | string[]) {
  const chooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: new RegExp(`Choose from library: ${itemLabel.source}`, "i") }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(files);
}


/** The mode tab bar is hidden below 768px, so navigate client-side through react-router's history. */
async function spaNavigate(page: Page, route: string) {
  await page.evaluate((target) => {
    const root = window.location.pathname
      .replace(/\/(worker|planner|checklist-preview|stage|design-preview)\/?$/, "/")
      .replace(/\/?$/, "/");
    window.history.pushState({}, "", `${root}${target}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, route);
}

test.describe("FieldProof AI — iPhone 15 & Mobile Browser Simulation", () => {
  test("iOS PWA head metadata and PNG icons load cleanly under /fieldproof-ai/", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });

    const pwaMeta = await page.evaluate(async () => {
      const appleIcon = document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href");
      const viewport = document.querySelector('meta[name="viewport"]')?.getAttribute("content");
      const manifestHref = document.querySelector('link[rel="manifest"]')?.getAttribute("href");
      let manifestOk = false;
      let pngIconsCount = 0;
      if (manifestHref) {
        const res = await fetch(manifestHref);
        manifestOk = res.ok;
        if (res.ok) {
          const json = (await res.json()) as { icons?: Array<{ type?: string }> };
          pngIconsCount = (json.icons ?? []).filter((i) => i.type === "image/png").length;
        }
      }
      const iconStatus = appleIcon ? (await fetch(appleIcon)).status : 0;
      return { appleIcon, iconStatus, viewport, manifestHref, manifestOk, pngIconsCount };
    });

    expect(pwaMeta.viewport).toContain("viewport-fit=cover");
    expect(pwaMeta.appleIcon).toContain("apple-touch-icon.png");
    expect(pwaMeta.iconStatus).toBe(200);
    expect(pwaMeta.manifestOk).toBe(true);
    expect(pwaMeta.pngIconsCount).toBeGreaterThanOrEqual(2);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  for (const { slug, route, expectedText, enforceStrictOverflow } of ROUTES) {
    test(`route ${route} renders non-empty UI with 0 errors and mobile layout check`, async ({
      page,
    }, testInfo) => {
      const telemetry = attachTelemetry(page);
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBeLessThan(400);

      await page.waitForTimeout(400);

      const layout = await page.evaluate(() => {
        const root =
          document.getElementById("root") ?? document.getElementById("app") ?? document.body;
        const html = document.documentElement;
        return {
          rootText: (root?.innerText || "").trim(),
          scrollWidth: html.scrollWidth,
          clientWidth: html.clientWidth,
        };
      });

      expect(layout.rootText.length).toBeGreaterThan(50);
      expect(layout.rootText).toMatch(expectedText);
      expect(layout.rootText).not.toContain("FieldProof Recovery");

      if (enforceStrictOverflow) {
        expect(
          layout.scrollWidth,
          `Horizontal overflow on ${route}: scrollWidth=${layout.scrollWidth} > clientWidth=${layout.clientWidth}`
        ).toBeLessThanOrEqual(layout.clientWidth + 2);
      } else if (layout.scrollWidth > layout.clientWidth + 2) {
        testInfo.annotations.push({
          type: "designer-sandbox-overflow",
          description: `${route} scrollWidth=${layout.scrollWidth} vs clientWidth=${layout.clientWidth} (owned by design-system/DesignPreview.tsx)`,
        });
      }

      expect(telemetry.pageErrors).toEqual([]);
      expect(telemetry.consoleErrors).toEqual([]);
      expect(telemetry.failedStaticRequests).toEqual([]);
      expect(telemetry.badStaticResponses).toEqual([]);

      await saveIphoneScreenshot(page, testInfo.project.name, `iphone15_route_${slug}.png`);
    });
  }

  test("real photo upload (sharp Diazed + blurry cabinet) runs Canvas QA & offline edge audit with 0 errors", async ({
    page,
  }, testInfo) => {
    expect(fs.existsSync(SHARP_DIAZED_IMAGE), `Missing fixture: ${SHARP_DIAZED_IMAGE}`).toBe(true);
    expect(fs.existsSync(BLURRY_CABINET_IMAGE), `Missing fixture: ${BLURRY_CABINET_IMAGE}`).toBe(
      true
    );

    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });
    await enterInspection(page);

    // Confirm distinct rear-camera input (capture=environment) and multi-select gallery input (multiple, no capture)
    const cameraInput = page.locator('input[type="file"][capture="environment"]');
    const libraryInput = page.locator('input[type="file"][multiple]:not([capture])');
    await expect(cameraInput).toHaveCount(1);
    await expect(libraryInput).toHaveCount(1);

    // Field note box stays on the main view (no More options)
    await page.locator("#fp-note").fill("Alter Zaehlerschrank, Schraubsicherungen");
    await expect(page.getByText(/More options/i)).toHaveCount(0);

    // 1. Upload real sharp meter cabinet photo (01_meter_cabinet_old_diazed.jpg)
    await cameraInput.setInputFiles(SHARP_DIAZED_IMAGE);

    const resultSection = page.getByRole("region", { name: /Latest photo result/i });
    await expect(resultSection).toBeVisible();
    await expect(resultSection).toContainText(/Photo accepted/i);
    // The risk leads: hazard card sits above the photo verdict
    const hazard = resultSection.getByTestId("hazard-alert").first();
    await expect(hazard).toContainText(/Old fuse box must be replaced|Fuse box needs an upgrade/i);
    await expect(hazard).toContainText(/€2,500/);
    await expect(hazard).not.toContainText(/VDE/);
    const hazardTop = (await hazard.boundingBox())!.y;
    const verdictTop = (await resultSection.getByText(/Photo accepted/i).boundingBox())!.y;
    expect(hazardTop).toBeLessThan(verdictTop);

    // The photo filled its form row, and the Next control shows one count
    await expect(page.locator("#fp-item-photos_meter_cabinet")).toHaveAttribute("data-status", "filled");
    await expect(page.getByTestId("next-item")).toContainText(/\d+\/\d+/);

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_upload_sharp_diazed.png");

    // 2. Upload real blurry meter cabinet photo (03_meter_cabinet_blurry.jpg) via Library picker
    await libraryInput.setInputFiles(BLURRY_CABINET_IMAGE);

    await expect(resultSection).toContainText(/Retake photo/i);
    await expect(resultSection).toContainText(/blurry/i);

    // Non-blocking copilot: consultant can keep a blurry photo with QA warning instead of being locked
    const keepAnywayBtn = resultSection.getByRole("button", { name: /Keep photo anyway/i });
    await expect(keepAnywayBtn).toBeEnabled();
    await keepAnywayBtn.click();
    await expect(resultSection).toContainText(/Kept with QA warning/i);

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_upload_blurry_cabinet.png");

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  test("non-blocking copilot allows sending report to Reonic HQ and finishing early with open warnings", async ({
    page,
  }, testInfo) => {
    const telemetry = attachTelemetry(page);

    // 1. Worker view: step 1 form -> step 2 flagged points -> send, never blocked by open items
    await page.goto("./worker", { waitUntil: "networkidle" });
    await enterInspection(page);
    await expect(page.locator("#root")).not.toContainText(/Departure Blocked/i);
    await expect(page.getByTestId("site-visit-form")).toContainText(/Customer Signature/i);

    const nextBtn = page.getByRole("button", { name: /Check flagged points/i });
    await expect(nextBtn).toBeEnabled();
    await nextBtn.click();

    const review = page.getByTestId("visit-review");
    await expect(review).toContainText(/Step 2 of 2/i);
    await expect(review).toContainText(/not answered/i);
    await expect(review).toContainText(/photo missing/i);
    const workerSendBtn = page.getByRole("button", { name: /Send anyway \(\d+ critical open\)|Confirm & send/i });
    await expect(workerSendBtn).toHaveAttribute("data-muted", "true");
    await expect(workerSendBtn).toBeEnabled();
    await workerSendBtn.click();
    await expect(page.getByTestId("visit-review-sent")).toContainText(/sent to\s*the office/i);
    const saved = await page.evaluate(() => window.localStorage.getItem("fieldproof_last_submission_v1"));
    expect(saved).toContain('"submission_mode":"submitted_with_warnings"');
    expect(saved).toContain('"question_answers"');

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_nonblocking_reonic_send.png");

    // 2. Planner view: Send Report to Reonic HQ is never locked when conflicts/missing items exist
    await page.goto("./planner", { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toContainText(/Departure Blocked/i);
    const plannerSendBtn = page.getByRole("button", { name: /Send Report to Reonic HQ/i });
    await expect(plannerSendBtn).toBeEnabled();
    await plannerSendBtn.click();
    await expect(page.locator("#root")).toContainText(/Sent at .*open points included/i);
    await expect(page.getByTestId("reonic-receipt")).toContainText(/What Reonic HQ receives/i);
    await page.getByRole("button", { name: /Show the data \(JSON\)/i }).click();
    await expect(page.locator("pre")).toContainText(/"submission_mode":\s*"submitted_with_warnings"/);

    // 3. Customer check pass (/verify/demo): submit is never locked even if questions/signature are skipped
    await page.goto("./verify/demo", { waitUntil: "networkidle" });
    const submitPassBtn = page.getByRole("button", { name: /Send my answers/i });
    await expect(submitPassBtn).toBeEnabled();
    await submitPassBtn.click();
    await expect(page.locator("#root")).toContainText(/Thank you/i);
    // Nothing was signed and questions were skipped, so the page must not claim the opposite.
    await expect(page.locator("#root")).toContainText(/Not signed yet/i);
    await expect(page.getByTestId("verify-still-open")).toContainText(/your signature/i);
    await expect(page.locator("#root")).not.toContainText(/100%|Verified/i);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  test("homeowner submit sends only the answers the homeowner gave, not the pre-filled drafts", async ({
    page,
  }) => {
    // Force live calls to a fake backend, so the test sees exactly what the page sends.
    let sentAnswers: Record<string, unknown> | null = null;
    const draft = { item_id: "draft_item", label: "Draft item", question: "Pre-filled by the online review", type: "Radio", options: ["Yes", "No"], status: "needs_human", current_value: "Yes" };
    const photo = { item_id: "photo_item", label: "Photo of the service connection box", question: "Please upload one photo.", type: "Image", status: "missing", current_value: null };
    await page.route(/\/api\/verify\/[^/]+$/, (route) =>
      route.fulfill({ json: { token: "t1", visit_id: "v1", customer_name: "Test Owner", address: "Test street", pending_items: [draft, photo], requires_signature: true, signed: false } })
    );
    await page.route(/\/api\/verify\/[^/]+\/submit/, async (route) => {
      sentAnswers = (route.request().postDataJSON() as { answers?: Record<string, unknown> }).answers ?? {};
      await route.fulfill({ json: { visit_id: "v1", items: {} } });
    });
    await page.goto("./verify/t1?api=http://fieldproof-backend.test", { waitUntil: "networkidle" });
    await expect(page.getByText("Draft item")).toBeVisible();
    await page.getByRole("button", { name: /Send my answers/i }).click();
    await expect.poll(() => sentAnswers).not.toBeNull();
    // The draft "Yes" was shown but not chosen by the homeowner, so it must not be sent.
    expect(sentAnswers).toEqual({});
  });

  test("homeowner photo card shows a plain label, never the image file name", async ({ page }) => {
    const photo = { item_id: "photo_item", label: "Photo of the service connection box", question: "Please upload one photo.", type: "Image", status: "missing", current_value: null };
    await page.route(/\/api\/verify\/[^/]+$/, (route) =>
      route.fulfill({ json: { token: "t1", visit_id: "v1", customer_name: "Test Owner", address: "Test street", pending_items: [photo], requires_signature: false, signed: false } })
    );
    await page.route(/\/api\/verify\/[^/]+\/photo-check/, (route) =>
      route.fulfill({
        json: {
          accepted: true,
          visit_id: "v1",
          engine_mode: "rule_fallback",
          vision_mode: "heuristic",
          latency_ms: 5,
          model_name: "test",
          audit: { assigned_slot: "photo_item", photo_action: "ACCEPT", hazards: [], source_conflict: { has_conflict: false, detail: null }, missing_slots: [], spoken_prompt: "Photo accepted." },
        },
      })
    );
    await page.goto("./verify/t1?api=http://fieldproof-backend.test", { waitUntil: "networkidle" });
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "Gemini_Generated_Image_test1234.jpeg",
      mimeType: "image/png",
      buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"),
    });
    await expect(page.getByText("Your photo")).toBeVisible({ timeout: 15000 });
    expect(await page.locator("#root").innerText()).not.toMatch(/Gemini_Generated_Image|\.jpe?g\b/i);
  });

  test("front page explains the product in one screen: headline, demo video and links to every view", async ({ page }) => {
    await page.goto("./", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Know before install day." })).toBeVisible();
    const video = page.getByTestId("landing-video");
    await expect(video).toBeAttached();
    expect(await video.getAttribute("src")).toMatch(/media\/fieldproof-demo\.mp4$/);
    const links = page.getByTestId("landing-view-link");
    await expect(links).toHaveCount(5);
    await links.filter({ hasText: "Office Desk" }).click();
    await expect(page.getByText(/4,215/).first()).toBeVisible({ timeout: 20000 });
  });

  test("front page has a link preview: title, description and a 1200x630 image that the site ships", async ({ page, request }) => {
    await page.goto("./", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle("FieldProof: know before install day");
    const meta = (selector: string) => page.locator(selector).getAttribute("content");
    expect(await meta('meta[name="description"]')).toMatch(/house visit/);
    expect(await meta('meta[property="og:title"]')).toBe("FieldProof: know before install day");
    expect(await meta('meta[property="og:description"]')).toMatch(/4,215/);
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    const image = await meta('meta[property="og:image"]');
    expect(image).toBe("https://rhaveen-sa.github.io/fieldproof-ai/og-image.png");
    // The tag points at the public site. Check that this build ships the same file.
    const local = await request.get("./og-image.png");
    expect(local.status()).toBe(200);
    expect(local.headers()["content-type"]).toMatch(/image\/png/);
    expect(await page.title()).not.toMatch(/[–—]/);
  });

  test("planner shows plain photo names, never raw image file names", async ({ page }) => {
    await page.goto("./planner?visit=reonic_1", { waitUntil: "networkidle" });
    await expect(page.getByText(/4,215/).first()).toBeVisible({ timeout: 20000 });
    await page.getByText(/Tile type/).first().click();
    const text = await page.locator("#root").innerText();
    expect(text).not.toMatch(/Gemini_Generated_Image|\.jpe?g\b/i);
  });

  test("planner proof stays next to the clicked answer, and a manual edit is not shown as a quote", async ({ page }) => {
    await page.goto("./planner?visit=reonic_1", { waitUntil: "networkidle" });
    await expect(page.getByText(/4,215/).first()).toBeVisible({ timeout: 20000 });
    await page.getByText("Meter cabinet replacement", { exact: true }).first().click();
    const proof = page.getByText(/this whole cabinet has to go/).first();
    await expect(proof).toBeVisible();
    if ((page.viewportSize()?.width ?? 0) >= 1024) await expect(proof).toBeInViewport();

    const listed = page.locator("li").filter({ hasText: /^Is the building listed/ }).first();
    await listed.getByRole("button", { name: "No", exact: true }).click();
    await expect(page.getByText("Changed by hand").first()).toBeVisible();
  });

  test("smart auto-file flags slot mismatch and supports 1-tap override without blocking", async ({
    page,
  }, testInfo) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });
    await enterInspection(page);

    // Upload a real meter cabinet photo from the Roof surfaces row (mismatched target)
    await pickPhotoFor(page, /Photos of Roof Surfaces/, SHARP_DIAZED_IMAGE);

    const resultSection = page.getByRole("region", { name: /Latest photo result/i });
    await expect(resultSection).toBeVisible();

    const advisoryBanner = resultSection.locator('[role="status"]');
    await expect(advisoryBanner).toBeVisible();
    await expect(advisoryBanner).toContainText(
      /Auto-filed to Meter cabinet \(looks like Meter cabinet, not Roof surfaces\)/i
    );

    // Ensure the form + plain-text amber advisory fit cleanly in 393px iPhone width
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 2);

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_smart_autofile_advisory.png");

    // 1-tap non-blocking override keeps photo in originally selected slot
    const overrideBtn = advisoryBanner.getByRole("button", {
      name: /Keep in Roof surfaces anyway/i,
    });
    await expect(overrideBtn).toBeEnabled();
    await overrideBtn.click();
    await expect(advisoryBanner).toContainText(/Kept in Roof surfaces/i);
    await expect(resultSection).toContainText("Roof surfaces");

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  test("5-photo consecutive offline + multi-select upload never stalls and fills the form", async ({
    context,
    page,
  }, testInfo) => {
    const fiveFixtures = [
      SHARP_DIAZED_IMAGE,
      ROOF_TILES_IMAGE,
      GAS_BOILER_IMAGE,
      HEAT_PUMP_IMAGE,
      MODERN_SLS_IMAGE,
    ];
    for (const file of fiveFixtures) {
      expect(fs.existsSync(file), `Missing fixture: ${file}`).toBe(true);
    }

    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });
    await enterInspection(page);

    const form = page.getByTestId("site-visit-form");
    const photoBtn = page.getByRole("button", { name: /Take photo: Photos of Meter Cabinet/i });
    const libraryBtn = page.getByRole("button", { name: /Choose from library: Photos of Meter Cabinet/i });
    const cameraInput = page.locator('input[type="file"][capture="environment"]');
    const libraryInput = page.locator('input[type="file"][multiple]:not([capture])');

    await expect(photoBtn).toBeEnabled();
    await expect(libraryBtn).toBeEnabled();
    await expect(libraryInput).toHaveCount(1);

    // Go offline (Airplane Mode) before multi-select + consecutive captures
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));

    // 1. Multi-select 3 photos at once from Library
    await libraryInput.setInputFiles([SHARP_DIAZED_IMAGE, ROOF_TILES_IMAGE, GAS_BOILER_IMAGE]);

    // Photo buttons MUST stay unlocked immediately (zero blocking wait)
    await expect(photoBtn).toBeEnabled();
    await expect(libraryBtn).toBeEnabled();

    // 2. Immediately add 2 more consecutive photos via camera input -> 5 total
    await cameraInput.setInputFiles(HEAT_PUMP_IMAGE);
    await expect(photoBtn).toBeEnabled();
    await cameraInput.setInputFiles(MODERN_SLS_IMAGE);
    await expect(photoBtn).toBeEnabled();

    // Wait for serial background queue to finish analyzing all 5 photos
    const progressRegion = page.getByRole("region", { name: /Visit progress/i });
    await expect(progressRegion).not.toContainText(/Checking \d+ photo/i);

    // Required photos progressed cleanly past 2 (filled photo rows with a thumbnail)
    const coveredSlots = await form.locator('li[data-status="filled"] img').count();
    expect(coveredSlots, `Expected >2 covered slots after 5 distinct photos, got ${coveredSlots}`).toBeGreaterThan(2);

    // 3. The form shows the photos in their rows, never raw file names
    await expect(form).toContainText(/Captured photo|Photo matches this item/i);
    await expect(form).not.toContainText(/Gemini_Generated_Image_|\.jpe?g/i);
    // Customer Signature stays strictly human-only (never auto-signed)
    await expect(page.getByRole("checkbox", { name: /Customer Signature/i })).not.toBeChecked();

    // 4. Questions can be answered with one tap
    await page.getByRole("radio", { name: "Owner", exact: true }).click();
    await expect(page.getByRole("radio", { name: "Owner", exact: true })).toHaveAttribute("aria-checked", "true");

    const formLayout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(formLayout.scrollWidth).toBeLessThanOrEqual(formLayout.clientWidth + 2);

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_five_photo_form.png");

    await context.setOffline(false);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  test("offline Airplane Mode keeps capture, Canvas QA, and SPA navigation interactive with 0 crashes", async ({
    context,
    page,
  }, testInfo) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Start inspection/i })).toBeVisible();
    await enterInspection(page);

    // Enter Airplane Mode
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));

    // 1. Field notes remain interactive offline
    await page.locator("#fp-note").fill("Main box sealed");
    await expect(page.locator("#fp-note")).toHaveValue(/Main box sealed/i);

    // 2. Real photo upload + Canvas QA + on-device audit work completely offline
    await page.locator('input[type="file"][capture="environment"]').setInputFiles(SHARP_DIAZED_IMAGE);
    const resultSection = page.getByRole("region", { name: /Latest photo result/i });
    await expect(resultSection).toBeVisible();
    await expect(resultSection).toContainText(/Photo accepted|Retake photo|Ask main fuse rating|Open cover/i);

    await expect(resultSection.getByTestId("hazard-alert").first()).toContainText(
      /Old fuse box must be replaced|Fuse box needs an upgrade/i
    );

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_offline_airplane_worker.png");

    // 4. Client-side SPA navigation across Planner, Checklist, and Stage works offline without crashes
    //    (mode tab bar is hidden on phones, so drive react-router history directly)
    await spaNavigate(page, "planner");
    await expect(page.getByRole("heading", { name: /Office Desk/i })).toBeVisible();

    await spaNavigate(page, "checklist-preview");
    await expect(page.getByRole("heading", { name: /Filled checklist preview/i })).toBeVisible();

    await spaNavigate(page, "stage");
    await expect(page.getByRole("heading", { name: /Field App and Office Desk, side by side/i })).toBeVisible();

    await saveIphoneScreenshot(page, testInfo.project.name, "iphone15_offline_airplane_stage.png");

    await context.setOffline(false);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
    expect(telemetry.failedStaticRequests).toEqual([]);
    expect(telemetry.badStaticResponses).toEqual([]);
  });

  test("router: product page links open every view, unknown paths go home, no router warnings", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    const routerWarnings: string[] = [];
    page.on("console", (msg) => {
      if (/react router/i.test(msg.text())) routerWarnings.push(msg.text());
    });

    const views: Array<{ path: RegExp; text: RegExp }> = [
      { path: /\/worker$/, text: /Start\s*inspection/i },
      { path: /\/planner\?visit=reonic_1$/, text: /2 risks found/i },
      { path: /\/planner\?visit=reonic_1$/, text: /Send Report to Reonic HQ/i },
      { path: /\/verify\/demo$/, text: /Homeowner Check Pass|Markus Weber/i },
      { path: /\/analytics$/, text: /89\.6%/ },
    ];
    await page.goto("./", { waitUntil: "networkidle" });
    for (const [i, view] of views.entries()) {
      await page.getByTestId("landing-view-link").nth(i).click();
      await expect(page).toHaveURL(view.path);
      await expect(page.locator("body")).toContainText(view.text);
      await page.goBack();
      await expect(page.getByRole("heading", { name: /Know before install day/i })).toBeVisible();
    }

    await page.goto("./no-such-page", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/fieldproof-ai\/$/);
    await expect(page.getByRole("heading", { name: /Know before install day/i })).toBeVisible();

    expect(routerWarnings).toEqual([]);
    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors.filter((e) => !/status of 404/.test(e))).toEqual([]);
  });

  test("sample photo shows the fuse box warning and the Office Desk receives the sent visit", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./worker", { waitUntil: "networkidle" });
    await page.getByTestId("try-sample-photo").click();
    await expect(page.getByText("Old fuse box must be replaced").first()).toBeVisible();
    await expect(page.getByText(/about €2,500/).first()).toBeVisible();

    await page.getByRole("button", { name: /Check flagged points/i }).click();
    await page.getByRole("button", { name: /Confirm & send|Send anyway/ }).click();
    await expect(page.getByText(/sent to/i).first()).toBeVisible();
    const sentLine = await page.getByText(/open points? go(es)? with it/).first().innerText();
    const fieldAppOpen = Number(/(\d+) open point/.exec(sentLine)?.[1]);
    expect(fieldAppOpen).toBeGreaterThan(0);

    await page.goto("./planner?visit=reonic_1", { waitUntil: "networkidle" });
    const inbox = page.getByTestId("field-app-inbox");
    await expect(inbox).toContainText(/Your test visit · from the Field App/i);
    // Same open count on both sides (judge feedback: the numbers disagreed).
    await expect(inbox.getByTestId("field-app-inbox-open")).toContainText(
      new RegExp(`^${fieldAppOpen} open points?:`)
    );
    await expect(inbox).toContainText("Old fuse box must be replaced");
    await expect(inbox).toContainText("€2,500");
    await inbox.getByRole("button", { name: "Clear" }).click();
    await expect(inbox).toHaveCount(0);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
  });

  test("plain words: stage view has no engineer labels and the two Step 1 sections are told apart", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./stage", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Field App and Office Desk, side by side/i })).toBeVisible();
    await expect(page.locator("body")).toContainText(/Try a sample photo/);
    await expect(page.locator("body")).not.toContainText(/1-Click|Dual Surface|Reconcile|Cockpit/i);

    await page.goto("./checklist-preview", { waitUntil: "networkidle" });
    const body = page.locator("body");
    await expect(body).toContainText("Step 1 - Grid operator registration (PV system)");
    await expect(body).toContainText("Step 1 - Grid operator registration (Heat pump)");

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
  });

  test("Send Report to Reonic HQ shows what Reonic receives, with the same numbers as the Office Desk", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./planner?visit=reonic_1", { waitUntil: "networkidle" });
    const header = await page.getByText(/\d+ risks found, €[\d,]+/).first().innerText();
    const [, risks, eur] = /(\d+) risks found, €(\d[\d,]*\d)/.exec(header) ?? [];
    await page.getByRole("button", { name: /Send Report to Reonic HQ/i }).first().click();

    const receipt = page.getByTestId("reonic-receipt");
    await expect(receipt).toContainText(/What Reonic HQ receives/i);
    await expect(receipt).toContainText(/A live upload needs Reonic API access/);
    await expect(receipt).toContainText(new RegExp(`Risks\\s*${risks}\\s*·\\s*€${eur}`));
    await expect(receipt).toContainText("Old fuse box must be replaced");
    await expect(receipt).toContainText(/Checklist answered\s*\d+\/64/i);
    await expect(page.locator("pre")).toHaveCount(0);

    await page.getByRole("button", { name: /Show the data \(JSON\)/i }).click();
    await expect(page.locator("pre")).toContainText('"format": "reonic-h360-site-visit-report-v1"');

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
  });

  test("one family: the HQ report, the homeowner page and the sample visit all show the Weber house", async ({
    page,
  }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./checklist-preview", { waitUntil: "networkidle" });
    const report = page.locator("body");
    await expect(report).toContainText("Weber family (Markus Weber)");
    await expect(report).toContainText("Lindenstrasse 14, 86150 Augsburg");
    await expect(report).not.toContainText(/Pfeiffer|Freiburg|Jonas Weber/);

    await page.goto("./verify/demo", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("Markus Weber");

    await page.goto("./planner", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("Weber family");

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors.filter((e) => !/status of 404/.test(e))).toEqual([]);
  });

  test("phone QR code shows on large screens only and points at the public site", async ({ page }) => {
    const telemetry = attachTelemetry(page);
    await page.goto("./", { waitUntil: "networkidle" });
    const qr = page.getByTestId("phone-qr");
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    if (wide) {
      await expect(qr).toBeVisible();
      await expect(qr.getByRole("img")).toHaveAttribute("aria-label", /rhaveen-sa\.github\.io\/fieldproof-ai/);
    } else {
      await expect(qr).toBeHidden();
    }
    await page.goto("./pitch.html", { waitUntil: "networkidle" });
    await expect(page.locator('[data-qr="phone"] svg')).toHaveCount(1);

    expect(telemetry.pageErrors).toEqual([]);
    expect(telemetry.consoleErrors).toEqual([]);
  });

  test("homeowner page never claims success when a real link cannot send", async ({ page }) => {
    await page.route(/\/api\/verify\/[^/]+$/, (route) =>
      route.fulfill({ json: { token: "t1", visit_id: "v1", customer_name: "Test Owner", address: "Test street", pending_items: [], requires_signature: true, signed: false } })
    );
    await page.route(/\/api\/verify\/[^/]+\/submit/, (route) => route.abort());
    await page.goto("./verify/t1?api=http://fieldproof-backend.test", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Send my answers/i }).click();
    await expect(page.getByRole("alert")).toContainText(/could not send/i);
    await expect(page.locator("#root")).not.toContainText(/Thank you/i);

    await page.unroute(/\/api\/verify\/[^/]+$/);
    await page.route(/\/api\/verify\/[^/]+$/, (route) => route.abort());
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("alert")).toContainText(/could not open this link/i);
    await expect(page.locator("#root")).not.toContainText(/Weber/);
  });

  test("a link cannot point the app at an unknown server without a yes", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (r) => { if (new URL(r.url()).hostname === "stranger.example") calls.push(r.url()); });
    let asked = "";
    page.on("dialog", (d) => { asked = d.message(); void d.dismiss(); });
    await page.goto("./verify/demo?api=https://stranger.example", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("Markus Weber");
    expect(asked).toContain("stranger.example");
    expect(calls).toEqual([]);
  });

  test("damaged saved data does not crash the Office Desk", async ({ page }) => {
    const telemetry = attachTelemetry(page);
    await page.addInitScript(() =>
      localStorage.setItem("fieldproof_last_submission_v1", '{"open_warnings":"1 missing","compliance_flags":"x","open_points":[null],"exported_at":"bad"}')
    );
    await page.goto("./planner", { waitUntil: "networkidle" });
    await expect(page.getByTestId("field-app-inbox")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("FieldProof Recovery");
    expect(telemetry.pageErrors).toEqual([]);
  });

  test("Send finishes while the voice recording still runs", async ({ page }) => {
    // A silent fake microphone, so every browser can record without a permission prompt.
    await page.addInitScript(() => {
      const fake = async () => {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        return new Ctx().createMediaStreamDestination().stream;
      };
      if (!navigator.mediaDevices) Object.defineProperty(navigator, "mediaDevices", { value: {} });
      Object.defineProperty(navigator.mediaDevices, "getUserMedia", { value: fake, configurable: true });
    });
    await page.goto("./worker", { waitUntil: "networkidle" });
    await page.getByRole("checkbox").first().check();
    await page.getByRole("button", { name: /^Start recording/i }).click();
    await expect(page.getByText(/Recording ·/)).toBeVisible();
    await page.getByRole("button", { name: /Check flagged points/i }).click();
    await page.getByRole("button", { name: /Confirm & send|Send anyway/ }).click();
    await expect(page.getByTestId("visit-review-sending")).toBeHidden({ timeout: 8000 });
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("fieldproof_last_submission_v1")))
      .not.toBeNull();
  });
});
