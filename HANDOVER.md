# HANDOVER: FieldProof AI

**Last updated:** 2026-12-09
**Status:** the hackathon is over (submitted 2026-11-29). The product page and the demo video are live. Work now is polish and honesty fixes.
**Repo:** https://github.com/rhaveen-sa/fieldproof-ai
**Product page:** https://rhaveen-sa.github.io/fieldproof-ai/ (video first, then one link per view) | **Demo video:** release `demo-video-2026-12-09` | **Deck:** https://rhaveen-sa.github.io/fieldproof-ai/pitch.html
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

## Open PRs

| PR | Owner | Status |
| :--- | :--- | :--- |
| #35 | design review | Architecture doc and design suggestions. Waits for Simon |
| #62 | claude-code | Worker is one form: questions and photos (step 1), flagged points and send (step 2). No mode tabs, no "No signal" note. Waits for Simon (design file) |
| #43 | old bot branch | Closed. Replaced by #48 |
| #60 | claude-code | Review issues: critical (risks, conflicts, missing) vs "can follow later" (quality, signature). Each issue links to the screen where it is fixed. "Back to review" in the bottom dock. Design PR: waits for Simon |
| #57 | claude-code | Worker review screen after the last photo, 1 s send animation, "Checklist sent to Reonic" state. New Swiss favicon (orange block, ink F). Design PR: waits for Simon |
| #67 | claude-code | New 11-slide web deck from Simon replaces `docs/pitch.html` (and its copy) and the old `.pptx`. Speaker notes inside. Overlaps #58 (QR code on the old deck) |
| #74 | claude-code | Planner declutter (Simon's request). Light grey hairlines instead of black boxes. One orange button (Send). Visit summary with 5 numbers. Report and Send sit in the right column (under the summary on phones). No "Preview Reonic JSON" button: the JSON shows after Send. Site photos sit in row 1, Status (3 + 2 large numbers) above the conflicts. Section index with progress, "Open only" filter, conflict cards as Said/Shows columns, Proof panel, Risks list with rule and source folded away. Runbook labels updated. 12-column grid (Müller-Brockmann): every row hangs on the same 3 zones. No visit buttons: pick the visit with `?visit=`. No Offline badge. **ClickHouse Eval Lab** moved to its own page `/analytics` (button top right). `/planner` now opens a **sample visit** by default: the real Reonic checklist filled by hand (`scripts/build_sample_visit.py`, output `frontend/public/demo-pack/sample-visit.json`) with 10 bundled site photos and a photo gallery. Sample data only, not online review output. Reonic visits still open with `?visit=reonic_1`. Re-add `JudgeQrButton` if #58 merges first. Design PR: waits for Simon |
| #65 | claude-code | Merged. Photo slot: when the photo model is under 50% sure, the slot the worker picked wins |
| #79 | claude-code | Merged. Homeowner check bug fix: the page pre-filled the online review's draft answers and sent them all as "confirmed by homeowner". One photo marked 16 items as homeowner-confirmed. Now only answers the homeowner gives are sent. New browser test (4 devices) |
| #80 | claude-code | Merged. Plain photo names on screen: the planner, checklist and Eval Lab show "Site photo", not raw image file names. Eval Lab shows "Signature" for signature data |
| #81 | claude-code | Merged. Reonic visit 1 photo fix: the tile conflict photo showed a tiled roof behind a tree, not fibre cement. Visit 1 now names its own photo set (`REONIC_VISIT_PHOTOS` in `visit_store.py`) with a real corrugated fibre cement roof photo. Live online review rerun on 2026-12-05 (about 2 min 17 s): 6 risks worth EUR 8,550 (new: no internet for the control box, 450), 6 of 64 items filled. Saved result in `backend/data/reonic_cache/` (git-ignored, on the demo Mac only) and in `frontend/public/demo-pack/reonic-1.json`. Every doc, both deck copies and FACTS.md updated. Backend tests 74/74. Homeowner page: the photo card shows "Your photo", not the image file name (new browser test, 4 devices) |
| #83 | claude-code | Merged. Product page at the site root: what FieldProof is in two lines, the demo video (2:26, `frontend/public/media/`), three facts from visit 1 and one link per view. The Field App moved from `/` to `/worker` (PWA start URL too). The public Eval Lab snapshot (no backend) now shows real ClickHouse rows that match FACTS.md, not made-up numbers. README links the new video (release `demo-video-2026-12-09`). Browser tests 72/72 |
| #84 | claude-code | Merged. Public site fix: the fibre cement roof photo of Reonic visit 1 (the asbestos conflict) was not in `frontend/public/demo-pack/images/`, so the Office Desk showed a grey placeholder with an image file name. Added a compressed copy and listed it in `DEMO_PACK_IMAGES` (`api.ts`). New `backend/tests/test_demo_pack_images.py` fails if a saved visit names a photo the site does not ship. Backend tests 76/76 |
| #88 | claude-code | Field App start screen: "No site nearby? Try a sample photo" loads the old fuse box photo of Reonic visit 1 and shows the EUR 2,500 warning at once. QR code for the public site (inline SVG, `PhoneQrCode.tsx`) on the product page, the stage view and the last pitch slide (both copies). Replaces #58 |
| hand-off | claude-code | Field App to Office Desk hand-off: "Send" in the Field App saves the visit in the browser (`lib/fieldAppHandoff.ts`). The Office Desk shows "New visit from the Field App" with photos, items filled and risks. Same device only (the public site has no server). Live in the stage view, where both sit side by side |
| router v7 | claude-code | `react-router-dom` 6.30 to 7.18.7 (fixes the router security advisories). No code change needed. 3 new browser tests: product page links open every view and unknown paths go home with no router warnings, sample photo to Office Desk hand-off, phone QR code. Browser tests 84/84 on 4 devices |
| new | claude-code | Office Desk opens with what the visit found: risk found (EUR 8,550), conflicts, items filled (6/64), items to check and signatures. The old first number was "Readiness 0%", which looked like a failure. New `docs/JUDGE_PANEL.md`: how to run the 3-judge review and the latest result. HANDOVER and README updated for the state after the hackathon |

