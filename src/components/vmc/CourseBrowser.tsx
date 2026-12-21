import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { courseLanguages, readings, videos, voiceParts, type CourseLanguage } from "../../data/vmcCourse";
import { useLang, useT } from "../../i18n";
import { LectureViewer, scriptClass } from "./LectureViewer";

const ALL = Array.from({ length: 25 }, (_, i) => i + 1);
/* Languages that Chrome and Edge read aloud with the device's own voice (measured 18 Dec 2026).
   The others are read only by Microsoft Edge, unless a recorded reading exists. */
const DEVICE_VOICE = new Set(["en", "cs", "ja", "vi", "de", "it", "hi", "fr", "ru"]);

type Who = "original" | "volunteers" | "ai";
type Status = { reading: "recorded" | "device" | "edge"; who: Who; video: boolean; subtitles: boolean };

/* Design 1 (Jansen's choice, 19 Dec 2026). The third part is the subtitles in the video: the lecture text is the
   subtitles. Jansen's rule (20 Dec 2026): subtitles exist only inside a published video, so a lecture without a
   published video shows neither video nor subtitles as available. */
function status(l: CourseLanguage, n: number): Status {
  const recorded = (l.code === "en" && !!voiceParts[n]) || !!readings[l.code]?.[n];
  return {
    reading: recorded ? "recorded" : DEVICE_VOICE.has(l.code) ? "device" : "edge",
    who: l.code === "en" ? "original" : l.ai?.includes(n) ? "ai" : "volunteers",
    video: !!videos[n]?.length,
    subtitles: !!videos[n]?.length,
  };
}

const READY = "#16a34a";
const NOT_READY = "#d1d5db";
const HUMAN = "#2563eb";
const AI = "#7c3aed";

