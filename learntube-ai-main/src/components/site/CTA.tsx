import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-[36px] bg-[var(--gradient-brand)] p-12 text-center text-white shadow-glow sm:p-16"
      >
        <div className="absolute inset-0 opacity-25 [background:radial-gradient(600px_300px_at_20%_10%,white,transparent),radial-gradient(500px_300px_at_80%_90%,white,transparent)]" />
        <div className="relative">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
            Stop watching. Start learning.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Paste your first YouTube link and get a complete learning pack in under 30 seconds.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/signup" className="group inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[color-mix(in_oklab,var(--brand)_80%,black)] shadow-soft transition hover:scale-[1.03]">
              Start free <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </a>
            <a href="#pricing" className="rounded-2xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20">
              See pricing
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
