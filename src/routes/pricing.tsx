import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { PricingPreview } from "@/components/site/PricingPreview";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — LearnTube AI" },
      { name: "description", content: "Simple pricing for serious learners. Free, Pro, and Teams plans." },
      { property: "og:title", content: "Pricing — LearnTube AI" },
      { property: "og:description", content: "Simple pricing for serious learners. Free, Pro, and Teams plans." },
    ],
  }),
  component: () => (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-28"><PricingPreview /></div>
      <Footer />
    </div>
  ),
});
