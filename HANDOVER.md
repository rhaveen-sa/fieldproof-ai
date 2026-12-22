# HANDOVER: FieldProof AI

**Last updated:** 2026-12-10
**Status:** the hackathon is over (submitted 2026-11-29). The product page, the demo video and the pitch deck are live. No pull requests are open. Work now is polish.
**Repo:** https://github.com/rhaveen-sa/fieldproof-ai
**Product page:** https://rhaveen-sa.github.io/fieldproof-ai/ (video first, then one link per view) | **Demo video:** https://youtu.be/r9eoGaASL-I (cut v20, unlisted, uploaded 2026-12-22; the same cut is on the product page) | **Deck:** https://rhaveen-sa.github.io/fieldproof-ai/pitch.html
**People:** `@rhaveen-sa` (engineering, owner), `@simonlampertcreativellc` (design)

Rules for agents: [AGENTS.md](AGENTS.md). Verified numbers: [docs/FACTS.md](docs/FACTS.md).
Older history is in `git log`. This file shows only the current state.

## What the product is

FieldProof AI helps a solar or heat-pump consultant during a site visit.
1. **On site, offline:** a quick photo check, then a small trained AI on the device. It warns about costly problems (for example an old fuse box, EUR 2,500) and says which photo is still missing.
2. **After the visit, online:** one cloud AI review (Google Gemini today) drafts the Reonic checklist and finds where the owner said something different from the photos.
3. **Office and customer:** the planner sees proof per answer. The report can always be sent. The customer signs later by link.

## Merged on 2026-11-29 (morning)

| PR | What |
| :--- | :--- |
| #36 | 10 synthetic visits, prompts and Tavily rules |
| #37 | 44 px touch targets, real Reonic schema offline, `?api=` override |
| #38 | Correct pitch numbers, stage warm-up step |
| #39 | Judge panel rounds 1 and 2 |
| #40 | Live Gradium speech in and out, partner proof report |
| #41, #42 | Reonic visit cache (memory and disk, live results only) |
| #44 | Plain-language labels in the app, deck and script. "One online review" wording (now for the product only, see #51) |
| #45 | Real Reonic visit 1 story on slide 5. Plain names for mismatch and asbestos flags |
| #46 | Aikido AutoFix: pinned third-party action |
| #47 | All 7 Aikido findings fixed (SQL injection, workflow trigger and permissions, transcript path, checkout credentials, asserts) |
| #48 | Real Reonic visits 1 to 3 offline and on the public link (live Gemini results), Android Pixel 7 and desktop tests, native app detection |
| #50 | Mobile test count on 4 devices in all docs (see docs/FACTS.md) |
| #49 | Shared agent rules: AGENTS.md, docs/FACTS.md, CLAUDE.md, context guard CI |
| #51 | Two audiences: the pitch names Google Gemini and every partner. README and app say "online review" (CI enforced) |
| #52 | Claim workflow: `scripts/claims.py`, PR template with Agent and Scope lines, agent coordination CI, GEMINI.md |
| #53 | README with screenshots, flow diagram and badges |

Also merged that day: #61 (freeze removed), #63 (Cloud copy script, 81 + 75 rows in Cloud), #64 (backend writes new rows to Cloud).

## Merged after the hackathon

