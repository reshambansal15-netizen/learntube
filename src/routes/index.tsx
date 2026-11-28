import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Stats } from "@/components/site/Stats";
import { Features } from "@/components/site/Features";
import { HowItWorks } from "@/components/site/HowItWorks";
import { PricingPreview } from "@/components/site/PricingPreview";
import { CTA } from "@/components/site/CTA";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LearnTube AI — Learn Smarter, Not Harder" },
      { name: "description", content: "Turn any YouTube video into notes, flashcards, mind maps, quizzes & career skills — instantly, with AI." },
      { property: "og:title", content: "LearnTube AI — Learn Smarter, Not Harder" },
      { property: "og:description", content: "Turn any YouTube video into notes, flashcards, mind maps, quizzes & career skills — instantly, with AI." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [generatedNotes, setGeneratedNotes] = useState<string | null>(null);

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main>
        <Hero generatedNotes={generatedNotes} onNotesGenerated={setGeneratedNotes} />
        <Stats />
        <Features generatedNotes={generatedNotes} />
        <HowItWorks />
        <PricingPreview />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
