import { Link } from "react-router-dom";
import { SurfaceShell } from "@/design-system";
import { PhoneQrCard } from "@/features/shared/PhoneQrCode";

/**
 * The public front page: what FieldProof is in one line, the demo video, then the live views.
 * Goal: a first-time visitor understands the product within 30 seconds.
 */
const base = import.meta.env.BASE_URL;

const VIEWS: Array<{ to: string; who: string; title: string; does: string; tryIt: string }> = [
  {
    to: "/worker",
    who: "Consultant · phone",
    title: "Field App",
    does: "Checks each photo on the spot, also in a basement with no signal. Flags risks like an old fuse box.",
    tryIt: "Tap “Continue without recording”, then add a photo.",
  },
  {
    to: "/planner?visit=reonic_1",
    who: "Planner · Reonic HQ",
    title: "Office Desk",
    does: "A real Reonic site visit: every answer with its photo or quote, the owner-vs-photo conflicts and the risks.",
    tryIt: "Open the “Tile type” conflict and press “Use Photo”.",
  },
  {
    to: "/verify/demo",
    who: "Homeowner · link",
    title: "Homeowner check",
    does: "The homeowner answers open questions, adds a missing photo and signs. The AI never signs.",
    tryIt: "Add a photo, sign and submit.",
  },
  {
    to: "/analytics",
    who: "Team · results",
    title: "Eval Lab",
    does: "Model results on 135 unseen test cases, and every fix a planner makes, ready for the next training run.",
    tryIt: "Compare the trained models.",
  },
];

const FACTS: Array<[string, string]> = [
  ["6 risks", "found on one real Reonic visit"],
  ["€8,550", "known before install day"],
  ["Asbestos", "suspected from one roof photo, against what the owner said"],
];

export function LandingView() {
  return (
    <SurfaceShell
      mode="planner"
      headerActions={
        <nav className="hidden items-center gap-4 whitespace-nowrap text-sm sm:flex">
          <a href="#demo" className="text-ink no-underline hover:underline">Demo</a>
          <a href="#try" className="text-ink no-underline hover:underline">Try it</a>
          <a href={`${base}pitch.html`} className="text-ink no-underline hover:underline">Pitch deck</a>
          <a href="https://github.com/rhaveen-sa/fieldproof-ai" className="text-ink no-underline hover:underline">GitHub</a>
        </nav>
      }
    >
      <section className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-center" data-testid="landing-hero">
        <div>
          <p className="fp-label text-accent-text">Site-visit copilot for solar and heat-pump installers</p>
          <h1 className="fp-display mt-3 text-[3rem] leading-[1.02] text-ink sm:text-[4rem]">Know before install day.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink">
            FieldProof checks every photo during the site visit, even in a basement with no signal. It fills the
            checklist from the photos and the conversation, shows the proof for every answer and flags costly risks
            before a crew is booked.
          </p>
          <div className="mt-6 flex flex-wrap gap-3" data-testid="landing-actions">
            <a href="#demo" className="bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline">
              Watch the demo (2 min)
            </a>
            <a href="#try" className="border border-ink px-5 py-3 font-semibold text-ink no-underline">
              Try the app
            </a>
          </div>
        </div>
        <div id="demo" className="scroll-mt-24">
          <video
            data-testid="landing-video"
            className="w-full bg-black shadow-xl"
            src={`${base}media/fieldproof-demo.mp4`}
            poster={`${base}media/fieldproof-demo-poster.jpg`}
            controls
            playsInline
            preload="metadata"
            aria-label="FieldProof demo: a real Reonic site visit, from the basement with no signal to the risks found before install day"
          />
          <p className="fp-micro mt-2 text-ink-muted">
            A real Reonic site visit, start to finish. Real app screens; outdoor and people shots are AI-generated.{" "}
            <a href="https://youtu.be/dPfNbo41Crw" className="text-accent-text" target="_blank" rel="noreferrer">
              Watch on YouTube
            </a>
          </p>
        </div>
      </section>

      <section className="mt-12 grid gap-4 border-y border-border py-6 sm:grid-cols-3">
        {FACTS.map(([big, small]) => (
          <div key={big}>
            <div className="text-3xl font-extrabold text-ink">{big}</div>
            <div className="mt-1 text-sm text-ink-muted">{small}</div>
          </div>
        ))}
      </section>

      <section id="try" className="mt-12 scroll-mt-24">
        <h2 className="fp-display text-[2rem] text-ink">Try it yourself</h2>
        <p className="mt-2 text-ink-muted">Each view runs in your browser on saved results. No account needed.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VIEWS.map((v) => (
            <Link
              key={v.to}
              to={v.to}
              data-testid="landing-view-link"
              className="group flex flex-col border border-border bg-surface-elevated p-5 text-ink no-underline transition hover:border-ink"
            >
              <span className="fp-micro text-ink-muted">{v.who}</span>
              <span className="mt-2 text-xl font-bold">{v.title} →</span>
              <span className="mt-2 text-sm leading-relaxed">{v.does}</span>
              <span className="mt-auto pt-4 text-sm text-accent-text">{v.tryIt}</span>
            </Link>
          ))}
        </div>
        <PhoneQrCard className="mt-6 hidden max-w-md lg:flex" />
      </section>

      <footer className="mt-14 border-t border-border pt-6 text-sm text-ink-muted">
        Built for the Reonic Site Visit Copilot challenge.{" "}
        <a href="https://github.com/rhaveen-sa/fieldproof-ai" className="text-ink">Code and docs on GitHub</a>.
      </footer>
    </SurfaceShell>
  );
}
