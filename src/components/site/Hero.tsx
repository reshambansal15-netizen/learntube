import { motion } from "framer-motion";
import { ArrowRight, Play, Youtube, Sparkles, Brain, GraduationCap, BookOpen, Zap, Network } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateVideoSummary } from "@/backend/functions/video.functions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function Hero({
  generatedNotes,
  onNotesGenerated,
}: {
  generatedNotes: string | null;
  onNotesGenerated: (notes: string | null) => void;
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(generatedNotes);

  const genFn = useServerFn(generateVideoSummary);

  useEffect(() => {
    setSummary(generatedNotes);
  }, [generatedNotes]);

  async function handleGenerate() {
    try {
      setSummary(null);
      setLoading(true);
      const res = await genFn({ data: { url } });
      const nextSummary = res.summary ?? "";
      setSummary(nextSummary);
      onNotesGenerated(nextSummary);
    } catch (err) {
      setSummary(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40">
      {/* Animated blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full bg-[var(--brand)]/30 blur-3xl animate-blob" />
        <div className="absolute top-10 right-[-120px] h-[520px] w-[520px] rounded-full bg-[var(--brand-2)]/30 blur-3xl animate-blob [animation-delay:-4s]" />
        <div className="absolute top-[280px] left-1/3 h-[420px] w-[420px] rounded-full bg-[var(--accent-cyan)]/25 blur-3xl animate-blob [animation-delay:-8s]" />
        {/* subtle grid */}
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_5%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_5%,transparent)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,black,transparent)]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs font-medium"
        >
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--gradient-brand)]">
            <Sparkles className="h-3 w-3 text-white" />
          </span>
          Introducing LearnTube AI · v1.0
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-4xl text-balance text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl"
        >
          Learn Smarter,
          <br />
          Not Harder.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mx-auto mt-5 max-w-3xl text-xl font-semibold leading-tight sm:text-2xl"
        >
          Turn any YouTube video into{" "}
          <span className="animate-gradient-x bg-[linear-gradient(90deg,var(--brand),var(--brand-2),var(--accent-cyan),var(--brand))] bg-clip-text text-transparent">
            notes, flashcards, mind maps, quizzes & career skills.
          </span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg"
        >
          Paste any YouTube link and our AI instantly transforms it into a complete learning experience.
        </motion.p>

        {/* URL input */}
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mt-10 max-w-2xl"
        >
          <div className="group relative">
            <div className="absolute -inset-1 rounded-[28px] bg-[var(--gradient-brand)] opacity-40 blur-xl transition group-focus-within:opacity-70" />
            <div className="glass-strong relative flex items-center gap-2 rounded-3xl p-2 shadow-soft">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--brand)_15%,transparent)] text-[var(--brand)]">
                <Youtube className="h-5 w-5" />
              </div>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste YouTube URL..."
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="group/btn inline-flex items-center gap-1.5 rounded-2xl bg-[var(--gradient-brand)] px-5 py-3 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? "Generating…" : "Generate Learning Pack"}
                <ArrowRight className="h-4 w-4 transition group-hover/btn:translate-x-0.5" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-3 text-xs text-muted-foreground">
            <button type="button" className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition hover:bg-accent">
              <Play className="h-3.5 w-3.5" /> Watch demo
            </button>
            <span>·</span>
            <span>No credit card required</span>
          </div>
        </motion.form>

        {summary && (
          <Dialog>
            <DialogTrigger asChild>
              <motion.button type="button" whileHover={{ y: -4 }} className="group relative mx-auto mt-6 block w-full max-w-2xl overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition">
                <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--gradient-brand)] opacity-0 blur-3xl transition-opacity group-hover:opacity-20" />
                <div className="relative flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--gradient-brand)] text-white shadow-glow"><Sparkles className="h-5 w-5" strokeWidth={2.2} /></div>
                  <div><h3 className="text-base font-semibold tracking-tight">AI Learning Pack</h3><p className="mt-1 text-sm text-muted-foreground">Open the complete summary and learning insights</p></div>
                </div>
                <pre className="relative mt-4 max-h-32 overflow-hidden whitespace-pre-wrap break-words rounded-2xl border border-border/60 bg-background/60 p-4 text-sm leading-6 text-foreground">{summary}</pre>
              </motion.button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
              <div className="max-h-[80vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(120,119,198,0.2),transparent_40%),linear-gradient(135deg,rgba(56,189,248,0.12),transparent_60%)] p-6">
                <DialogHeader className="text-left"><DialogTitle className="text-2xl font-semibold">AI Learning Pack</DialogTitle><DialogDescription>Review the complete summary and insights generated from this video.</DialogDescription></DialogHeader>
                <pre className="mt-6 whitespace-pre-wrap break-words rounded-2xl border border-border/60 bg-background/80 p-5 text-sm leading-7 text-foreground shadow-soft">{summary}</pre>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Floating learning cards */}
        <div aria-hidden className="pointer-events-none relative mx-auto mt-16 hidden h-[220px] max-w-5xl md:block">
          <FloatingCard style={{ left: "2%", top: "20%" }} delay={0}
            icon={<BookOpen className="h-4 w-4" />} tint="from-[var(--brand)]/25 to-transparent"
            title="AI Notes" desc="12 sections · 4 min read" />
          <FloatingCard style={{ left: "18%", top: "60%" }} delay={0.4}
            icon={<Brain className="h-4 w-4" />} tint="from-[var(--brand-2)]/25 to-transparent"
            title="Flashcards" desc="42 cards generated" />
          <FloatingCard style={{ right: "18%", top: "10%" }} delay={0.8}
            icon={<Network className="h-4 w-4" />} tint="from-[var(--accent-cyan)]/25 to-transparent"
            title="Mind Map" desc="Interactive graph" />
          <FloatingCard style={{ right: "3%", top: "55%" }} delay={1.2}
            icon={<GraduationCap className="h-4 w-4" />} tint="from-[var(--success)]/25 to-transparent"
            title="Career Path" desc="8 roles matched" />
          <FloatingCard style={{ left: "44%", top: "0%" }} delay={0.6}
            icon={<Zap className="h-4 w-4" />} tint="from-[var(--warning)]/25 to-transparent"
            title="Quiz" desc="Adaptive · 10 Qs" />
        </div>
      </div>
    </section>
  );
}

function FloatingCard({
  style, delay, icon, title, desc, tint,
}: {
  style: React.CSSProperties; delay: number; icon: React.ReactNode; title: string; desc: string; tint: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay }}
      style={style}
      className="absolute"
    >
      <div className="animate-float-slow" style={{ animationDelay: `${delay}s` }}>
        <div className={`glass-strong flex w-[190px] items-center gap-3 rounded-2xl bg-gradient-to-br ${tint} p-3 shadow-soft`}>
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-brand)] text-white">
            {icon}
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold leading-tight">{title}</div>
            <div className="text-[11px] text-muted-foreground">{desc}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
