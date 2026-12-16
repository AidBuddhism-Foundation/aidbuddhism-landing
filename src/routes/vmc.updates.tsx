import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { UpdatesContent } from "../components/vmc/info";

export const Route = createFileRoute("/vmc/updates")({
  component: () => (
    <VmcShell>
      <PageTitle title="Updates and news">Where the course stands, the dates, the work being done now, and its history.</PageTitle>
      <UpdatesContent />
    </VmcShell>
  ),
});
