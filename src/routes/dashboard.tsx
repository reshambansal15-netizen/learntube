import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { motion } from "framer-motion";
import { Flame, Trophy, PlayCircle, Sparkles, TrendingUp, Clock, LogOut } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { getOptionalUser, logout } from "@/backend/functions/auth.functions";
import { getDashboardData } from "@/backend/functions/dashboard.functions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — LearnTube AI" },
      { name: "description", content: "Continue your learning journey. Streaks, progress, and recommendations." },
      { property: "og:title", content: "Dashboard — LearnTube AI" },
      { property: "og:description", content: "Continue your learning journey. Streaks, progress, and recommendations." },
    ],
  }),
  // Route guard — UX only. `getDashboardData` still enforces auth itself
  // via authMiddleware, which is the actual security boundary.
  beforeLoad: async () => {
    const { user } = await getOptionalUser();
    if (!user) {
      throw redirect({ to: "/login" });
    }
    return { user };
  },
  loader: () => getDashboardData(),
  component: Dashboard,
});

function Dashboard() {
  const data = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const logoutFn = useServerFn(logout);

  async function handleLogout() {
    await logoutFn();
    await navigate({ to: "/login" });
  }

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] bg-mesh opacity-60" />
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-end justify-between gap-4">
          <div>
            <div className="text-sm text-muted-foreground">Welcome back 👋</div>
            <h1 className="mt-1 text-4xl font-bold tracking-tight">Good to see you, <span className="text-gradient">{user.name.split(" ")[0]}</span>.</h1>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Stat icon={<Flame className="h-4 w-4" />} label="Streak" value={`${data.user.streak} days`} />
            <Stat icon={<Trophy className="h-4 w-4" />} label="XP" value={data.user.xp.toLocaleString()} />
            <button
              onClick={handleLogout}
              className="glass flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-muted-foreground transition hover:text-foreground"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <motion.div whileHover={{ y: -3 }} className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-soft lg:col-span-2">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--gradient-brand)] opacity-25 blur-3xl" />
            <div className="text-xs font-medium text-muted-foreground">Continue learning</div>
            {data.continueLearning ? (
              <>
                <div className="mt-1 text-2xl font-bold">
                  {data.continueLearning.courseTitle}
                  {data.continueLearning.episodeLabel ? ` · ${data.continueLearning.episodeLabel}` : ""}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {data.continueLearning.minutesLeft} minutes left · {data.continueLearning.percentComplete}% complete
                </div>
                <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-[var(--gradient-brand)]"
                    style={{ width: `${data.continueLearning.percentComplete}%` }}
                  />
                </div>
                <button className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[var(--gradient-brand)] px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:scale-[1.02]">
                  <PlayCircle className="h-4 w-4" /> Resume
                </button>
              </>
            ) : (
              <>
                <div className="mt-1 text-2xl font-bold">No course in progress</div>
                <div className="mt-1 text-sm text-muted-foreground">Start a course to see it here.</div>
              </>
            )}
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Weekly progress</div>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-3 h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.week}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                  <Area type="monotone" dataKey="v" stroke="var(--brand)" strokeWidth={2.5} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <Card title="Skill Level" value={data.user.skillLevel} icon={<Sparkles className="h-4 w-4" />} accent="from-[var(--brand)]/25" />
          <Card title="Upcoming Revision" value={`${data.user.upcomingRevisionSets} flashcard sets`} icon={<Clock className="h-4 w-4" />} accent="from-[var(--brand-2)]/25" />
          <Card title="Achievements" value={`${data.user.achievementsUnlocked} unlocked`} icon={<Trophy className="h-4 w-4" />} accent="from-[var(--accent-cyan)]/25" />
        </div>

        <div className="mt-10">
          <h2 className="text-lg font-semibold">Recommended for you</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["Systems Design", "TypeScript Deep Dive", "LLM Fundamentals", "Product Analytics"].map((t) => (
              <motion.div key={t} whileHover={{ y: -4 }} className="rounded-2xl border bg-card p-4 shadow-soft">
                <div className="aspect-video rounded-xl bg-[var(--gradient-brand)] opacity-90" />
                <div className="mt-3 text-sm font-semibold">{t}</div>
                <div className="text-xs text-muted-foreground">42 min · Advanced</div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass flex items-center gap-2 rounded-full px-3.5 py-2 text-sm">
      <span className="text-[var(--brand)]">{icon}</span>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function Card({ title, value, icon, accent }: { title: string; value: string; icon: React.ReactNode; accent: string }) {
  return (
    <motion.div whileHover={{ y: -3 }} className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br ${accent} to-transparent p-6 shadow-soft`}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--gradient-brand)] text-white">{icon}</span>
        {title}
      </div>
      <div className="mt-3 text-2xl font-bold">{value}</div>
    </motion.div>
  );
}
