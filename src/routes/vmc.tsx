import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, HandHeart, Leaf, ShieldAlert, Search } from "lucide-react";
import { donations2018to2020, donations2025Vietnam } from "../data/vmcDonors";

const TITLE = "Video Meditation Course — AidBuddhism Foundation";
const DESCRIPTION =
  "A free course of 25 lectures on Theravāda meditation in the Burmese tradition. Progress, deadlines, donations and the full list of donors.";

export const Route = createFileRoute("/vmc")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: VmcPage,
});

const UPDATED = "14 December 2026";
const mm = "font-['Myanmar_Text','Padauk','Noto_Sans_Myanmar',sans-serif]";

const lectures = [
  { range: "Lectures 1 to 4", state: "Finished and published on YouTube: five videos, almost two hours." },
  {
    range: "Lectures 5 to 10",
    state:
      "Written and filmed: 13 videos, 4 hours 45 minutes. Some pictures, animations and better sound are being added now.",
  },
  { range: "Lectures 11 to 25", state: "To be written and made into videos during 2027." },
  {
    range: "Texts and translations",
    state:
      "Lectures 1 to 10 are written in English (about 93,000 words). They are translated completely or partly into 19 languages; Burmese is complete.",
  },
];

const work = [
  { what: "Finishing video 5A as the pattern for the other videos", when: "December 2026 to January 2027" },
  { what: "This course website, with the history and the full list of donors", when: "Now" },
  {
    what: "A computer reads 9,132 Burmese Dhamma books (about 2.24 million pages) so that they can be searched",
    when: "Until about the end of February 2027",
  },
  { what: "Finishing videos 5B to 10B", when: "January to March 2027" },
  { what: "Writing lectures 11 to 25", when: "February to September 2027" },
  { what: "Videos of lectures 11 to 25", when: "March to October 2027" },
];

const dates = [
  { date: "30 June 2027", note: "Earliest, if every step goes well the first time" },
  { date: "31 October 2027", note: "Present estimate" },
  { date: "31 December 2027", note: "Final date for all 25 lectures" },
];

const history = [
  {
    when: "2018 to 2020",
    text: "Lectures 1 to 10 were written and translated. Filming, studio sound recording, drawings, paintings and animations were paid for by donors in Myanmar and many other countries: 326 donations, about 129 million kyat (roughly USD 90,000 at the exchange rates of that time). Lectures 1 to 4 were finished and published on YouTube.",
  },
  {
    when: "June to August 2025",
    text: "Sixteen donors in Vietnam gave 27,900,000 VND through Ms. Duong Thao for a Tipiṭaka search project of AidBuddhism Foundation.",
  },
  {
    when: "December 2025 to February 2026",
    text: "AidBuddhism Foundation received its tax number and its recognition as a 501(c)(3) charity in the USA.",
  },
  {
    when: "April 2026",
    text: "The Vietnamese donations reached the Foundation as USD 1,101.21.",
  },
  {
    when: "December 2026",
    text: "The Vietnamese donors were asked to let their gift be used for this course, because the original project is now done well by others. Work on the course started again: the old recordings were rescued from a failing disk, and the reading of the Burmese books began.",
  },
];

function formatNumber(n: number) {
  return n.toLocaleString("en-US");
}