| PR | What |
| :--- | :--- |
| #57, #60, #62 | Field App is one form (questions and photos, then flagged points and send). Review screen with critical points first, 1 s send animation, "Checklist sent to the office". Design PRs (Simon's lane) |
| #67 | 11-slide web deck from Simon (`docs/pitch.html` and its identical copy `frontend/public/pitch.html`). Speaker notes inside |
| #74 | Office Desk declutter (Simon's request). One orange button (Send). Eval Lab on its own page `/analytics`. `/planner` opens a hand-filled **sample visit**. Real Reonic visits open with `?visit=reonic_1` (2, 3) |
| #65 | Photo slot: when the photo model is under 50% sure, the slot the worker picked wins |
| #79 | Homeowner page sends only the answers the homeowner gives, not the pre-filled drafts |
| #80 | Plain photo names on screen ("Site photo", "Signature"), never raw file names |
| #81 | Reonic visit 1 with a fibre cement roof photo, 6 of 64 items filled. Replaced in #97: that photo did not fit the house |
| #83 | Product page at the site root: two lines, the 2:26 demo video, three facts, one link per view. Field App moved to `/worker` |
| #84 | Public site ships the fibre cement photo. `backend/tests/test_demo_pack_images.py` fails if a saved visit names a photo the site does not ship |
| #85 | Office Desk opens with what the visit found (extra cost, conflicts, filled count). `docs/JUDGE_PANEL.md` added |
| #86 | Eval Lab shows measured numbers (2026-12-09, 135 cases): 4B first (89.6%), the 0.8B "runs right on the phone" (77.8%). Office Desk report leads with the risks and the total |
| #87 | README and product page link the YouTube video |
| #88 | Field App: "No site nearby? Try a sample photo" shows the EUR 2,500 fuse box warning at once. QR code to the public site on the product page, the stage view and the last pitch slide |
| #89 | Hand-off: "Send" in the Field App saves the visit in the browser (`lib/fieldAppHandoff.ts`). The Office Desk shows "New visit from the Field App" with photos, items filled and risks. Same device only (no server on the public site). Best seen in the stage view |
| #90 | GitHub Pages serves `/worker`, `/planner`, `/analytics`, `/checklist-preview`, `/stage` and `/verify/demo` with HTTP 200 (copies of `index.html`), not through the 404 fallback |
| #91 | `react-router-dom` 6.30 to 7.18.7 (router security fix, no app code change). 3 new browser tests. Browser tests 84/84 on 4 devices |
| #93 | Judge quick wins: the stage view uses plain words ("Field App and Office Desk, side by side" and one line on what to press). The office card shows the same open count as the Field App (for example 18 open points, with the breakdown). The two "Step 1 - Grid operator registration" sections show "(PV system)" and "(Heat pump)" (`lib/blockTitles.ts`, schema data unchanged). The sent card says "Your test visit". Browser tests 88/88 on 4 devices |
| #94 | "Send Report to Reonic HQ" now shows "What Reonic HQ receives": the visit, the same checklist and risk totals as the Office Desk, each risk with EUR, the answers with their proof, and what is still open (`features/shared/ReonicReceipt.tsx`). The raw JSON is behind "Show the data (JSON)", with Copy and Export. It says a live upload needs Reonic API access. Browser tests 92/92 on 4 devices |
| #95 | One family in every made-up view: the Reonic HQ report (`/checklist-preview`, `features/checklist/mockAnswers.ts`) is now the Weber family, Lindenstrasse 14, 86150 Augsburg, like the homeowner page and the Weber sample visit. Its answers match the sample visit (gas boiler, no competing offer, 35° pantile roof, 10-20 m to neighbours, § 14a Module 1). The consultant is Jonas Brenner. Visit 1 (real Reonic data) is unchanged. Browser tests 96/96 on 4 devices |
| #97 | Link preview for shared links (title, text and a 1200x630 card). **Visit 1 corrected:** the photos now fit the recorded conversation, the Gemini calls stream so no step drops, a price said at the visit replaces the typical price, and a filled answer needs a photo or a quote. New result: 23 of 64 items, 2 extra costs, EUR 4,215 (before: 6 of 64 and wrong risks). Plain front page for people with no background. Also: send while recording works, the homeowner page starts unsigned, `?api=` asks before it uses another server, Pages deploys only after CI passes. In the Office Desk the proof stays next to the clicked answer, a recorded visit shows only its own photos, and a manual edit says "Changed by hand". New demo video (cut v20): the corrected story, with the owner's pick of the two-installer roof shot. YouTube had cut v19 until #98 |
| #98 | README and this file link the new YouTube upload (cut v20), the same cut as on the product page. Text only |

