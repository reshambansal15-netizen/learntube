import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";

const tiers = [
  {
    name: "Free", price: "$0", tag: "Start learning",
    features: ["3 videos / month", "AI Notes & Flashcards", "Basic Quiz", "Community support"],
  },
  {
    name: "Pro", price: "$12", tag: "For serious learners", popular: true,
    features: ["Unlimited videos", "All AI tools", "Mind Maps & Projects", "Career Insights", "Priority AI"],
  },
  {
    name: "Teams", price: "$29", tag: "Learn together",
    features: ["Everything in Pro", "Shared workspaces", "Team analytics", "SSO & admin", "Dedicated support"],
  },
];

export function PricingPreview() {
  return (
    <section id="pricing" className="relative mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium">
          Pricing
        </div>
        <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Simple pricing. <span className="text-gradient">Serious learning.</span>
        </h2>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {tiers.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            whileHover={{ y: -4 }}
            className={`relative overflow-hidden rounded-3xl border p-7 shadow-soft ${
              t.popular ? "bg-card ring-2 ring-[var(--brand)]/60" : "bg-card"
            }`}
          >
            {t.popular && (
              <div className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-[var(--gradient-brand)] px-2.5 py-1 text-[11px] font-semibold text-white">
                <Sparkles className="h-3 w-3" /> Popular
              </div>
            )}
            <div className="text-sm text-muted-foreground">{t.tag}</div>
            <div className="mt-1 text-2xl font-bold">{t.name}</div>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-extrabold tracking-tight">{t.price}</span>
              <span className="text-sm text-muted-foreground">/ mo</span>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-[color-mix(in_oklab,var(--success)_20%,transparent)] text-[var(--success)]">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              className={`mt-7 w-full rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                t.popular
                  ? "bg-[var(--gradient-brand)] text-white shadow-glow hover:scale-[1.02]"
                  : "bg-foreground text-background hover:opacity-90"
              }`}
            >
              Get started
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
