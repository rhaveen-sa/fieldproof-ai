# Judge panel

A small review panel for FieldProof. Run it before a submission. Also run it after a big change to the product page or the video, or when you doubt that the demo still makes sense to a stranger.

The panel has three judges. Each one is an AI agent that plays one buyer or reviewer. They look at the product as it is today, from screenshots, video frames and the docs. They do not see the code.

Each judge sits on the other side of the table, like an evaluator on a pitch panel. Their job is to say what impresses them and to give the feedback that makes FieldProof the best it can be. It is not a fact check. The judges take the claims in `docs/FACTS.md` and the video as given.

`docs/JUDGE_PANEL_EVALUATION.md` is the older 5-judge audit from the hackathon, kept for history. Use this file for new reviews.

## The judges

| Judge | Who they are | The question they answer |
| :--- | :--- | :--- |
| Reonic HQ | Product lead at Reonic. Owns the site-visit checklist and the planner tools | Would I connect this to Reonic and roll it out to our installers? |
| Installer owner | Runs a solar and heat-pump company with 6 crews. Pays for software out of their own margin | Would I pay for this? What would make me stop using it? |
| First-time visitor | A hackathon judge or an investor who opens the link with no context | After 30 seconds, do I know what this is? After 5 minutes, am I impressed? |

## How a judge acts

1. Stay in the role. Use the words and worries that person has, not the words of an engineer.
2. React the way that person would. Say what impressed you, what bored you and what confused you.
3. Take the claims in `docs/FACTS.md` and the video as true. Do not fact-check them. Do not mark a claim down as doubtful.
4. Judge only what you can see in the evidence pack. If a screen or moment is missing, say "not shown".
5. Point at the exact screenshot or frame for every finding.
6. Give credit where it is earned. A plain "this works" is useful too.
7. Give feedback that makes it better. Start with the change that would impress you most, then the smaller ones. Say what would make it a 10.

## Scores

Score each line from 1 to 10. A 7 means "good enough to show a customer". A 9 means "I would remember this one".

| Criterion | What it means |
| :--- | :--- |
| Real problem | The problem is real, costly and common for this judge |
| Clear in 30 seconds | The front page and the first 30 seconds of the video say what it is and who it is for |
| Wow moment | One moment that makes you want it |
| Works end to end | Each view does what the page says it does |
| Polish | It looks finished and professional. Nothing looks broken, empty or unclear |

## Evidence pack

Build the pack fresh for every run, from the build you want to judge. Serve the build on the Mac's network address, not on `localhost`, so the app uses the saved public data the way GitHub Pages does.

- Screenshots: product page (desktop and phone), Field App, Office Desk, tile type conflict, homeowner page, Eval Lab and Reonic HQ report.
- About 13 frames from the demo video (one every 12 seconds) and the voice-over text.
- `README.md` (top part) and `docs/FACTS.md` (as background, not for a fact check).

## What each judge returns

```text
Judge: <role>
Scores: Real problem x/10 · Clear in 30 seconds x/10 · Wow moment x/10 · Works end to end x/10 · Polish x/10
Overall: x/10
Would you buy, roll out or back it? Yes / Not yet / No. Then one sentence on why
Best moment: <screen or frame, one sentence>
What impressed me: <one to three points, with the screenshot or frame>
Feedback to make it the best (biggest effect first, at most 5):
1. <what you saw> · <where: file name of the screenshot or frame> · <why it matters to you> · <the change>
What would make it a 10: <one sentence>
Not shown: <screens or moments you wanted to see>
```

## 30-second test with people who know nothing: 2026-12-13 (#97)

One fresh agent per round played an office worker with no background. Each saw three pictures only: the link card, the first phone screen and the first laptop screen. Pass bar, fixed before the rerun: what, who, problem and how are all clear, and at least 8/10.

| Round | Card | Phone | Laptop | Overall | Result |
| :--- | :---: | :---: | :---: | :---: | :--- |
| 1, old page | 3 | 5 | 6 | 5 | Fail. EUR 8,550 was not explained. "Beaver tails", "copilot" and "Reonic" meant nothing |
| 2, corrected visit 1 | 8 | 7 | 7 | 7 | Fail. What, who and how were clear. The problem was a guess |
| 3, problem first | 7 | 8 | 8 | 8 | **Pass.** All four points clear |

Rounds 2 and 3 used the cover of video cut v18. The page now has cut v19: same text on the cover, but the installation shot shows the same house as the opening shot. After round 3, two small wording changes went in without another round: "records the talk with the owner" and "the installer's words". Still open: "[FP-01]" in the header means nothing to visitors, and the phone screen does not say which two costs make EUR 4,215. These are agents, not real people.

The results below are older. They describe the old visit 1 story (roof tiles, EUR 8,550), which was wrong and is gone since #97.

## Last run: 2026-12-10, fourth run (product page and link preview, #97)

