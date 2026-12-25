import { useMemo, useState } from "react";
import { HandHeart, ShieldAlert, Search } from "lucide-react";
import { donations2018to2020, donations2025Vietnam } from "../../data/vmcDonors";
import { expenses2019to2022 } from "../../data/vmcExpenses";
import { mailLink, rich, useDate, useLang, useT } from "../../i18n";
import type { Key } from "../../i18n/en";

export const UPDATED = "2026-12-25"; // ISO date of the last update of these pages
export const mm = "font-['Myanmar_Text','Padauk','Noto_Sans_Myanmar',sans-serif]";

/* Texts are in src/i18n (key names); newest history first (Jansen, 20 Dec 2026). */
const lectures: { range: Key; state: Key }[] = [
  { range: "st1_range", state: "st1_state" },
  { range: "st2_range", state: "st2_state" },
  { range: "st3_range", state: "st3_state" },
  { range: "st4_range", state: "st4_state" },
];

const work: { what: Key; when: Key }[] = [
  { what: "work1", when: "work1_when" },
  { what: "work2", when: "work2_when" },
  { what: "work3", when: "work3_when" },
  { what: "work4", when: "work4_when" },
  { what: "work5", when: "work5_when" },
  { what: "work6", when: "work6_when" },
];

const dates: { iso: string; note: Key }[] = [
  { iso: "2027-06-30", note: "date1_note" },
  { iso: "2027-10-31", note: "date2_note" },
  { iso: "2027-12-31", note: "date3_note" },
];

const history: { when: Key; text: Key }[] = [
  { when: "hist5_when", text: "hist5" },
  { when: "hist4_when", text: "hist4" },
  { when: "hist3_when", text: "hist3" },
  { when: "hist2_when", text: "hist2" },
  { when: "hist1_when", text: "hist1" },
  { when: "hist0_when", text: "hist0" },
];

const VN_RECEIVED_USD = 1101.21;

function formatNumber(n: number) {
  return n.toLocaleString("en-US");
}

