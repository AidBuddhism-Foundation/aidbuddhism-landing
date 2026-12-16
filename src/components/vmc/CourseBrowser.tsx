import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { courseLanguages, type CourseLanguage } from "../../data/vmcCourse";
import { LectureViewer, scriptClass } from "./LectureViewer";

const ALL = Array.from({ length: 25 }, (_, i) => i + 1);

export function CourseBrowser() {
  const [open, setOpen] = useState<{ lang: CourseLanguage; n: number } | null>(null);
  const [phoneLang, setPhoneLang] = useState<CourseLanguage | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const chooseLang = (l: CourseLanguage) => {
    setPhoneLang(l);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Computers and tablets: one grid of all languages and lectures */}
      <div className="hidden md:block">
        <p className="mb-3 text-sm text-muted-foreground">
          Click a filled circle to open the lecture. Empty circles: not yet in that language. Dashed: lectures 11 to 25,
          coming in 2027.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left text-xs font-semibold text-muted-foreground shadow-[1px_0_0_var(--border)]">
                  Language
                </th>
                {ALL.map((n) => (
                  <th key={n} className="px-1 py-2 text-center text-xs font-semibold text-muted-foreground">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {courseLanguages.map((l) => (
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
                            onClick={() => setOpen({ lang: l, n })}
                            title={l.titles[n - 1]}
                            aria-label={`${l.name}, lecture ${n}: ${l.titles[n - 1]}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-primary text-xs font-semibold text-primary-foreground hover:brightness-125"
                          >
                            {n}
                          </button>
                        ) : (
                          <span
                            title={n > 10 ? `${l.titles[n - 1]} · 2027` : l.titles[n - 1]}
                            className={
                              "inline-block h-8 w-8 rounded-full border-2 " +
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
      </div>

      {/* Phones: language, then lecture; the lecture opens at once */}
      <div className="md:hidden">
        {!phoneLang ? (
          <ul className="overflow-hidden rounded-xl bg-primary text-primary-foreground">
            {courseLanguages.map((l) => (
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
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> All languages
            </button>
            <h3 className={"mb-2 text-xl font-semibold " + scriptClass(phoneLang.code)}>{phoneLang.native}</h3>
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
                      {has && <ChevronRight className="mt-1 h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />}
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
