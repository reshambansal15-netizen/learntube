import { motion } from "framer-motion";
import {
  FileText, Layers, Network, Sparkles, CalendarClock, Briefcase,
  GitGraph, MessagesSquare, Wrench, LineChart, Brain,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

function parseFlashcardsFromSummary(summary: string | null) {
  if (!summary) return [];

  const normalized = summary.replace(/\r/g, "");
  const flashcardsSectionMatch = normalized.match(/(?:^|\n)\s*(?:\d+[.)]\s*)?Flashcards\s*:\s*([\s\S]*?)(?=\n\s*(?:\d+[.)]\s*)?(?:Mind map|Four quiz questions)\b|$)/i);
  const section = flashcardsSectionMatch?.[1] ?? normalized;

  const cards: Array<{ question: string; answer: string }> = [];
  const lines = section
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  let current: { question?: string; answer?: string } | null = null;

  lines.forEach((line) => {
    const cleanLine = line.replace(/^[-*•]\s*/, "").replace(/^\d+[.)]\s*/, "");

    if (/^(question|q)\s*[:\-]/i.test(cleanLine) || /\?/.test(cleanLine)) {
      if (current?.question && current.answer) {
        cards.push({ question: current.question, answer: current.answer });
      }
      current = { question: cleanLine.replace(/^(question|q)\s*[:\-]\s*/i, "").trim(), answer: "" };
      return;
    }

    if (/^(answer|a)\s*[:\-]/i.test(cleanLine)) {
      if (current) {
        current.answer = cleanLine.replace(/^(answer|a)\s*[:\-]\s*/i, "").trim();
      }
      return;
    }

    if (current && !current.answer && cleanLine) {
      current.answer = cleanLine;
    }
  });

  if (current?.question) {
    cards.push({ question: current.question, answer: current.answer ?? "" });
  }

  return cards.filter((card) => card.question && card.answer);
}

function parseMindMapFromSummary(summary: string | null) {
  if (!summary) return [];

  const normalized = summary.replace(/\r/g, "");
  const mindMapSectionMatch = normalized.match(/(?:^|\n)\s*(?:\d+[.)]\s*)?Mind map\s*:\s*([\s\S]*?)(?=\n\s*(?:\d+[.)]\s*)?Four quiz questions\b|$)/i);
  const section = mindMapSectionMatch?.[1] ?? normalized;

  const lines = section
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^\s*(?:\d+[.)]\s*)?Mind map:/i.test(line));

  const nodes = lines
    .map((line) => line.replace(/^[-*•]\s*/, "").replace(/^\d+[.)]\s*/, ""))
    .map((line) => line.replace(/\s*(?:->|→|—|–|:| - )\s*/, "::"))
    .filter(Boolean)
    .slice(0, 10);

  return nodes.map((node) => {
    const [parent, child] = node.split("::").map((part) => part.trim()).filter(Boolean);
    return {
      parent: parent ?? node,
      child: child ?? node,
    };
  }).filter((node) => node.parent && node.child);
}

function parseQuizFromSummary(summary: string | null) {
  if (!summary) return [];

  const normalized = summary.replace(/\r/g, "");
  const quizSectionMatch = normalized.match(/Four quiz questions and answers[^\n]*\n([\s\S]*?)(?:\n\n|$)/i);
  const section = quizSectionMatch?.[1] ?? normalized;

  const lines = section
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^Four quiz questions/i.test(line));

  const questions: Array<{ question: string; answer: string }> = [];
  let current: { question?: string; answer?: string } | null = null;

  lines.forEach((line) => {
    const cleanLine = line.replace(/^[-*•]\s*/, "").replace(/^\d+[.)]\s*/, "");

    if (/^question\s*[:\-]/i.test(cleanLine) || /\?/.test(cleanLine)) {
      if (current?.question && current.answer) {
        questions.push({ question: current.question, answer: current.answer });
      }
      current = { question: cleanLine.replace(/^question\s*[:\-]\s*/i, "").trim(), answer: "" };
      return;
    }

    if (/^answer\s*[:\-]/i.test(cleanLine)) {
      if (current) {
        current.answer = cleanLine.replace(/^answer\s*[:\-]\s*/i, "").trim();
      }
      return;
    }

    if (current && !current.answer && cleanLine) {
      current.answer = cleanLine;
    }
  });

  if (current?.question) {
    questions.push({ question: current.question, answer: current.answer ?? "" });
  }

  return questions.filter((item) => item.question && item.answer);
}