function formatUsd(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function ExpenseTable() {
  const t = useT();
  const date = useDate();
  const lang = useLang();
  const totalKyat = expenses2019to2022.reduce((s, e) => s + e.kyat, 0);
  const totalUsd = expenses2019to2022.reduce((s, e) => s + (e.usd ?? 0), 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border-2 border-primary bg-secondary px-4 py-3">
        <span className="font-semibold">{t("remaining_on", { date: date(UPDATED) })}</span>
        <span className="text-lg font-bold tabular-nums text-primary">USD {formatUsd(VN_RECEIVED_USD)}</span>
      </div>
      <div className="max-h-[36rem] overflow-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-primary text-primary-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">{t("col_date")}</th>
              <th className="px-3 py-2 font-medium">{t("col_paid_for")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("col_kyat")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("col_usd")}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/70 bg-card">
              <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">2026</td>
              <td className="px-3 py-1.5">{t("nothing_spent")}</td>
              <td className="px-3 py-1.5 text-right">—</td>
              <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">0.00</td>
            </tr>
            {expenses2019to2022.map((e, i) => (
              <tr key={i} className="border-b border-border/70 align-top odd:bg-card even:bg-muted/40">
                <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">{/^\d{4}-\d{2}-\d{2}$/.test(e.date) ? date(e.date, "short") : formatDate(e.date)}</td>
                <td className="px-3 py-1.5">
                  {e.what}
                  <span className="block text-xs text-muted-foreground">{e.category}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{formatNumber(e.kyat)}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{e.usd === null ? "—" : formatNumber(e.usd)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-secondary font-semibold">
              <td className="px-3 py-2" colSpan={2}>
                {t("total_spent")}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(totalKyat)}</td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(totalUsd)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        {t("expenses_note")}
        {lang !== "en" && <> {t("rows_in_english")}</>}
      </p>
    </div>
  );
}

function LectureDots() {
  const t = useT();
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
          {t("dot_published")}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-primary bg-primary/25" />
          {t("dot_filmed")}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-primary" />
          {t("dot_2027")}
        </span>
      </div>
    </div>
  );
}

export function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-4xl px-6 py-10 sm:py-12">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function OldDonorTable() {
  const t = useT();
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
        <span className="sr-only">{t("search_name")}</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`${t("search_name")} · နာမည်ရှာရန်`}
          className="w-full rounded-md border border-input bg-card py-2 pl-9 pr-3 text-sm"
        />
      </label>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("showing_n_of_m", { n: rows.length, m: donations2018to2020.length })}
      </p>
      <div className="mt-3 max-h-[36rem] overflow-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-primary text-primary-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">{t("col_date")}</th>
              <th className="px-3 py-2 font-medium">{t("col_donor")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("col_original_amount")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("col_kyat")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("col_usd")}</th>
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
                  {t("total_2018_2020")}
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

export function UpdatesContent() {
  const t = useT();
  const date = useDate();
  return (
    <>
      <Section title={t("where_course_stands")}>
        <p className="text-sm text-muted-foreground">{t("last_updated", { date: date(UPDATED) })}</p>
        <LectureDots />
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <tbody>
              {lectures.map((l) => (
                <tr key={l.range} className="border-b border-border/70 align-top last:border-0">
                  <th className="w-1/3 bg-muted/40 px-4 py-3 font-semibold">{t(l.range)}</th>
                  <td className="px-4 py-3">{t(l.state)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title={t("dates")}>
        <div className="grid gap-3 sm:grid-cols-3">
          {dates.map((d, i) => (
            <div key={d.iso} className={"rounded-xl border border-border p-4 " + (i === 2 ? "bg-secondary" : "bg-card")}>
              <p className="text-lg font-semibold text-primary">{date(d.iso)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t(d.note)}</p>
            </div>
          ))}
        </div>
        <p>{t("dates_honest")}</p>
      </Section>

      <Section title={t("being_done_now")}>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-primary text-primary-foreground">
              <tr>
                <th className="px-4 py-2 font-medium">{t("col_work")}</th>
                <th className="px-4 py-2 font-medium">{t("col_when")}</th>
              </tr>
            </thead>
            <tbody>
              {work.map((w) => (
                <tr key={w.what} className="border-b border-border/70 align-top last:border-0">
                  <td className="px-4 py-2.5">{t(w.what)}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{t(w.when)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{t("ai_work")}</p>
      </Section>

      <Section title={t("history")}>
        <ol className="space-y-4 border-l-2 border-primary/30 pl-5">
          {history.map((h) => (
            <li key={h.when}>
              <p className="font-semibold text-primary">{t(h.when)}</p>
              <p>{t(h.text)}</p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

export function DonationsContent() {
  const t = useT();
  const vnTotal = donations2025Vietnam.reduce((s, d) => s + d.vnd, 0);
  const help = mailLink("help@aidbuddhism.com");
  return (
    <>
      <Section id="donate" title={t("donations")}>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="flex items-center gap-2 font-semibold">
            <HandHeart className="h-5 w-5 flex-none text-primary" aria-hidden="true" /> {t("will_be_completed")}
          </p>
          <p className="mt-2">{t("gift_not_condition")}</p>
        </div>
        <p>
          <strong>{t("how_to_give")}</strong> {rich(t("how_to_give_text"), { email: help })}
        </p>
        <p className="flex gap-2 rounded-lg bg-muted/60 p-4 text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 flex-none text-destructive" aria-hidden="true" />
          <span>{t("safety_warning")}</span>
        </p>
      </Section>

      <Section id="expenses" title={t("expenses")}>
        <p>{t("expenses_intro")}</p>
        <ExpenseTable />
      </Section>

    </>
  );
}

/* The full donor list (moved from Donations to Credits and Donors, Jansen 21 Dec 2026). */
export function DonorsContent() {
  const t = useT();
  const vnTotal = donations2025Vietnam.reduce((s, d) => s + d.vnd, 0);
  const help = mailLink("help@aidbuddhism.com");
  return (
    <>
      <Section id="donors" title={t("donors")}>
        <p>{rich(t("donors_intro"), { email: help })}</p>

        <h3 className="pt-2 text-lg font-semibold">{t("vietnam_2025")}</h3>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-primary text-primary-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">{t("col_date")}</th>
                <th className="px-3 py-2 font-medium">{t("col_donor")}</th>
                <th className="px-3 py-2 text-right font-medium">{t("col_vnd")}</th>
                <th className="px-3 py-2 text-right font-medium">{t("col_usd")}</th>
              </tr>
            </thead>
            <tbody>
              {donations2025Vietnam.map((d, i) => (
                <tr key={i} className="border-b border-border/70 odd:bg-card even:bg-muted/40">
                  <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">{d.date}</td>
                  <td className="px-3 py-1.5">{d.name}</td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">{formatNumber(d.vnd)}</td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums">
                    {formatUsd((d.vnd * VN_RECEIVED_USD) / vnTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-secondary font-semibold">
                <td className="px-3 py-2" colSpan={2}>
                  {t("total")}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatNumber(vnTotal)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatUsd(VN_RECEIVED_USD)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="text-sm text-muted-foreground">{t("vietnam_note")}</p>

        <h3 className="pt-4 text-lg font-semibold">{t("myanmar_2018")}</h3>
        <p className="text-sm text-muted-foreground">{t("myanmar_note")}</p>
        <OldDonorTable />
      </Section>
    </>
  );
}