Merged at 13:00: #61 (freeze removed), #63 (Cloud copy script, 81 + 75 rows in Cloud), #64 (backend writes new rows to Cloud). Merged later: #65, #62.

## Public site, live AI and hosting

**What a visitor gets on GitHub Pages:** the product page, then the Field App, Office Desk, homeowner check, Reonic HQ report and Eval Lab. All views run in the browser on saved results from real runs (`frontend/public/demo-pack/`). There is no backend, no sign-in and no key. Measured on 2026-12-09: front page 1.2 s on the first visit, each view after that under 0.15 s.

**What needs the local setup:** the live cloud AI review (Gemini key in `.env`, about 2 min 17 s per visit), the trained offline model and live Gradium voice. See Quick start in the README.

**Cloud hosting:** not set up. Judges do not need it. If live AI should run for visitors later, Google Cloud Run is the best fit (the owner already uses it). Before anything goes public:
- Keep the Gemini key in Secret Manager, never in the image or the repo.
- Add a Gemini budget cap and a per-day request limit. Every visitor run costs money.
- Put a demo token or sign-in in front of the review endpoint.
- Add the Pages address to CORS. Today the backend only accepts `localhost` and `127.0.0.1`.
- Do not log transcripts or photos.

**Security check (2026-12-09):** no API keys or key names in the built public site, in tracked files or in git history. No `.env` file is tracked. The backend CORS allows only local addresses. GitHub Pages serves HTTPS with HSTS. `npm audit` showed advisories in `react-router` 6 (open redirect through a crafted link, a slow pattern match). Fixed on 2026-12-10 by the upgrade to `react-router-dom` 7.18.7. The remaining `npm audit` items are build and test tools (`tar`, `cross-spawn`, `glob`), not shipped to the site.

## Open items

1. **Offline model wording.** Decided by the owner on 2026-12-09: every doc says the trained model runs right on the phone.
2. **Fuse box without a note.** Offline, the old fuse box is flagged only when the field note names the old fuses.
3. **Eval Lab snapshot.** Latency shows "0 ms" and the untrained model shows 1% in every column. ClickHouse stores these values, but they were never measured. Showing "not measured" would be more honest.
4. **Online review coverage.** One cloud AI review fills 6 of 64 items on visit 1. The offline warnings and the conflicts are the strong part.
5. **Worker to planner gap.** New worker photos do not reach the planner yet. "Send Report to Reonic HQ" shows the report but does not post it anywhere.
6. **`uv sync` removes the photo model.** Always run `uv sync --extra vision`.
7. **Local backend key.** The backend on the Mac was restarted without the Gemini key for the recordings. Restart it with the key from `.env` before a live demo.
8. **Old PRs.** #55 and #58 wait for the owner (close or rebase).

## Next steps

- `@rhaveen-sa`: merge or close the open PRs.
- Any agent: follow [AGENTS.md](AGENTS.md). Rebase on `origin/main` before you start. Run the judge panel (`docs/JUDGE_PANEL.md`) after a big change to the product page or the video.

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
