import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { Section } from "../components/vmc/info";
import { mailLink, rich, useT } from "../i18n";
import type { Key } from "../i18n/en";

export const Route = createFileRoute("/vmc/about")({
  component: AboutPage,
});

/* About Project (Jansen, 21 Dec 2026): what the course is, who it is for, how to study it. Jansen will add more. */
const parts = ["what", "who", "how", "parts", "lang", "made", "free"] as const;

function AboutPage() {
  const t = useT();
  return (
    <VmcShell>
      <PageTitle title={t("nav_about")}>{t("about_sub")}</PageTitle>
      {parts.map((p) => (
        <Section key={p} id={p} title={t(`about_${p}_h` as Key)}>
          <p>{rich(t(`about_${p}` as Key), { email: mailLink("help@aidbuddhism.com") })}</p>
        </Section>
      ))}
    </VmcShell>
  );
}