**Judge panel, third run (2026-12-10, live site after #91):** Reonic HQ 7, Installer owner 8, First-time visitor 8 (Yes). Details and feedback in `docs/JUDGE_PANEL.md`.

**Open PRs:** none after #97 (2026-12-13). #55, #58 and #59 were closed as no longer applicable.

## Public site, live AI and hosting

**What a visitor gets on GitHub Pages:** the product page, then the Field App, Office Desk, homeowner check, Reonic HQ report and Eval Lab. All views run in the browser on saved results from real runs (`frontend/public/demo-pack/`). There is no backend, no sign-in and no key. Measured on 2026-12-09: front page 1.2 s on the first visit, each view after that under 0.15 s. Since #90 every main link answers HTTP 200.

**What needs the local setup:** the live cloud AI review (Gemini key in `.env`, about 2 min 17 s per visit), the trained offline model and live Gradium voice. See Quick start in the README.

**Cloud hosting:** not set up. Judges do not need it. If live AI should run for visitors later, Google Cloud Run is the best fit (the owner already uses it). Before anything goes public:
- Keep the Gemini key in Secret Manager, never in the image or the repo.
- Add a Gemini budget cap and a per-day request limit. Every visitor run costs money.
- Put a demo token or sign-in in front of the review endpoint.
- Add the Pages address to CORS. Today the backend only accepts `localhost` and `127.0.0.1`.
- Do not log transcripts or photos.

**Security check (2026-12-09, router fix 2026-12-10):** no API keys or key names in the built public site, in tracked files or in git history. No `.env` file is tracked. The backend CORS allows only local addresses. GitHub Pages serves HTTPS with HSTS. `npm audit` showed advisories in `react-router` 6 (open redirect through a crafted link, a slow pattern match). Fixed on 2026-12-10 by the upgrade to `react-router-dom` 7.18.7. The remaining `npm audit` items are build and test tools (`tar`, `cross-spawn`, `glob`), not shipped to the site.

## Open items

1. **Offline model wording.** Decided by the owner on 2026-12-09: every doc says the trained model runs right on the phone.
2. **Fuse box without a note.** Offline, the old fuse box is flagged only when the field note names the old fuses. "Try a sample photo" sends that note.
3. **Online review coverage.** One cloud AI review fills 23 of 64 items on visit 1. Visits 2 and 3 (`?visit=reonic_2`, `reonic_3`) still show older runs with typical prices and photos that were not matched. They need a photo set and a new run.
4. **Hand-off limits.** The Field App to Office Desk hand-off works on one device only. "Send Report to Reonic HQ" builds the report in Reonic's format. A direct upload into Reonic needs Reonic API access.
5. **Old video copies.** Cut v19 (right story, other roof shot) is still at https://youtu.be/3DTJL14hhFI (unlisted). The old cut (v17, old visit 1 story) is still at https://youtu.be/dPfNbo41Crw (unlisted) and in the GitHub release `demo-video-2026-12-09`. Do not share them. The owner decides if they go.
6. **Price or pilot offer.** Judges asked for one. Owner decision.
7. **`npm audit` dev tools.** `tar`, `cross-spawn` and `glob` advisories are in build and test tools only (`@capacitor/cli`, `vite-plugin-pwa`). `npm audit --omit=dev` shows 0.
8. **`uv sync` removes the photo model.** Always run `uv sync --extra vision`.
9. **Local backend key.** Restart the backend with the Gemini key from `.env` before a live demo.
10. **Eval Lab headline.** The product page card leads with the phone model (0.7% to 77.8%). The Eval Lab page and the video still lead with the 4B research model (0.7% to 89.6%). 4 judges flagged the mismatch. Owner decision.
11. **Judge feedback outside the product page.** "Re-Send to Reonic HQ (58 warnings)" wording, the "Checklist Review" page title, German screens. See `docs/JUDGE_PANEL.md`, fourth run.
12. **Returning visitors see the old page once.** The offline cache (PWA, `autoUpdate`) loads a new deploy in the background. The visitor sees it on the next visit.

## Next steps

- `@rhaveen-sa`: decide items 5, 6 and 10.
- Any agent: follow [AGENTS.md](AGENTS.md). Branch from `origin/main`. Keep both deck copies identical. Run the judge panel (`docs/JUDGE_PANEL.md`) after a big change to the product page or the video.

## Backend and partner lane (state on 2026-11-29, kept for history)

This lane is finished. No more development work is planned before the pitch.

**Running now (main checkout, restart is allowed):**
- Backend `uvicorn` on `127.0.0.1:8000`, started 10:32 on main `55fe6bd`. Log: `$TMPDIR/fp-backend.log`.
- Local model `llama-server` on `127.0.0.1:8080` with `fieldproof-qwen3.5-0.8b-iter2-q6_k.gguf`.
- Reonic visits 1 to 3 are cached in `backend/data/reonic_cache/visit-{1,2,3}-photos-6.json` (gitignored). All are `gemini_live`. They open in under 15 ms.

**Partner status (from `scripts/partner_proof.py`, report in `docs/PARTNER_PROOF.md`):**

| Partner | State |
| :--- | :--- |
| Distil Labs | Live offline. About 1.5 s per photo. Flags the old fuse box |
| Gradium | Live. Speech out (`/api/speech/tts`) and speech in both work (fixed in #40) |
| Google Gemini | Live but slow: 80 to 137 s per real visit. Stage 3/4 sometimes drops the connection and falls back for that stage. The cache hides this on stage |
| ClickHouse | Live. Local `chdb` plus a ClickHouse Cloud mirror (#63, #64). `cloud_sync: true` after the 13:00 restart |
| Tavily | Not live. `TAVILY_API_KEY` is empty, so saved citations are used |
| Aikido | Scanned and fixed (#46, #47). Screenshots in `docs/assets/` |

**If you must rerun something:**
- Partner proof: `uv run python scripts/partner_proof.py` (about 2 minutes, it calls Gemini).
- A fresh Gemini run for a visit: `curl -X POST "127.0.0.1:8000/api/visits/reonic/1?refresh=true"`. It takes about 2 minutes. Only live results are written to disk (#42).

**Known open items for the owner:**
1. Add the Tavily key to `.env`, then rerun the partner proof and update the deck line on slide 3.
2. Three old commits on `main` (before 2026-11-29 morning) still carry a `Co-authored-by: Claude` trailer. Removing them needs a history rewrite and a force push. That is the owner's decision.
3. The video script is `../VIDEO_SCRIPT_2MIN.md` (outside the repo). It names every partner and uses only facts from `docs/FACTS.md`.
