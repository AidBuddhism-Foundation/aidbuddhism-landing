import { createFileRoute, Outlet } from "@tanstack/react-router";

const TITLE = "Video Meditation Course — AidBuddhism Foundation";
const DESCRIPTION =
  "A free course of 25 lectures on Theravāda meditation in the Burmese tradition, in many languages: lecture texts, videos, notes, progress, donations and donors.";

export const Route = createFileRoute("/vmc")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: () => <Outlet />,
});
