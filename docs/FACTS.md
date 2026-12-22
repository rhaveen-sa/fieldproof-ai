# FACTS.md: the only verified numbers

Use only these numbers in the deck, scripts, README, video and submission text.
If you measure a new number, change it here first, in the same PR.

**Last verified:** 2026-12-13. Browser tests 120/120, backend tests 84/84, new online review of Reonic visit 1.

## Tests

| Check | Result | How to rerun |
| :--- | :--- | :--- |
| Backend tests | 84/84 pass | `uv run pytest -q` |
| Mobile browser tests | 120/120 pass on 4 device profiles: iPhone 15 WebKit, mobile Chromium, Android Pixel 7 and desktop Chrome | `cd frontend && npx playwright test` |
| Synthetic visits | 10/10 pass: 100% hazard recall, 100% conflict recall, 100% valid JSON | `uv run python evals/run_evals.py` |

If a PR adds browser projects (for example Pixel 7 or desktop), update the mobile test row here.

## Local model (Distil Labs, shipped)

| Model | Score on 135 unseen test cases |
| :--- | :--- |
| `Qwen3.5-0.8B` before training | 0.74% |
| `Qwen3.5-0.8B` after training (**ships, runs right on the phone**) | 77.78%, 100% hazard recall |
| Big cloud teacher model | 79.63% |
| `Qwen3.5-4B` after training (research build, **not on the deck**) | 89.63%, too big for a 16 GB laptop by default |

Live speed: about 1.3 to 1.5 s per photo on the M4 laptop (`Q6_K`, `llama-server`).

Measured on 2026-12-09 on the 135-case held-out exam, with the app's own settings (temperature 0, 256 tokens, thinking off), on the M4 Mac with `llama-server`:

| Model | Speed per answer (mean) | Valid JSON | Hazards found | Conflicts found |
| :--- | :--- | :--- | :--- | :--- |
| `Qwen3.5-0.8B` after training (`Q6_K`) | 1.4 s | 99.3% | 96.5% | 96% |
| `Qwen3.5-4B` after training (`Q4_K_M`, 20 GPU layers) | 6.7 s | 99.3% | 96.5% | 100% |
| `Qwen3.5-0.8B` before training (`Q8_0`) | 2.7 s | 10.4% | 1.7% | 8% |

The Eval Lab uses these for speed and for the untrained row. The other trained-model scores in the Eval Lab come from the ClickHouse eval runs. The teacher runs in the Distil Labs cloud and has no local speed.

## Photo model (CLIP, offline)

Measured 2026-11-29 on 40 Reonic photos that a person labelled by hand (8 photos with no matching slot left out):

| Model | Correct slot | Warm speed per photo |
| :--- | :--- | :--- |
| `clip-vit-base-patch32` (**ships today**) | 34/40 | about 31 ms |
| `clip-vit-large-patch14` | 38/40 | about 102 ms |

Both models still label the 2 sample roof photos in `data/sample-reonic-challenge/` wrong. Since PR #65, the slot the worker picked wins when the model is under 50% sure.

## Gemini review (online, after the visit)

- Reonic visit 1, live run 2026-12-13, every step live: 23 of 64 items filled, 0 conflicts, about 2 minutes (119 s). Each filled answer names its photo or its transcript line. We checked all 23 by hand against the transcript.
- Reonic visits 2 and 3 still show the older runs (9 and 6 of 64 items), with typical prices and photos that were not matched to the conversation. Do not use them in a pitch before a new run.
- Reonic visit 1 found 2 extra costs, EUR 4,215 in total. The consultant said both prices at the visit:
  - New meter cabinet: EUR 3,500 (transcript lines 157 and 159: "this whole cabinet has to go", "Thirty-five hundred").
  - Special low tank, because the basement ceiling is 2.02 m: EUR 715 (lines 106 and 108).
- A price in the Office Desk is marked "Price said at the visit" or "Typical price, not a quote". The phone warning (about EUR 2,500 for an old fuse box) is a typical price.
- The conversation is a recorded Reonic transcript. The 48 challenge photos are AI-generated and not linked to it. We pair them (`REONIC_VISIT_PHOTOS` in `visit_store.py`), and each visit 1 photo fits a line of the conversation.

## Partners

| Partner | Status |
| :--- | :--- |
| Reonic | Real `schema.json`, 78 items, 3 real transcripts |
| Distil Labs | Live, offline |
| Google DeepMind (Gemini) | Live. The long steps now stream, because the server closed silent calls after 60 s. All steps were live in the 2026-12-13 run |
| Gradium | Live speech out and speech in |
| ClickHouse | Live. Embedded `chdb` on the laptop, mirrored to ClickHouse Cloud (GCP europe-west4). Cloud holds 81 eval runs and 75 planner corrections (synced 2026-11-29). New rows go to Cloud in the background |
| Tavily | Code ready. Saved citations only, because `TAVILY_API_KEY` is empty |
| Aikido | First scan: 7 findings. Fixed in PRs #46 and #47. Rescan at 10:52 CET: 0 open issues |

## Product claims (owner, 2026-12-09)

- FieldProof fills the Reonic checklist from the photos and the conversation. On Reonic visit 1, one cloud AI review fills 23 of 64 items.
- The trained model runs right on the phone. No internet needed.

## Not true, do not claim

- "6 risks worth EUR 8,550", "possible asbestos" or "beaver tails vs fibre cement" for visit 1. The consultant corrected the owner: concrete Frankfurt pan tiles. The old photo set did not fit the house.
- "Real site photos". The photos are AI-generated Reonic sample photos.
- "51/51 tests", "Pixel 7" or "desktop" tests (not on `main` yet).
- "Live Tavily search".
- "The 4B model runs in the demo".
