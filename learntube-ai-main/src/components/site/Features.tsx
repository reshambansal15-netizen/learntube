import { motion } from "framer-motion";
import {
  FileText, Layers, Network, Sparkles, CalendarClock, Briefcase,
  GitGraph, MessagesSquare, Wrench, LineChart,
} from "lucide-react";

const features = [
  { icon: FileText, title: "AI Smart Notes", desc: "Auto-organized notes with sections, highlights & summaries." },
  { icon: Layers, title: "Flashcards", desc: "Revision cards generated from every key idea." },
  { icon: Network, title: "Mind Maps", desc: "Interactive knowledge graphs you can explore." },
  { icon: Sparkles, title: "Adaptive Quiz", desc: "Questions that adapt to your understanding." },
  { icon: CalendarClock, title: "Revision Scheduler", desc: "Spaced repetition, done automatically." },
  { icon: Briefcase, title: "Career Insights", desc: "See which jobs require the skills you're learning." },
  { icon: GitGraph, title: "Knowledge Graph", desc: "Connect concepts across every video you watch." },
  { icon: MessagesSquare, title: "AI Tutor Chat", desc: "Ask anything about the video, get instant answers." },
  { icon: Wrench, title: "Project Generator", desc: "Practical mini-projects created after learning." },
  { icon: LineChart, title: "Progress Analytics", desc: "Track mastery, streaks, and momentum." },
];

export function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium">
          Features
        </div>
        <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Everything you need to <span className="text-gradient">actually learn</span>.
        </h2>
        <p className="mt-4 text-muted-foreground">
          Ten AI-powered tools working together to turn passive watching into active mastery.
        </p>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
            whileHover={{ y: -4 }}
            className="group relative overflow-hidden rounded-3xl border bg-card p-6 shadow-soft transition"
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--gradient-brand)] opacity-0 blur-3xl transition-opacity group-hover:opacity-20" />
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--gradient-brand)] text-white shadow-glow">
              <f.icon className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <h3 className="mt-4 text-base font-semibold tracking-tight">{f.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
