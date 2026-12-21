import { createFileRoute, Link } from "@tanstack/react-router";
import { LanguageSwitch, rich, useLang, useT } from "../i18n";

/* Privacy policy for ABF Backup, the Foundation's internal backup tool (Google OAuth app, Google Auth Platform › Branding).
   Text from the Backup chat's handoff of 20 Dec 2026; facts must not change without Jansen. Texts: pv_* keys in i18n. */
export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — AidBuddhism Foundation" },
      {
        name: "description",
        content: "Privacy policy of ABF Backup, the internal backup tool of AidBuddhism Foundation.",
      },
    ],
  }),
  component: PrivacyPage,
});

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-1">{children}</p>
    </section>
  );
}

function PrivacyPage() {
  const t = useT();
  const lang = useLang();
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-6">
          <Link to="/" className="font-semibold text-foreground hover:underline">
            AidBuddhism Foundation
          </Link>
          <LanguageSwitch />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10 leading-relaxed text-muted-foreground" lang={lang}>
        {/* Translated into all site languages (Jansen, 20 Dec 2026), without an "English is binding" line. */}
        <h1 className="text-3xl font-bold text-foreground">{t("pv_title")}</h1>
        <p className="mt-2 text-sm">{t("pv_effective")}</p>

        <p className="mt-6">{rich(t("pv_intro"), { name: <strong className="text-foreground">ABF Backup</strong> })}</p>

        <Part title={t("pv_who_t")}>{t("pv_who")}</Part>
        <Part title={t("pv_what_t")}>{t("pv_what")}</Part>
        <Part title={t("pv_not_t")}>{t("pv_not")}</Part>
        <Part title={t("pv_sign_t")}>
          {rich(t("pv_sign"), {
            link: (
              <a className="text-primary underline" href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                https://myaccount.google.com/permissions
              </a>
            ),
          })}
        </Part>
        <Part title={t("pv_policy_t")}>
          {rich(t("pv_policy"), {
            link: (
              <a className="text-primary underline" href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">
                Google API Services User Data Policy
              </a>
            ),
          })}
        </Part>
        <Part title={t("pv_contact_t")}>
          <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
            help@aidbuddhism.com
          </a>{" "}
          · <a className="text-primary underline" href="tel:+14255502950">(425) 550-2950</a>
        </Part>
      </main>

      <footer className="border-t border-border bg-card px-6 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AidBuddhism Foundation · {t("registered")} · EIN 41-3195559
      </footer>
    </div>
  );
}
