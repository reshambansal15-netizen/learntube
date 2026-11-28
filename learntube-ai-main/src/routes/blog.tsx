import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { motion } from "framer-motion";
import { Clock, TrendingUp, Search } from "lucide-react";

const posts = [
  { cat: "Learning", title: "How spaced repetition rewires your memory", time: "6 min", tag: "Neuroscience" },
  { cat: "AI", title: "Building your own AI tutor from a YouTube link", time: "9 min", tag: "Tutorial" },
  { cat: "Career", title: "Skills to learn in 2026 (backed by data)", time: "4 min", tag: "Trends" },
  { cat: "Product", title: "Inside LearnTube: the mind map engine", time: "7 min", tag: "Engineering" },
  { cat: "Learning", title: "Why active recall beats re-watching", time: "5 min", tag: "Study" },
  { cat: "AI", title: "Prompting your video summaries for depth", time: "8 min", tag: "How-to" },
];

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — LearnTube AI" },
      { name: "description", content: "Ideas on learning, AI, and career growth from the LearnTube team." },
      { property: "og:title", content: "Blog — LearnTube AI" },
      { property: "og:description", content: "Ideas on learning, AI, and career growth from the LearnTube team." },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 pt-32 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium">Blog</div>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Field notes on <span className="text-gradient">learning</span>.
            </h1>
          </div>
          <div className="glass flex w-full max-w-sm items-center gap-2 rounded-full px-4 py-2.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input placeholder="Search articles..." className="w-full bg-transparent text-sm outline-none" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {["All", "Learning", "AI", "Career", "Product"].map((c, i) => (
            <button key={c} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${i === 0 ? "bg-foreground text-background" : "hover:bg-accent"}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <motion.article
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="group overflow-hidden rounded-3xl border bg-card shadow-soft"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <div className="absolute inset-0 bg-[var(--gradient-brand)] opacity-90 transition group-hover:scale-105" />
                <div className="absolute left-3 top-3 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                  {p.tag}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs font-medium text-muted-foreground">{p.cat}</div>
                <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-tight">{p.title}</h3>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {p.time}</span>
                  <span className="inline-flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Trending</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
