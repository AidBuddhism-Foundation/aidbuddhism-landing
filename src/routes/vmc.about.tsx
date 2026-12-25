import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { mailLink, rich, useT } from "../i18n";
import type { Key } from "../i18n/en";

export const Route = createFileRoute("/vmc/about")({
  component: AboutPage,
});

/* About Project (Jansen, 21 Dec 2026): what the course is, who it is for, how to study it. Jansen will add more. */
const parts = ["what", "who", "how", "parts", "lang", "made", "places", "free"] as const;

function AboutPage() {
  const t = useT();
  return (
    <VmcShell>
      <PageTitle title={t("nav_about")}>{t("about_sub")}</PageTitle>
      <div className="mx-auto max-w-4xl px-6 py-10 sm:py-12">
        {parts.map((p) => (
          <section key={p} id={p} className="mt-9 first:mt-0">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t(`about_${p}_h` as Key)}</h2>
            <p className="mt-3 leading-relaxed text-foreground/90">
              {rich(t(`about_${p}` as Key), { email: mailLink("help@aidbuddhism.com") })}
            </p>
          </section>
        ))}
      </div>
    </VmcShell>
  );
}