function parseScheduleFromSummary(summary: string | null) {
  if (!summary) return [];

  const normalized = summary.replace(/\r/g, "");
  const sections = normalized.split(/\n\n+/);
  const tasks = sections
    .map((section) => section.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((section, index) => ({
      day: `Day ${index + 1}`,
      task: section.replace(/^\d+[.)]\s*/, "").split("\n")[0].slice(0, 90),
    }));

  return tasks;
}

function parseCareerInsightsFromSummary(summary: string | null) {
  if (!summary) return [];

  const normalized = summary.replace(/\r/g, "");
  const candidateLines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const careers = candidateLines
    .filter((line) => /role|career|job|skill|industry|developer|analyst|engineer|designer|manager/i.test(line))
    .slice(0, 5)
    .map((line) => ({ role: line.replace(/^[-*•]\s*/, ""), why: "Aligned with the ideas in this video" }));

  return careers.length > 0 ? careers : [{ role: "Growth-focused role", why: "Build skills around the concepts in this video" }];
}

function parseSummaryHighlights(summary: string | null, pattern: RegExp, fallback: string) {
  if (!summary) return [fallback];

  const highlights = summary
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.replace(/^[-*â€¢]\s*/, "").replace(/^\d+[.)]\s*/, "").trim())
    .filter((line) => line.length > 12 && pattern.test(line))
    .slice(0, 3);

  return highlights.length > 0 ? highlights : [fallback];
}

