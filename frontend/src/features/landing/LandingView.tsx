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
    does: "Checks each photo on the spot, even with no signal. It warns about a costly risk at once.",
    tryIt: "Tap “No site nearby? Try a sample photo” to see the €2,500 fuse box warning.",
  },
  {
    to: "/planner?visit=reonic_1",
    who: "Planner · office",
    title: "Office Desk",
    does: "A real Reonic site visit. Each answer shows its photo or quote. Risks and conflicts come first.",
    tryIt: "Open the “Tile type” conflict and press “Use Photo”.",
  },
  {
    to: "/planner?visit=reonic_1",
    who: "Reonic HQ · report",
    title: "What Reonic receives",
    does: "The same visit in Reonic’s checklist format: the answers with their proof, the 6 risks with euros and the open points. A live upload needs Reonic API access.",
    tryIt: "Press “Send Report to Reonic HQ”.",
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
    does: "The model on the phone scored 0.7% before training and 77.8% after, on 135 test cases it never saw.",
    tryIt: "Compare the trained models.",
  },
];

const FACTS: Array<[string, string]> = [
  ["6 risks", "found on one real Reonic site visit"],
  ["€8,550", "of extra cost found at the visit, not on the roof"],
  ["Possible asbestos", "The owner said clay tiles. The roof photo shows fibre cement."],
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
            One missed fuse box photo in a basement can cost about €2,500 on install day. FieldProof checks each
            photo on the spot, even with no signal. After the visit, it fills the Reonic site-visit checklist from the
            photos and the conversation, with the proof for every answer. You see the costly risks before you book a
            crew.
          </p>
          <div className="mt-6 flex flex-wrap gap-3" data-testid="landing-actions">
            <a href="#demo" className="bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline">
              Watch the demo (2:25)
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
        <p className="mt-2 text-ink-muted">Each view runs in your browser on saved results from real runs. You do not need an account.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VIEWS.map((v) => (
            <Link
              key={v.title}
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
          <PhoneQrCard className="hidden lg:flex" />
        </div>
      </section>

      <footer className="mt-14 border-t border-border pt-6 text-sm text-ink-muted">
        Built on Reonic’s real site-visit checklist, for the Reonic Site Visit Copilot challenge.{" "}
        <a href="https://github.com/rhaveen-sa/fieldproof-ai" className="text-ink">Code and docs on GitHub</a>.
      </footer>
    </SurfaceShell>
  );
}
