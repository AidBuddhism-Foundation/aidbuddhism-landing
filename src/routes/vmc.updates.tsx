import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { UpdatesContent } from "../components/vmc/info";
import { useT } from "../i18n";

export const Route = createFileRoute("/vmc/updates")({
  component: UpdatesPage,
});

function UpdatesPage() {
  const t = useT();
  return (
    <VmcShell>
      <PageTitle title={t("nav_updates")}>{t("updates_sub")}</PageTitle>
      <UpdatesContent />
    </VmcShell>
  );
}
