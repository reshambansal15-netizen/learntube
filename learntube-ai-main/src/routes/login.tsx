import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, Github, Mail } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — LearnTube AI" },
      { name: "description", content: "Log in to your LearnTube AI account." },
      { property: "og:title", content: "Login — LearnTube AI" },
      { property: "og:description", content: "Log in to your LearnTube AI account." },
    ],
  }),
  component: () => <AuthPage mode="login" />,
});

export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  return (
    <div className="relative min-h-screen overflow-hidden bg-mesh">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-[var(--brand)]/30 blur-3xl animate-blob" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-[var(--brand-2)]/30 blur-3xl animate-blob [animation-delay:-6s]" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-12">
        <Link to="/" className="mb-8 inline-flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--gradient-brand)] shadow-glow">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-base font-bold">LearnTube <span className="text-gradient">AI</span></span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-strong w-full rounded-3xl p-7 shadow-soft"
        >
          <h1 className="text-2xl font-bold tracking-tight">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSignup ? "Start turning videos into mastery." : "Log in to continue learning."}
          </p>

          <form className="mt-6 space-y-3" onSubmit={(e) => e.preventDefault()}>
            {isSignup && (
              <input placeholder="Full name" className="w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
            )}
            <input type="email" placeholder="Email" className="w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
            <input type="password" placeholder="Password" className="w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
            <button className="mt-2 w-full rounded-2xl bg-[var(--gradient-brand)] px-4 py-3 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.01]">
              {isSignup ? "Create account" : "Log in"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button className="inline-flex items-center justify-center gap-2 rounded-2xl border bg-background px-4 py-2.5 text-sm hover:bg-accent">
              <Github className="h-4 w-4" /> GitHub
            </button>
            <button className="inline-flex items-center justify-center gap-2 rounded-2xl border bg-background px-4 py-2.5 text-sm hover:bg-accent">
              <Mail className="h-4 w-4" /> Google
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            {isSignup ? "Already have an account? " : "New here? "}
            <a href={isSignup ? "/login" : "/signup"} className="font-semibold text-foreground hover:underline">
              {isSignup ? "Log in" : "Create an account"}
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
