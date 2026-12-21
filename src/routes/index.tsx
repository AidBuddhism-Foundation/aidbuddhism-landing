import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mail,
  Phone,
  MapPin,
  BadgeCheck,
  BookOpen,
  Users,
  Globe,
  Heart,
  Leaf,
} from "lucide-react";
import { AiNote, LanguageSwitch, useT } from "../i18n";
import type { Key } from "../i18n/en";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AidBuddhism Foundation — Official Verification" },
      {
        name: "description",
        content:
          "Official organizational verification for AidBuddhism Foundation, a registered 501(c)(3) nonprofit providing Theravāda Buddhist education and counseling.",
      },
      { property: "og:title", content: "AidBuddhism Foundation — Official Verification" },
      {
        property: "og:description",
        content:
          "Official organizational verification for AidBuddhism Foundation, a registered 501(c)(3) nonprofit providing Theravāda Buddhist education and counseling.",
      },
    ],
  }),
  component: Index,
});

/* Texts are in src/i18n; `kind` marks the email and phone rows that become links. */
const verificationDetails: { label: Key; value: string | Key; kind?: "email" | "phone" | "text" }[] = [
  { label: "home_legal_status", value: "home_legal_status_value", kind: "text" },
  { label: "home_ein", value: "41-3195559" },
  { label: "home_address", value: "522 W Riverside Ave, Spokane, WA 99201" },
  { label: "home_email", value: "help@aidbuddhism.com", kind: "email" },
  { label: "home_phone", value: "(425) 550-2950", kind: "phone" },
];

const activities: { icon: typeof BookOpen; title: Key; description: Key }[] = [
  { icon: BookOpen, title: "act1_title", description: "act1_text" },
  { icon: Users, title: "act2_title", description: "act2_text" },
  { icon: Heart, title: "act3_title", description: "act3_text" },
  { icon: Globe, title: "act4_title", description: "act4_text" },
];

const directors: { name: string; role: Key }[] = [
  { name: "Jan Šťovíček", role: "role_president" },
  { name: "Yoe Thu", role: "role_secretary" },
  { name: "Shwe Zin", role: "role_treasurer" },
];

function Index() {
  const t = useT();
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("home_verification_page")}</p>
              <p className="text-lg font-semibold leading-tight">AidBuddhism Foundation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
          <LanguageSwitch />
          <Link
            to="/vmc"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("vmc")}
          </Link>
          </div>
        </div>
        <AiNote />
      </header>

      <main>
        {/* Hero / Verification Banner */}
        <section className="relative overflow-hidden bg-primary px-6 py-16 text-primary-foreground sm:py-20">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary-foreground blur-3xl" />
            <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary-foreground blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("home_verified")}</span>
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              AidBuddhism Foundation
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-primary-foreground/80">
              {t("home_tagline")}
            </p>
          </div>
        </section>

        {/* Official Information */}
        <section className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {t("home_official")}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {t("home_official_sub")}
            </p>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              {verificationDetails.map((item) => (
                <div key={item.label} className="rounded-xl bg-muted/50 p-5">
                  <dt className="text-sm font-medium text-muted-foreground">{t(item.label)}</dt>
                  <dd className="mt-1 text-base font-semibold text-foreground">
                    {item.kind === "email" ? (
                      <a
                        href={`mailto:${item.value}`}
                        className="underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                      >
                        {item.value}
                      </a>
                    ) : item.kind === "phone" ? (
                      <a
                        href={`tel:${item.value.replace(/\D/g, "")}`}
                        className="underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                      >
                        {item.value}
                      </a>
                    ) : item.kind === "text" ? (
                      t(item.value as Key)
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Mission & Purpose */}
        <section className="bg-secondary/50 px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t("home_mission")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              {t("home_mission_text")}
            </p>
          </div>
        </section>

        {/* Core Activities */}
        <section className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            {t("home_core")}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
            {t("home_core_sub")}
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {activities.map((activity) => (
              <div
                key={activity.title}
                className="group rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <activity.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{t(activity.title)}</h3>
                <p className="mt-2 text-muted-foreground">{t(activity.description)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Public Benefit */}
        <section className="bg-primary px-6 py-16 text-primary-foreground sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight">{t("home_benefit")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-primary-foreground/85">
              {t("home_benefit_text")}
            </p>
          </div>
        </section>

        {/* Board of Directors */}
        <section className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            {t("home_board")}
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {directors.map((director) => (
              <div
                key={director.name}
                className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <span className="text-lg font-bold">
                    {director.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">{director.name}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{t(director.role)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="border-t border-border bg-secondary/50 px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t("home_contact")}</h2>
            <p className="mt-3 text-muted-foreground">
              {t("home_contact_sub")}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="mailto:help@aidbuddhism.com"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
              >
                <Mail className="h-5 w-5" aria-hidden="true" />
                help@aidbuddhism.com
              </a>
              <a
                href="tel:4255502950"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent sm:w-auto"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                (425) 550-2950
              </a>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>522 W Riverside Ave, Spokane, WA 99201</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-8">
        <div className="mx-auto max-w-5xl text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} AidBuddhism Foundation. {t("all_rights")}</p>
          <p className="mt-2">
            {t("registered")} · EIN 41-3195559
          </p>
          <p className="mt-4">
            <Link
              to="/privacy"
              className="inline-flex min-h-10 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              {t("privacy_policy")}
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
