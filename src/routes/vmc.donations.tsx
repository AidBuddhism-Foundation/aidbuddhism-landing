import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { DonationsContent } from "../components/vmc/info";

export const Route = createFileRoute("/vmc/donations")({
  component: () => (
    <VmcShell>
      <PageTitle title="Donors and donations">How to give, every expense of the course, and the full list of donors.</PageTitle>
      <DonationsContent />
    </VmcShell>
  ),
});