Build: `main` after #94 plus #97 (link preview tags, a purpose-made preview card, new product page copy, a "What Reonic receives" card). Two panels ran on the same rules. Panel A (live site before #97) and panel B (the #97 build, rounds 1 to 3) each had three separate judge agents. Each judge also scored "Product page and link preview only". The pitch writer and the humanizer reviewed the page copy before the judges.

| Judge | Real problem | Clear in 30 s | Wow | Works end to end | Polish | Overall | Page and link | Page approved |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Reonic HQ, live site | 9 | 8 | 8 | 6 | 7 | 7 | 5 | Not yet |
| Installer owner, live site | 9 | 8 | 8 | 7 | 7 | 7 | 6 | Not yet |
| First-time visitor, live site | 8 | 8 | 8 | 7 | 7 | 7 | 5 | Not yet |
| Reonic HQ, #97 round 2 | 9 | 9 | 8 | 7 | 7 | 8 | 8 | Yes |
| Installer owner, #97 round 2 | 9 | 9 | 8 | 7 | 7 | 8 | 9 | Yes |
| First-time visitor, #97 round 2 | 9 | 9 | 9 | 8 | 7 | 8 | 9 | Yes |
| All three judges, #97 round 3 (page and link only) | | | | | | | 9, 9, 9 | Yes |

**Best moment (all judges):** the owner says "They're beaver tails, I think." and the photo shows fibre cement. Since #97 the link preview card shows this moment.

**Copy score (pitch writer, 16 criteria):** about 81/100 before, about 88/100 after.

**Fixed in #97:** link preview title, description and a 1200x630 card (`frontend/scripts/og-card.html`). Page title without the dash and the old "Audit Agent" wording. The hero starts with the EUR 2,500 fuse box and names the Reonic site-visit checklist. The Field App card points at "Try a sample photo". New "What Reonic receives" card, honest that a live upload needs Reonic API access. Office Desk card tag "Planner · office". The asbestos fact tells the beaver tails story. The Eval Lab card leads with the phone model (0.7% to 77.8%). "Watch the demo (2:25)". One currency sign (€).

**Round 3 (final check of the link card and the page, after the round 2 fixes):** product page and link preview 9/10 from all three judges. All three approve the page. Round 2 fixes: shorter hero, "of extra cost found at the visit, not on install day", one brand name "FieldProof" in the link title. Two optional notes from round 3 were applied without another round: the hero says "from the photos and the conversation" again, and the Reonic card starts with what you get today. Partly open: the link title does not name the audience or the Reonic checklist. The description and the image carry both.

**Still open, outside the product page (most votes first):**

