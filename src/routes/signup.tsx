import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign Up — LearnTube AI" },
      { name: "description", content: "Create your LearnTube AI account and start learning." },
      { property: "og:title", content: "Sign Up — LearnTube AI" },
      { property: "og:description", content: "Create your LearnTube AI account and start learning." },
    ],
  }),
  component: () => <AuthPage mode="signup" />,
});
