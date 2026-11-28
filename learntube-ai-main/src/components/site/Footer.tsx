import { Sparkles, Twitter, Github, Linkedin, Youtube } from "lucide-react";

const cols = [
  { title: "Company", links: ["About", "Careers", "Press", "Contact"] },
  { title: "Resources", links: ["Blog", "Docs", "Changelog", "Community"] },
  { title: "Support", links: ["Help Center", "Status", "Privacy", "Terms"] },
];

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-border/60 bg-mesh">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-brand)] shadow-glow">
                <Sparkles className="h-5 w-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold">LearnTube <span className="text-gradient">AI</span></span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Transform any YouTube video into a personalized learning journey.
            </p>
            <div className="mt-4 flex gap-2">
              {[Twitter, Github, Linkedin, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full border transition hover:bg-accent">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold">{c.title}</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="transition hover:text-foreground">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="text-sm font-semibold">Newsletter</h4>
            <p className="mt-3 text-sm text-muted-foreground">Get weekly learning drops.</p>
            <form className="mt-3 flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-full border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
              <button className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} LearnTube AI. All rights reserved.</p>
          <p>Made with intent. Designed to feel premium.</p>
        </div>
      </div>
    </footer>
  );
}