| Feedback | Judges |
| :--- | :---: |
| "Re-Send to Reonic HQ (58 warnings)" and "Sent w/ Warnings" read as 58 problems. Use the same counts as the Office Desk (2 conflicts, 49 open, 7 signatures) | 6 |
| No price, pilot offer, planner time saved or contact (owner decision) | 5 |
| Homeowner page and stage view show another family (handled in #95) | 5 |
| The Eval Lab page and the video lead with the 4B research model (0.7% to 89.6%). The product page card now leads with the phone model (77.8%). Owner decision from 2026-12-09 | 4 |
| No German screens for installers and homeowners | 3 |
| The Office Desk page is titled "Checklist Review". The proof line "Photo fact disagrees with homeowner statement; human planner confirmation required." reads like a log | 2 |
| Video poster still says "known before install day"; trade words "HAK" and "PAS" and an em dash on the homeowner page | 2 |

## Third run: 2026-12-10

Build: live site on `main` after #91 (sample photo, hand-off, QR code, router v7). Pack taken from https://rhaveen-sa.github.io/fieldproof-ai/ : 16 screenshots (new: stage view before and after Send, sample photo warning on a phone, last pitch slide with QR). Video: `fieldproof-demo-v17` (unchanged). Each judge was a separate agent with the same pack.

| Judge | Real problem | Clear in 30 s | Wow | Works end to end | Polish | Overall | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Reonic HQ | 9 | 8 | 8 | 6 | 6 | 7 | Not yet: would pilot, wants to see what lands in Reonic and how much the AI fills |
| Installer owner | 9 | 8 | 8 | 7 | 7 | 8 | Not yet: would pilot one crew, wants a price and planner time saved |
| First-time visitor | 8 | 8 | 8 | 8 | 7 | 8 | Yes: saw a phone flag EUR 2,500 and the office get the visit |

**Best moment (all three):** the homeowner says "beaver tails" and the photo shows fibre cement (Office Desk tile type conflict).

**What changed since the second run:** the first-time visitor moved from 7 to 8 on "Works end to end" and named the sample photo and the hand-off as proof that it works. Both buyers praised the on-site EUR 2,500 warning on the phone.

**Feedback, most votes first:**

| Feedback | Judges |
| :--- | :---: |
| Counts do not agree across views: Field App 2/19 and "18 open points", office card "6 missing items · 1 signature", Office Desk 6/64 and 49 to check, HQ report 71 tasks, video 13%. Use one count, lead with risks and EUR | 3 |
| The stage view uses engineer words ("1-Click Split Stage", "Dual surface", "4-stage reconcile", "3-pane cockpit"). Use plain words and one line that says what to press | 3 |
| Show what arrives in Reonic after "Send Report to Reonic HQ"; the HQ report is another family (Pfeiffer), not visit 1 | 3 |
| One house through every view: the homeowner page (Weber) and the HQ report (Pfeiffer) are other visits | 3 |
| "Step 1 - Grid operator registration" shows twice in the Office Desk sections. Add PV and heat pump | 3 |
| No price, payback or planner time saved | 2 |
| Keep red for money risks only ("12 critical" are 1 risk and 11 missing photos; "Competing offer" has a red bar) | 2 |
| The sent visit card sits on top of visit 1. Label it as a test visit or open it as its own checklist | 2 |
| The video shows no product in the first 36 s; the video chart puts the 4B model first | 1 |

**Fixed after this run (#93):** plain words in the stage view, the same open count in the Field App and the office card, "(PV system)" and "(Heat pump)" on the two Step 1 sections, and "Your test visit" on the sent card. Fixed in #94: what arrives in Reonic after Send. Fixed in #95: one family (Weber) in every made-up view; visit 1 stays the real Reonic data. Still open: the other counts (Office Desk 6/64, HQ report 71 tasks, video 13%), price or payback, red for money risks only, and the first 36 s of the video.

## Second run: 2026-12-09 (new rules)

Build: `main` after #85, plus the measured Eval Lab (#86). Video: `fieldproof-demo-v17`. Rules: pitch panel evaluators, no fact check, Polish instead of Trust.

| Judge | Real problem | Clear in 30 s | Wow | Works end to end | Polish | Overall | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Reonic HQ | 8 | 8 | 8 | 6 | 7 | 7 | Not yet: wants to see the hand-off into Reonic |
| Installer owner | 9 | 8 | 8 | 7 | 7 | 8 | Not yet: would pilot one crew, wants a price |
| First-time visitor | 8 | 9 | 8 | 7 | 8 | 8 | Yes, would back it |

**Best moment (all three):** the homeowner says "beaver tails" and the photo shows fibre cement, with the asbestos risk at EUR 3,500.

**Feedback, most votes first:**

| Feedback | Judges |
| :--- | :---: |
| The Office Desk still shows "58 open points" next to EUR 8,550. Lead with the risks. Split the open points into "needs a photo", "needs the owner" and "not visible in a photo" | 3 |
| The video and the site show different Office Desk numbers (video: 13% readiness and 1 conflict; site: 6/64 and 2 conflicts) | 3 |
| The video chart and the Eval Lab put the 4B research model first. Make the shipped 0.8B the hero ("matches the cloud model, runs on the phone") | 3 |
| The Field App opens on an empty start screen. Open it with a sample photo and the fuse box warning, or add a "see a warning" button | 2 |
| Show how a report gets into Reonic. Add a price or a one-crew pilot offer | 2 |
| Build the Reonic HQ report from visit 1, so the totals match | 1 |
| Give the Eval Lab one headline line: "0.7% before training, 77.8% after" | 1 |

## First run: 2026-12-09 (first rules, with a fact check)

Build: `main` after #84, plus the Office Desk change in this PR. Video: `fieldproof-demo-v17` (2:26). Each judge was a separate agent with the same pack. This run used the first version of the rules, which included a fact check and a Trust score. The owner changed the rules after this run.

| Judge | Real problem | Clear in 30 s | Wow | Works end to end | Trust | Overall | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Reonic HQ | 8 | 8 | 8 | 6 | 5 | 6 | Not yet |
| Installer owner | 9 | 8 | 8 | 6 | 6 | 7 | Not yet |
| First-time visitor | 7 | 8 | 7 | 6 | 6 | 7 | Not yet |

**What all three liked:** the homeowner says "beaver tails" and the photo shows fibre cement roof panels. All three picked it as the best moment. All three also understood the product within 30 seconds.

**What the judges flagged and what happened:**

| Finding | Judges | Status |
| :--- | :---: | :--- |
| "Fills the checklist" was called an overclaim | 3 | Owner decision: the claim stays. FACTS now lists it as a product claim |
| Doubts that the trained model runs on the phone | 2 | Owner decision: the claim stays. FACTS now says "runs right on the phone" |
| Eval Lab shows "0 ms" latency on every row and 1% in every column for the untrained model. These were never measured | 3 | Open. Proposed fix: show "not measured" |
| Numbers differ between the video and the public site (the video shows 1 conflict and readiness 13%, the site shows 2 conflicts and 6/64) | 2 | Open. The video was recorded after a planner fix on the local backend |
| The Reonic HQ report is an example visit with other totals | 3 | Already labelled "example" on the page. The README now says so too |
| No price, no pilot offer and no line on how a report reaches Reonic | 2 | Open. Owner decision |
| The video chart shows the 4B research model as the winner. FACTS says the 4B model does not ship | 1 | Owner chose this on 2026-12-09. The chart footnote names the shipped 0.8B |
