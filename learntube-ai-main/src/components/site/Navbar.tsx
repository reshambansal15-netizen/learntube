import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/#features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/blog", label: "Blog" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-3 left-1/2 z-50 w-[min(1200px,calc(100%-1.5rem))] -translate-x-1/2"
    >
      <div className="glass-strong flex items-center justify-between rounded-2xl px-4 py-3 shadow-soft sm:px-5">
        <Link to="/" className="flex items-center gap-2">
          <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-brand)] shadow-glow">
            <Sparkles className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-bold tracking-tight">
            LearnTube <span className="text-gradient">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.to}
              href={l.to}
              className="rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a href="/login" className="rounded-full px-3.5 py-1.5 text-sm font-medium text-foreground/80 hover:text-foreground">
            Login
          </a>
          <a
            href="/signup"
            className="group relative overflow-hidden rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:opacity-90"
          >
            <span className="relative z-10">Sign Up</span>
          </a>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded-lg border md:hidden"
          aria-label="menu"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong mt-2 flex flex-col gap-1 rounded-2xl p-3 md:hidden"
        >
          {links.map((l) => (
            <a key={l.to} href={l.to} className="rounded-lg px-3 py-2 text-sm hover:bg-accent" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <div className="mt-1 flex gap-2 border-t pt-2">
            <a href="/login" className="flex-1 rounded-lg border px-3 py-2 text-center text-sm">Login</a>
            <a href="/signup" className="flex-1 rounded-lg bg-foreground px-3 py-2 text-center text-sm text-background">Sign Up</a>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
