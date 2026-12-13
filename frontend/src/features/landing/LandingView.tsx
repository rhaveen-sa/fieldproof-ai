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
    who: "Installer · phone",
    title: "Field App",
    does: "Checks each photo on the spot, even with no signal. It warns about a costly risk at once.",
    tryIt: "Tap “No site nearby? Try a sample photo” to see the fuse box warning.",
  },
  {
    to: "/planner?visit=reonic_1",
    who: "Installer · office",
    title: "Office Desk",
    does: "One recorded house visit. Extra costs come first. Each answer shows the photo or the words that prove it.",
    tryIt: "Click “Meter cabinet replacement” to see the photo and the words behind the €3,500.",
  },
  {
    to: "/planner?visit=reonic_1",
    who: "Head office · report",
    title: "The finished report",
    does: "Reonic makes planning software for installers. It gets the same visit as a report: the answers with their proof, the extra costs and the open points. A live upload needs access from Reonic.",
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
    title: "Test results",
    does: "We tested the phone’s AI on 135 new cases. It got 0.7% right before our training and 77.8% after.",
    tryIt: "Compare the trained models.",
  },
];

const FACTS: Array<[string, string]> = [
  [
    "€4,215 extra cost",
    "came up in one recorded house visit: a new fuse box (€3,500) and a special heating tank for a low basement (€715). FieldProof caught both and saved the installer’s words as proof.",
  ],
  ["23 answers filled in", "from that one visit, out of 64 questions on the job checklist. The rest stays open for a person."],
  ["Works without internet", "The phone checks each photo on the spot, also in a basement with no signal."],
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
          <p className="fp-label text-accent-text">A phone app for solar and heat-pump installers</p>
          <h1 className="fp-display mt-3 text-[3rem] leading-[1.02] text-ink sm:text-[4rem]">Know before install day.</h1>
          <p className="mt-5 max-w-xl text-lg font-semibold leading-snug text-ink">
            The problem: the crew arrives, finds an old fuse box and has to stop. Now the job costs more and takes longer.
          </p>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-ink">
            FieldProof finds this earlier, at the first house visit. The installer takes photos and
            records the talk with the owner. The app warns about extra costs on the spot and fills in part of the job
            checklist.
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
            aria-label="FieldProof demo: one house visit, from the basement with no signal to the extra costs found before install day"
          />
          <p className="fp-micro mt-2 text-ink-muted">
            Real app screens and a real recorded conversation. The house photos, people and outdoor shots are AI-generated.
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
        <p className="mt-2 text-ink-muted">Each view runs in your browser with saved example visits. You do not need an account.</p>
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
        Built for the Reonic Site Visit Copilot challenge, with Reonic’s site-visit checklist and recorded
        conversation. Reonic’s sample photos are AI-generated. We matched them to the conversation.{" "}
        <a href="https://github.com/rhaveen-sa/fieldproof-ai" className="text-ink">Code and docs on GitHub</a>.
      </footer>
    </SurfaceShell>
  );
}