export function Features({ generatedNotes }: { generatedNotes: string | null }) {
  const flashcards = parseFlashcardsFromSummary(generatedNotes);
  const mindMap = parseMindMapFromSummary(generatedNotes);
  const quiz = parseQuizFromSummary(generatedNotes);
  const schedule = parseScheduleFromSummary(generatedNotes);
  const careers = parseCareerInsightsFromSummary(generatedNotes);
  const concepts = parseSummaryHighlights(generatedNotes, /concept|principle|framework|system|model|architecture/i, "Core concepts will appear after you generate a learning pack.");
  const tutorPrompts = parseSummaryHighlights(generatedNotes, /why|how|what|example|important|learn/i, "Ask the AI tutor about any idea from this video.");
  const projects = parseSummaryHighlights(generatedNotes, /project|build|implement|practice|application|use/i, "A practical project will be suggested from this video's ideas.");
  const analytics = parseSummaryHighlights(generatedNotes, /summary|section|key|main|takeaway|concept/i, "Your learning analytics will appear after processing a video.");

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
        {features.map((f, i) => {
          const isNotesCard = f.title === "AI Smart Notes";
          const isFlashcardsCard = f.title === "Flashcards";
          const isMindMapsCard = f.title === "Mind Maps";
          const isQuizCard = f.title === "Adaptive Quiz";
          const isSchedulerCard = f.title === "Revision Scheduler";
          const isCareerCard = f.title === "Career Insights";
          const isKnowledgeGraphCard = f.title === "Knowledge Graph";
          const isTutorCard = f.title === "AI Tutor Chat";
          const isProjectCard = f.title === "Project Generator";
          const isAnalyticsCard = f.title === "Progress Analytics";
          const notesPreview = generatedNotes?.trim();

          const cardContent = (
            <>
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--gradient-brand)] opacity-0 blur-3xl transition-opacity group-hover:opacity-20" />
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--gradient-brand)] text-white shadow-glow">
                <f.icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{f.title}</h3>
              {isNotesCard && notesPreview ? (
                <div className="mt-2 max-h-44 overflow-y-auto rounded-2xl border border-border/60 bg-background/60 p-3">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">{notesPreview}</p>
                </div>
              ) : isFlashcardsCard ? (
                <div className="mt-3 space-y-3">
                  {flashcards.length > 0 ? (
                    <>
                      <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                        {flashcards.slice(0, 3).map((card, index) => (
                          <div key={`${card.question}-${index}`} className="rounded-2xl border border-[var(--brand)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--brand)_12%,transparent)] via-background to-[color-mix(in_oklab,var(--accent-cyan)_8%,transparent)] p-3 shadow-inner">
                            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">Card {index + 1}</div>
                            <p className="mt-1.5 text-sm font-semibold text-foreground">{card.question}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{card.answer}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-[color-mix(in_oklab,var(--brand)_10%,transparent)] px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{flashcards.length} cards ready</span>
                        <span className="text-[var(--brand)]">Open all →</span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-background/50 p-3 text-sm text-muted-foreground">
                      Generate a video summary to unlock flashcards.
                    </div>
                  )}
                </div>
              ) : isMindMapsCard ? (
                <div className="mt-3 space-y-3">
                  {mindMap.length > 0 ? (
                    <>
                      <div className="rounded-[20px] border border-[var(--accent-cyan)]/20 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_55%),linear-gradient(135deg,rgba(120,119,198,0.12),transparent_70%)] p-3 shadow-inner">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-cyan)]">Mind map</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {mindMap.slice(0, 3).map((node, index) => (
                            <div key={`${node.parent}-${index}`} className="rounded-xl border border-white/20 bg-background/70 px-2.5 py-1.5 text-xs">
                              <span className="font-semibold text-foreground">{node.parent}</span>
                              <span className="mx-1.5 text-[var(--accent-cyan)]">→</span>
                              <span className="text-muted-foreground">{node.child}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{mindMap.length} branches</span>
                        <span className="text-[var(--accent-cyan)]">Open map →</span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-background/50 p-3 text-sm text-muted-foreground">
                      Generate a video summary to unlock a mind map.
                    </div>
                  )}
                </div>
              ) : isQuizCard ? (
                <div className="mt-3 space-y-3">
                  {quiz.length > 0 ? (
                    <>
                      <div className="rounded-[20px] border border-[var(--brand)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--brand)_18%,transparent)] via-background to-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] p-3 shadow-inner">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--brand)]">Quiz preview</div>
                        <p className="mt-2 text-sm font-semibold text-foreground">{quiz[0].question}</p>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-[color-mix(in_oklab,var(--brand)_10%,transparent)] px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{quiz.length} questions</span>
                        <span className="text-[var(--brand)]">Start quiz →</span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-background/50 p-3 text-sm text-muted-foreground">
                      Generate a video summary to unlock quiz questions.
                    </div>
                  )}
                </div>
              ) : isSchedulerCard ? (
                <div className="mt-3 space-y-3">
                  {schedule.length > 0 ? (
                    <>
                      <div className="rounded-[20px] border border-[var(--warning)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--warning)_18%,transparent)] via-background to-[color-mix(in_oklab,var(--brand-2)_12%,transparent)] p-3 shadow-inner">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--warning)]">Revision plan</div>
                        <p className="mt-2 text-sm font-semibold text-foreground">{schedule[0].task}</p>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{schedule.length} study steps</span>
                        <span className="text-[var(--warning)]">Open schedule →</span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-background/50 p-3 text-sm text-muted-foreground">
                      Generate a video summary to build a review plan.
                    </div>
                  )}
                </div>
              ) : isCareerCard ? (
                <div className="mt-3 space-y-3">
                  {careers.length > 0 ? (
                    <>
                      <div className="rounded-[20px] border border-[var(--success)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--success)_16%,transparent)] via-background to-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] p-3 shadow-inner">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--success)]">Career paths</div>
                        <p className="mt-2 text-sm font-semibold text-foreground">{careers[0].role}</p>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-[color-mix(in_oklab,var(--success)_12%,transparent)] px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{careers.length} opportunities</span>
                        <span className="text-[var(--success)]">Explore careers →</span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-background/50 p-3 text-sm text-muted-foreground">
                      Generate a video summary to unlock career insights.
                    </div>
                  )}
                </div>
              ) : isKnowledgeGraphCard ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-[20px] border border-[var(--accent-cyan)]/20 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.2),transparent_55%),linear-gradient(135deg,rgba(120,119,198,0.12),transparent_70%)] p-3 shadow-inner">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-cyan)]">Connected concepts</div>
                    <div className="mt-2 space-y-1.5">
                      {concepts.map((concept) => <p key={concept} className="text-sm font-medium text-foreground">{concept}</p>)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] px-3 py-2 text-sm font-medium text-foreground">{concepts.length} learning nodes discovered</div>
                </div>
              ) : isTutorCard ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-[20px] border border-[var(--brand)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--brand)_18%,transparent)] via-background to-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] p-3 shadow-inner">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--brand)]">Try asking</div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{tutorPrompts[0]}</p>
                  </div>
                  <div className="rounded-2xl bg-[color-mix(in_oklab,var(--brand)_10%,transparent)] px-3 py-2 text-sm font-medium text-foreground">{tutorPrompts.length} conversation starters ready</div>
                </div>
              ) : isProjectCard ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-[20px] border border-[var(--warning)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--warning)_18%,transparent)] via-background to-[color-mix(in_oklab,var(--brand-2)_12%,transparent)] p-3 shadow-inner">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--warning)]">Project brief</div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{projects[0]}</p>
                  </div>
                  <div className="rounded-2xl bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] px-3 py-2 text-sm font-medium text-foreground">Hands-on practice based on this video</div>
                </div>
              ) : isAnalyticsCard ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-[20px] border border-[var(--success)]/20 bg-gradient-to-br from-[color-mix(in_oklab,var(--success)_16%,transparent)] via-background to-[color-mix(in_oklab,var(--accent-cyan)_12%,transparent)] p-3 shadow-inner">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--success)]">Learning snapshot</div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{analytics[0]}</p>
                  </div>
                  <div className="rounded-2xl bg-[color-mix(in_oklab,var(--success)_12%,transparent)] px-3 py-2 text-sm font-medium text-foreground">{analytics.length} progress signals detected</div>
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
              )}
            </>
          );

          if (isFlashcardsCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[78vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(120,119,198,0.2),transparent_40%),linear-gradient(135deg,rgba(56,189,248,0.12),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">Flashcards from this video</DialogTitle>
                      <DialogDescription>
                        Review the key ideas generated from the latest summary in a polished study gallery.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {flashcards.length > 0 ? (
                        flashcards.map((card, index) => (
                          <div
                            key={`${card.question}-${index}`}
                            className="rounded-[24px] border border-border/60 bg-background/80 p-4 shadow-soft"
                          >
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--gradient-brand)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                              <Brain className="h-3.5 w-3.5" />
                              Card {index + 1}
                            </div>
                            <div className="rounded-2xl bg-[color-mix(in_oklab,var(--brand)_10%,transparent)] p-4">
                              <p className="text-sm font-semibold text-foreground">{card.question}</p>
                              <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.answer}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[24px] border border-dashed border-border/60 bg-background/70 p-6 text-sm text-muted-foreground md:col-span-2">
                          Generate a video summary to populate this flashcard gallery.
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          if (isNotesCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[82vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(120,119,198,0.2),transparent_40%),linear-gradient(135deg,rgba(56,189,248,0.12),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">AI Smart Notes</DialogTitle>
                      <DialogDescription>
                        Read the complete structured learning notes generated from this video.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-6 rounded-[24px] border border-border/60 bg-background/80 p-5 shadow-soft">
                      {notesPreview ? (
                        <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">{notesPreview}</p>
                      ) : (
                        <p className="text-sm text-muted-foreground">Generate a video summary to populate your smart notes.</p>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          if (isMindMapsCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[78vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_35%),linear-gradient(135deg,rgba(168,85,247,0.15),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">Mind map from this video</DialogTitle>
                      <DialogDescription>
                        Explore the main concepts and supporting branches generated from the latest summary.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 rounded-[24px] border border-border/60 bg-background/80 p-5 shadow-soft">
                      {mindMap.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2">
                          {mindMap.map((node, index) => (
                            <div
                              key={`${node.parent}-${index}`}
                              className="rounded-[20px] border border-[var(--accent-cyan)]/20 bg-[linear-gradient(135deg,rgba(56,189,248,0.12),rgba(168,85,247,0.12))] p-4"
                            >
                              <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-cyan)]">
                                Branch {index + 1}
                              </div>
                              <p className="mt-2 text-sm font-semibold text-foreground">{node.parent}</p>
                              <p className="mt-2 text-sm leading-6 text-muted-foreground">{node.child}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-[20px] border border-dashed border-border/60 bg-background/70 p-6 text-sm text-muted-foreground">
                          Generate a video summary to populate this mind map.
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          if (isQuizCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[78vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.18),transparent_35%),linear-gradient(135deg,rgba(56,189,248,0.15),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">Adaptive quiz</DialogTitle>
                      <DialogDescription>
                        Practice questions tailored around the ideas from the latest video summary.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {quiz.length > 0 ? (
                        quiz.map((item, index) => (
                          <div key={`${item.question}-${index}`} className="rounded-[24px] border border-border/60 bg-background/80 p-4 shadow-soft">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                              Q{index + 1}
                            </div>
                            <p className="text-sm font-semibold text-foreground">{item.question}</p>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.answer}</p>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[24px] border border-dashed border-border/60 bg-background/70 p-6 text-sm text-muted-foreground md:col-span-2">
                          Generate a video summary to populate quiz questions.
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          if (isSchedulerCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[78vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.18),transparent_35%),linear-gradient(135deg,rgba(56,189,248,0.15),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">Revision schedule</DialogTitle>
                      <DialogDescription>
                        Review a step-by-step plan to revisit the main ideas from the video over time.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {schedule.length > 0 ? (
                        schedule.map((item, index) => (
                          <div key={`${item.day}-${index}`} className="rounded-[24px] border border-border/60 bg-background/80 p-4 shadow-soft">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--warning)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                              {item.day}
                            </div>
                            <p className="text-sm font-semibold text-foreground">{item.task}</p>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[24px] border border-dashed border-border/60 bg-background/70 p-6 text-sm text-muted-foreground md:col-span-2">
                          Generate a video summary to build this review schedule.
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          if (isCareerCard) {
            return (
              <Dialog key={f.title}>
                <DialogTrigger asChild>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group relative overflow-hidden rounded-3xl border bg-card p-6 text-left shadow-soft transition"
                  >
                    {cardContent}
                  </motion.button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl overflow-hidden border-0 bg-background/95 p-0 sm:rounded-[28px]">
                  <div className="max-h-[78vh] overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_35%),linear-gradient(135deg,rgba(56,189,248,0.15),transparent_60%)] p-6">
                    <DialogHeader className="text-left">
                      <DialogTitle className="text-2xl font-semibold">Career insights</DialogTitle>
                      <DialogDescription>
                        Discover roles and skills that connect with the ideas in the latest video.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {careers.length > 0 ? (
                        careers.map((career, index) => (
                          <div key={`${career.role}-${index}`} className="rounded-[24px] border border-border/60 bg-background/80 p-4 shadow-soft">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--success)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
                              Path {index + 1}
                            </div>
                            <p className="text-sm font-semibold text-foreground">{career.role}</p>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{career.why}</p>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-[24px] border border-dashed border-border/60 bg-background/70 p-6 text-sm text-muted-foreground md:col-span-2">
                          Generate a video summary to unlock career insights.
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          }

          return (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-3xl border bg-card p-6 shadow-soft transition"
            >
              {cardContent}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