function arc(a0: number, a1: number) {
  const r = 11;
  const p = (a: number) => [13 + r * Math.cos(((a - 90) * Math.PI) / 180), 13 + r * Math.sin(((a - 90) * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`;
}

export function Ring({ s, size = 30 }: { s: Status; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" className="block">
      <path d={arc(4, 116)} stroke={READY} strokeWidth="4" fill="none" />
      <path d={arc(124, 236)} stroke={s.reading === "edge" ? NOT_READY : READY} strokeWidth="4" fill="none" />
      <path d={arc(244, 356)} stroke={s.subtitles ? READY : NOT_READY} strokeWidth="4" fill="none" />
      <circle cx="13" cy="13" r="5" fill={s.who === "ai" ? AI : HUMAN} />
    </svg>
  );
}

function Legend() {
  const t = useT();
  const sample = (who: Who) => <Ring s={{ reading: "recorded", who, video: true, subtitles: true }} size={20} />;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        {sample("volunteers")} {t("legend_ring")} 1 {t("legend_text")} · 2 {t("legend_reading")} · 3 {t("legend_subtitles")}.{" "}
        {t("legend_ready")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        {t("legend_centre")}
        <span className="inline-block h-3 w-3 rounded-full" style={{ background: HUMAN }} /> {t("legend_human")}
        <span className="ml-1 inline-block h-3 w-3 rounded-full" style={{ background: AI }} /> {t("legend_ai")}
      </span>
    </div>
  );
}

function Details({ l, n, onOpen }: { l: CourseLanguage; n: number; onOpen: () => void }) {
  const t = useT();
  const s = status(l, n);
  const row = (ok: boolean, label: string) => (
    <div className={ok ? "font-semibold text-green-700" : "text-muted-foreground"}>
      {ok ? "✓" : "○"} {label}
    </div>
  );
  return (
    <div className="w-60 rounded-xl border border-border bg-card p-3 text-left text-sm shadow-xl">
      <p className="font-semibold">
        <span className={scriptClass(l.code)}>{l.native}</span> · {t("pop_lecture", { n })}
      </p>
      <p className={"mb-1.5 text-xs text-muted-foreground " + scriptClass(l.code)}>{l.titles[n - 1]}</p>
      {row(true, t("pop_text"))}
      {row(
        s.reading !== "edge",
        s.reading === "recorded" ? t("pop_reading_recorded") : s.reading === "device" ? t("pop_reading_device") : t("pop_reading_edge"),
      )}
      {row(s.subtitles, t("pop_subtitles"))}
      <p className="mt-1.5 text-xs font-semibold" style={{ color: s.who === "ai" ? AI : HUMAN }}>
        {s.who === "original" ? t("who_original") : s.who === "ai" ? t("who_ai") : t("who_volunteers")}
      </p>
      <button onClick={onOpen} className="mt-2 inline-flex min-h-9 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground">
        {t("open_lecture")}
      </button>
    </div>
  );
}

export function CourseBrowser() {
  const t = useT();
  const uiLang = useLang();
  const [open, setOpen] = useState<{ lang: CourseLanguage; n: number } | null>(null);
  const [phoneLang, setPhoneLang] = useState<CourseLanguage | null>(null);
  const [pop, setPop] = useState<{ l: CourseLanguage; n: number; x: number; y: number } | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const topRef = useRef<HTMLDivElement>(null);
  /* the reader's own language first */
  const langs = [...courseLanguages].sort((a, b) => Number(b.code === uiLang) - Number(a.code === uiLang));

  const chooseLang = (l: CourseLanguage) => {
    setPhoneLang(l);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const showPop = (l: CourseLanguage, n: number, el: HTMLElement) => {
    window.clearTimeout(hideTimer.current);
    const r = el.getBoundingClientRect();
    setPop({ l, n, x: Math.min(Math.max(8, r.left + r.width / 2 - 120), window.innerWidth - 248), y: r.bottom + 6 });
  };
  const hidePop = () => {
    hideTimer.current = window.setTimeout(() => setPop(null), 180);
  };
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Computers and tablets: one grid of all languages and lectures */}
      <div className="hidden md:block">
        <p className="mb-2 text-sm text-muted-foreground">{t("grid_help")}</p>
        <Legend />
        <div className="overflow-x-auto rounded-xl border border-border bg-card" onScroll={() => setPop(null)}>
          <table className="border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left text-xs font-semibold text-muted-foreground shadow-[1px_0_0_var(--border)]">
                  {t("col_language")}
                </th>
                {ALL.map((n) => (
                  <th key={n} className="px-1 py-2 text-center text-xs font-semibold text-muted-foreground">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {langs.map((l) => (
                <tr key={l.code} className="border-t border-border/70">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-card px-3 py-1.5 text-left font-normal whitespace-nowrap shadow-[1px_0_0_var(--border)]"
                  >
                    <span className={"font-medium " + scriptClass(l.code)}>{l.native}</span>
                    {l.native !== l.name && <span className="ml-1.5 text-xs text-muted-foreground">{l.name}</span>}
                  </th>
                  {ALL.map((n) => {
                    const has = l.lectures.includes(n);
                    return (
                      <td key={n} className="px-1 py-1.5 text-center">
                        {has ? (
                          <button
                            onClick={(e) => (canHover() ? setOpen({ lang: l, n }) : pop?.l === l && pop.n === n ? setPop(null) : showPop(l, n, e.currentTarget))}
                            onMouseEnter={(e) => canHover() && showPop(l, n, e.currentTarget)}
                            onMouseLeave={hidePop}
                            onFocus={(e) => showPop(l, n, e.currentTarget)}
                            onBlur={hidePop}
                            aria-label={`${l.native}, ${t("pop_lecture", { n })}: ${l.titles[n - 1]}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary"
                          >
                            <Ring s={status(l, n)} />
                          </button>
                        ) : (
                          <span
                            title={n > 10 ? `${l.titles[n - 1]} · 2027` : l.titles[n - 1]}
                            className={
                              "inline-block h-[30px] w-[30px] rounded-full border-2 " +
                              (n > 10 ? "border-dashed border-border" : "border-border")
                            }
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pop && (
          <div
            className="fixed z-40"
            style={{ left: pop.x, top: pop.y }}
            onMouseEnter={() => window.clearTimeout(hideTimer.current)}
            onMouseLeave={hidePop}
          >
            <Details
              l={pop.l}
              n={pop.n}
              onOpen={() => {
                setOpen({ lang: pop.l, n: pop.n });
                setPop(null);
              }}
            />
          </div>
        )}
      </div>

      {/* Phones: language, then lecture; the lecture opens at once */}
      <div className="md:hidden">
        {!phoneLang ? (
          <ul className="overflow-hidden rounded-xl bg-primary text-primary-foreground">
            {langs.map((l) => (
              <li key={l.code} className="border-b border-primary-foreground/15 last:border-0">
                <button
                  onClick={() => chooseLang(l)}
                  className="flex min-h-13 w-full items-center justify-between gap-2 px-4 py-2.5 text-left"
                >
                  <span>
                    <span className={scriptClass(l.code)}>{l.native}</span>
                    {l.native !== l.name && <span className="ml-1.5 text-xs opacity-75">· {l.name}</span>}
                  </span>
                  <span className="flex items-center gap-1 text-sm opacity-90">
                    {l.lectures.length}/10 <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div>
            <button
              onClick={() => setPhoneLang(null)}
              className="mb-3 inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> {t("all_languages")}
            </button>
            <h3 className={"mb-2 text-xl font-semibold " + scriptClass(phoneLang.code)}>{phoneLang.native}</h3>
            <Legend />
            <ul className="overflow-hidden rounded-xl border border-border bg-card">
              {ALL.map((n) => {
                const has = phoneLang.lectures.includes(n);
                return (
                  <li key={n} className="border-b border-border last:border-0">
                    <button
                      disabled={!has}
                      onClick={() => setOpen({ lang: phoneLang, n })}
                      className="flex min-h-13 w-full items-start gap-3 px-3 py-2.5 text-left disabled:opacity-50"
                    >
                      <span className="mt-0.5 inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                        {n}
                      </span>
                      <span className={"flex-1 " + scriptClass(phoneLang.code)}>
                        {phoneLang.titles[n - 1]}
                        {n > 10 && <span className="ml-1 text-xs text-muted-foreground">· 2027</span>}
                      </span>
                      {has && <Ring s={status(phoneLang, n)} size={26} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {open && <LectureViewer key={`${open.lang.code}-${open.n}`} lang={open.lang} n={open.n} onClose={() => setOpen(null)} />}
    </div>
  );
}
