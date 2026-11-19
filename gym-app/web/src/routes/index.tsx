import { MainContent } from "@/components/main-content";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return <MainContent />;
}
