import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { DonationsContent } from "../components/vmc/info";
import { useT } from "../i18n";

export const Route = createFileRoute("/vmc/donations")({
  component: DonationsPage,
});

function DonationsPage() {
  const t = useT();
  return (
    <VmcShell>
      <PageTitle title={t("nav_donations")}>{t("donations_sub")}</PageTitle>
      <DonationsContent />
    </VmcShell>
  );
}
