import { Link } from "@tanstack/react-router";
import { Leaf } from "lucide-react";
import { LanguageSwitch, useT } from "../../i18n";
import type { Key } from "../../i18n/en";

const nav: readonly { to: "/vmc" | "/vmc/about" | "/vmc/updates" | "/vmc/donations" | "/vmc/credits"; label: Key }[] = [
  { to: "/vmc", label: "nav_course" },
  { to: "/vmc/about", label: "nav_about" },
  { to: "/vmc/updates", label: "nav_updates" },
  { to: "/vmc/donations", label: "nav_donations" },
  { to: "/vmc/credits", label: "nav_credits" },
];

export function VmcShell({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="truncate text-base font-semibold leading-tight">AidBuddhism Foundation</p>
          </Link>
          <LanguageSwitch />
        </div>
        <nav aria-label={t("vmc")} className="mx-auto max-w-6xl overflow-x-auto px-2 [scrollbar-width:none] sm:px-4">
          <ul className="flex gap-1 whitespace-nowrap pb-2 text-sm">
            {nav.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  activeOptions={{ exact: true }}
                  className="inline-flex min-h-10 items-center rounded-full px-3.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" }}
                >
                  {t(n.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted-foreground">
        AidBuddhism Foundation · {t("registered")} · EIN 41-3195559 ·{" "}
        <a className="underline" href="mailto:help@aidbuddhism.com">
          help@aidbuddhism.com
        </a>
      </footer>
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  const t = useT();
  return (
    <section className="bg-primary px-6 py-10 text-primary-foreground">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-medium uppercase tracking-widest text-primary-foreground/70">{t("vmc")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-primary-foreground/85">{children}</div>}
      </div>
    </section>
  );
}
