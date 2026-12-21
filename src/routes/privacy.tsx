import { createFileRoute, Link } from "@tanstack/react-router";
import { LanguageSwitch, useLang, useT } from "../i18n";

/* Privacy policy for ABF Backup, the Foundation's internal backup tool (Google OAuth app, Google Auth Platform › Branding).
   Text from the Backup chat's handoff of 20 Dec 2026; facts must not change without Jansen. */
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

      <main className="mx-auto max-w-3xl px-6 py-10 leading-relaxed text-muted-foreground" lang="en">
        {lang !== "en" && <p className="mb-4 rounded-lg bg-secondary px-3 py-2 text-sm" lang={lang}>{t("privacy_english_only")}</p>}
        <h1 className="text-3xl font-bold text-foreground">Privacy Policy: ABF Backup</h1>
        <p className="mt-2 text-sm">Effective 20 December 2026</p>

        <p className="mt-6">
          AidBuddhism Foundation (EIN 41-3195559, 522 W Riverside Ave, Spokane, WA 99201) uses a small internal tool
          called <strong className="text-foreground">ABF Backup</strong> to keep safe copies of its own files.
        </p>

        <Part title="Who uses it">
          Only the Foundation&apos;s own team uses ABF Backup, on the Foundation&apos;s own computer. It is not offered to
          the public, and no one outside the Foundation signs in to it.
        </Part>

        <Part title="What it does with Google data">
          With the Google Drive permission it is given, ABF Backup uploads copies of files from the Foundation&apos;s
          computer to Google Drive accounts that the Foundation and its President own. It also keeps those copies up to
          date and removes outdated copies. It reads Drive only to compare those backup copies with the files on the
          computer.
        </Part>

        <Part title="What we do not do">
          We do not sell, share, rent or transfer Google user data to anyone. We do not use it for advertising, and we do
          not use it to train artificial intelligence models. No Google data is sent to the Foundation&apos;s servers or
          to any other service; the copies stay in the owners&apos; own Google Drive.
        </Part>

        <Part title="Where sign-in information is kept">
          The sign-in token that Google issues is stored only on the Foundation&apos;s computer. Access can be removed at
          any time at{" "}
          <a className="text-primary underline" href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
            https://myaccount.google.com/permissions
          </a>
          .
        </Part>

        <Part title="Google API Services User Data Policy">
          ABF Backup&apos;s use and transfer of information received from Google APIs adheres to the{" "}
          <a
            className="text-primary underline"
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </Part>

        <Part title="Contact">
          <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
            help@aidbuddhism.com
          </a>{" "}
          · <a className="text-primary underline" href="tel:+14255502950">(425) 550-2950</a>
        </Part>
      </main>

      <footer className="border-t border-border bg-card px-6 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AidBuddhism Foundation · Registered 501(c)(3) nonprofit organization · EIN
        41-3195559
      </footer>
    </div>
  );
}
