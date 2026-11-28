import { motion } from "framer-motion";
import {
  Link2, FileText, Layers, HelpCircle, Network, Wrench, Briefcase, CalendarClock, Waves,
} from "lucide-react";

const steps = [
  { icon: Link2, title: "Paste YouTube URL", desc: "Any tutorial, lecture, or talk." },
  { icon: Waves, title: "AI Extracts Transcript", desc: "Timestamped, cleaned, structured." },
  { icon: FileText, title: "Generate Notes", desc: "Sectioned, highlighted, exportable." },
  { icon: Layers, title: "Flashcards", desc: "Auto-created for every key idea." },
  { icon: HelpCircle, title: "Quiz", desc: "Adaptive difficulty as you learn." },
  { icon: Network, title: "Mind Map", desc: "Interactive concept graph." },
  { icon: Wrench, title: "Projects", desc: "Practice with mini builds." },
  { icon: Briefcase, title: "Career Suggestions", desc: "Skills → roles → salary." },
  { icon: CalendarClock, title: "Revision Plan", desc: "Spaced repetition scheduled." },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium">
          How it works
        </div>
        <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          From a link to a <span className="text-gradient">learning journey</span>.
        </h2>
      </div>

      <div className="relative mt-16">
        {/* vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-[var(--brand)] via-[var(--brand-2)] to-[var(--accent-cyan)] md:left-1/2" />

        <ul className="space-y-6">
          {steps.map((s, i) => {
            const right = i % 2 === 1;
            return (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: 0.04 * i }}
                className={`relative flex items-start gap-4 md:grid md:grid-cols-2 md:gap-10 ${right ? "md:[&>*:first-child]:col-start-2" : ""}`}
              >
                <div className={`flex items-center gap-4 ${right ? "md:justify-start md:pl-10" : "md:justify-end md:pr-10 md:text-right"}`}>
                  <div className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--gradient-brand)] text-white shadow-glow md:order-none">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div className={`glass-strong rounded-2xl p-4 shadow-soft ${right ? "" : "md:order-first"}`}>
                    <div className="text-xs font-medium text-muted-foreground">Step {i + 1}</div>
                    <div className="mt-0.5 text-base font-semibold">{s.title}</div>
                    <div className="text-sm text-muted-foreground">{s.desc}</div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