function LectureDots() {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2.5" aria-hidden="true">
        {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => (
          <div
            key={n}
            className={
              "flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary text-sm font-semibold " +
              (n <= 4
                ? "bg-primary text-primary-foreground"
                : n <= 10
                  ? "bg-primary/25 text-foreground"
                  : "text-primary")
            }
          >
            {n}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-primary bg-primary" />
          Published on YouTube
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-primary bg-primary/25" />
          Filmed, being finished
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-primary" />
          In 2027
        </span>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-4xl px-6 py-10 sm:py-12">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function OldDonorTable() {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? donations2018to2020.filter((d) => d.name.toLowerCase().includes(q)) : donations2018to2020;
  }, [query]);
  const total = donations2018to2020.reduce((s, d) => s + d.kyat, 0);
  const totalUsd = donations2018to2020.reduce((s, d) => s + d.usd, 0);
  return (
    <div>
      <label className="relative block max-w-sm">
        <span className="sr-only">Search a name</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a name · နာမည်ရှာရန်"
          className="w-full rounded-md border border-input bg-card py-2 pl-9 pr-3 text-sm"
        />
      </label>
      <p className="mt-2 text-sm text-muted-foreground">
        Showing {rows.length} of {donations2018to2020.length} donations.
      </p>
      <div className="mt-3 max-h-[36rem] overflow-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-primary text-primary-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Date</th>
              <th className="px-3 py-2 font-medium">Donor</th>
              <th className="px-3 py-2 text-right font-medium">Original amount</th>
              <th className="px-3 py-2 text-right font-medium">Kyat</th>
              <th className="px-3 py-2 text-right font-medium">≈ USD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => (
              <tr key={i} className="border-b border-border/70 align-top odd:bg-card even:bg-muted/40">
                <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">{d.date || "—"}</td>
                <td className={`px-3 py-1.5 ${mm}`}>{d.name}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right">{d.original}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{formatNumber(d.kyat)}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{formatNumber(d.usd)}</td>
              </tr>
            ))}
          </tbody>
          {!query && (
            <tfoot>
              <tr className="bg-secondary font-semibold">
                <td className="px-3 py-2" colSpan={3}>
                  Total, March 2018 to November 2020
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(total)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(totalUsd)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function VmcPage() {
  const vnTotal = donations2025Vietnam.reduce((s, d) => s + d.vnd, 0);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-lg font-semibold leading-tight">AidBuddhism Foundation</p>
          </Link>
          <Link to="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Home
          </Link>
        </div>
      </header>

      <main>
        <section className="bg-primary px-6 py-14 text-primary-foreground sm:py-16">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm font-medium uppercase tracking-widest text-primary-foreground/70">
              A free Dhamma project of AidBuddhism Foundation
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Video Meditation Course</h1>
            <p className={`mt-3 text-2xl leading-loose sm:text-3xl ${mm}`} lang="my">
              ဗီဒီယို ကမ္မဋ္ဌာန်း သင်တန်း
            </p>
            <p className="mt-5 max-w-2xl text-lg text-primary-foreground/85">
              25 lectures on Theravāda meditation in the Burmese tradition, from the very first steps to jhāna,
              insight and Enlightenment. Taught by Hsaya Jansen (Jan Stovicek), who was a Buddhist monk in the
              Burmese tradition for 15 years.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-sm font-medium">
              <CalendarDays className="h-4 w-4" aria-hidden="true" /> All 25 lectures by 31 December 2027
            </p>
          </div>
        </section>

        <Section title="Where the course stands">
          <p className="text-sm text-muted-foreground">Last updated {UPDATED}.</p>
          <LectureDots />
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <tbody>
                {lectures.map((l) => (
                  <tr key={l.range} className="border-b border-border/70 align-top last:border-0">
                    <th className="w-1/3 bg-muted/40 px-4 py-3 font-semibold">{l.range}</th>
                    <td className="px-4 py-3">{l.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Dates">
          <div className="grid gap-3 sm:grid-cols-3">
            {dates.map((d, i) => (
              <div
                key={d.date}
                className={"rounded-xl border border-border p-4 " + (i === 2 ? "bg-secondary" : "bg-card")}
              >
                <p className="text-lg font-semibold text-primary">{d.date}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d.note}</p>
              </div>
            ))}
          </div>
          <p>These are honest estimates. If something takes longer, this page will say what changed and why.</p>
        </Section>

        <Section title="What is being done now">
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-primary text-primary-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Work</th>
                  <th className="px-4 py-2 font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {work.map((w) => (
                  <tr key={w.what} className="border-b border-border/70 align-top last:border-0">
                    <td className="px-4 py-2.5">{w.what}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{w.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Artificial intelligence (AI) does the long, repetitive work: reading books, comparing sources, preparing
            drafts, pictures and subtitles. Hsaya Jansen decides what is taught, checks every lecture, records it in
            his own voice and approves every video. Each new lecture will have 1 to 1.5 hours of teaching in several
            videos of 15 to 30 minutes, with the same style, depth, clarity and rich pictures as lectures 1 to 4.
          </p>
        </Section>

        <Section title="History">
          <ol className="space-y-4 border-l-2 border-primary/30 pl-5">
            {history.map((h) => (
              <li key={h.when}>
                <p className="font-semibold text-primary">{h.when}</p>
                <p>{h.text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="donate" title="Donations">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="flex items-center gap-2 font-semibold">
              <HandHeart className="h-5 w-5 text-primary" aria-hidden="true" /> The course will be completed with or
              without new donations.
            </p>
            <p className="mt-2">
              A gift is not a condition for continuing; it only helps to finish sooner, with more pictures and moving
              scenes. Every gift for the course is used only for the course. Nobody, including Hsaya Jansen, is paid
              from donations, and every expense is shown on this page.
            </p>
          </div>
          <p>
            <strong>How to give:</strong> write your wish in the comments under Hsaya Jansen's Facebook post about
            the course, or write to{" "}
            <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
              help@aidbuddhism.com
            </a>
            . A VMC volunteer will contact you as soon as possible and explain how to send the gift safely to the
            Foundation's bank account in the USA.
          </p>
          <p className="flex gap-2 rounded-lg bg-muted/60 p-4 text-sm">
            <ShieldAlert className="mt-0.5 h-4 w-4 flex-none text-destructive" aria-hidden="true" />
            <span>
              VMC volunteers write only to people who have asked. Please send nothing to anyone who contacts you
              first.
            </span>
          </p>

          <h3 className="pt-4 text-lg font-semibold">Money held for the course</h3>
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <tbody>
                <tr className="border-b border-border/70">
                  <td className="px-4 py-2.5">Received from the donors in Vietnam (April 2026)</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">USD 1,101.21</td>
                </tr>
                <tr className="border-b border-border/70">
                  <td className="px-4 py-2.5">Spent on the course so far</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">USD 0.00</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">
            As of {UPDATED}. The gift of one donor who cannot be reached (1,000,000 VND) is kept apart and will be
            used only for AI work on Pāḷi texts, the purpose for which it was given. Each expense will be added here
            with its date and purpose.
          </p>
        </Section>

        <Section id="donors" title="Donors">
          <p>
            Following Burmese tradition, the names of donors are published here with gratitude. If your name is
            missing or written wrongly, or if you prefer that it is not shown, please write to{" "}
            <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
              help@aidbuddhism.com
            </a>{" "}
            or comment under the Facebook post, and it will be corrected at once.
          </p>

          <h3 className="pt-2 text-lg font-semibold">Vietnam, 2025</h3>
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-primary text-primary-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Donor</th>
                  <th className="px-3 py-2 text-right font-medium">VND</th>
                </tr>
              </thead>
              <tbody>
                {donations2025Vietnam.map((d, i) => (
                  <tr key={i} className="border-b border-border/70 odd:bg-card even:bg-muted/40">
                    <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">{d.date}</td>
                    <td className="px-3 py-1.5">{d.name}</td>
                    <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{formatNumber(d.vnd)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-secondary font-semibold">
                  <td className="px-3 py-2" colSpan={2}>
                    Total (received as USD 1,101.21)
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(vnTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <h3 className="pt-4 text-lg font-semibold">Myanmar and other countries, 2018 to 2020</h3>
          <p className="text-sm text-muted-foreground">
            As recorded at the time. Gifts in other currencies were changed into kyat on the day they arrived. The
            dollar column shows the original amount for gifts made in US dollars; for the others it is an estimate
            at about 1,400 kyat per dollar (2018 and 2020) and 1,520 (2019).
          </p>
          <OldDonorTable />
        </Section>
      </main>

      <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted-foreground">
        AidBuddhism Foundation · Registered 501(c)(3) nonprofit organization · EIN 41-3195559 ·{" "}
        <a className="underline" href="mailto:help@aidbuddhism.com">
          help@aidbuddhism.com
        </a>
      </footer>
    </div>
  );
}
