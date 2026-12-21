import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { courseLanguages } from "../data/vmcCourse";
import { en, type Key } from "./en";

/* Site language: one choice for the whole site (AidBuddhism home and VMC), kept in the browser.
   First visit: the browser's language if the site has it, otherwise English. */
export const SITE_LANGS = courseLanguages.map((l) => ({ code: l.code, native: l.native, name: l.name }));
const CODES = new Set(SITE_LANGS.map((l) => l.code));
const STORE = "abf_lang";
const loaders = import.meta.glob<{ default: Partial<Record<Key, string>> }>("./locales/*.json");
const dicts: Record<string, Partial<Record<Key, string>>> = { en };
let current = "en";
const listeners = new Set<() => void>();

async function load(code: string) {
  if (dicts[code]) return true;
  const f = loaders[`./locales/${code}.json`];
  if (!f) return false;
  dicts[code] = (await f()).default;
  return true;
}

export async function setLang(code: string) {
  if (!CODES.has(code)) code = "en";
  if (!(await load(code))) code = "en";
  current = code;
  try {
    localStorage.setItem(STORE, code);
  } catch {
    /* private mode: the choice lasts for this visit */
  }
  document.documentElement.lang = code;
  listeners.forEach((l) => l());
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  let code = "";
  try {
    code = localStorage.getItem(STORE) ?? "";
  } catch {
    /* ignore */
  }
  if (!code) code = (navigator.languages ?? [navigator.language]).map((l) => l.toLowerCase().split("-")[0] ?? "").find((l) => CODES.has(l)) ?? "en";
  if (code !== "en") void setLang(code);
}

function subscribe(fn: () => void) {
  start();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useLang() {
  return useSyncExternalStore(subscribe, () => current, () => "en");
}

function fill(s: string, vars?: Record<string, string | number>) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}

/* t("key", {n: 3}) gives the text in the chosen language (English if missing). */
export function useT() {
  const lang = useLang();
  const d = dicts[lang] ?? en;
  return (k: Key, vars?: Record<string, string | number>) => fill(d[k] ?? en[k], vars);
}

/* tIn(code)("key"): the text in one fixed language, whatever the site language is
   (used for the AI note above an AI-translated lecture, in that lecture's language). */
export function useTIn(code: string) {
  const [, bump] = useState(0);
  useEffect(() => {
    if (!dicts[code]) void load(code).then((ok) => ok && bump((x) => x + 1));
  }, [code]);
  const d = dicts[code] ?? en;
  return (k: Key, vars?: Record<string, string | number>) => fill(d[k] ?? en[k], vars);
}

/* Text with links or other parts inside, e.g. rich(t("expand_note"), {email: <a…/>}). */
export function rich(text: string, parts: Record<string, ReactNode>) {
  return text.split(/(\{\w+\})/).map((p, i) => {
    const k = /^\{(\w+)\}$/.exec(p)?.[1];
    return <Fragment key={i}>{k && k in parts ? parts[k] : p}</Fragment>;
  });
}

export const mailLink = (addr: string) => (
  <a className="text-primary underline" href={`mailto:${addr}`}>
    {addr}
  </a>
);

/* Dates in the reader's language; iso = YYYY-MM-DD. */
export function useDate() {
  const lang = useLang();
  return (iso: string, month: "long" | "short" = "long") => {
    const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
    const opts = { day: "numeric", month, year: "numeric", timeZone: "UTC" } as const;
    try {
      return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "en" ? "en-GB" : lang, opts);
    } catch {
      return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", opts);
    }
  };
}

/* The language switch at the top of every page, and the AI note under it for translated pages. */
/* Flag shown beside each language (Jansen, 20 Dec 2026). Images, because Windows shows flag emoji as two letters.
   Flags from flag-icons (MIT), public/flags. Tamil uses India's flag, where most Tamil speakers live. */
export const FLAG: Record<string, string> = {
  en: "us", my: "mm", cs: "cz", ja: "jp", km: "kh", mr: "in", vi: "vn", de: "de",
  bn: "bd", si: "lk", it: "it", ta: "in", hi: "in", fr: "fr", th: "th", ru: "ru", hu: "hu",
};
export function Flag({ code, className = "" }: { code: string; className?: string }) {
  return (
    <img
      src={`/flags/${FLAG[code] ?? "us"}.svg`}
      alt=""
      width={20}
      height={15}
      className={"inline-block h-[15px] w-5 flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.12)] " + className}
    />
  );
}
/* Alphabetical by the English name, so every visitor finds the same order. */
const SORTED = [...SITE_LANGS].sort((a, b) => a.name.localeCompare(b.name, "en"));

/* Design 1, the clear pill (Jansen's choice, 20 Dec 2026): flag, language in its own script, small arrow. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const cur = SITE_LANGS.find((l) => l.code === lang) ?? { code: "en", native: "English", name: "English" };
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as HTMLElement).closest("[data-langswitch]")) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const choose = (code: string) => {
    setOpen(false);
    void setLang(code);
  };
  return (
    <div data-langswitch className={"relative flex-none " + className}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("language")}: ${cur.native}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-primary bg-card px-3.5 text-sm font-semibold text-primary hover:bg-primary/5"
      >
        <Flag code={cur.code} />
        <span className="max-w-[8.5rem] truncate">{cur.native}</span>
        <span aria-hidden="true" className="text-[10px]">▼</span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className="absolute right-0 top-[calc(100%+6px)] z-50 max-h-[70vh] w-64 overflow-auto rounded-xl border border-border bg-card py-1 shadow-xl"
        >
          {SORTED.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                lang={l.code}
                onClick={() => choose(l.code)}
                className={
                  "flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm hover:bg-muted " +
                  (l.code === lang ? "bg-primary/10 font-semibold" : "")
                }
              >
                <Flag code={l.code} />
                <span className="flex-1">
                  {l.native}
                  {l.native !== l.name && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{l.name}</span>}
                </span>
                {l.code === lang && <span aria-hidden="true" className="text-primary">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AiNote() {
  const lang = useLang();
  const t = useT();
  if (lang === "en") return null;
  return (
    <p className="mx-auto max-w-6xl px-4 py-1 text-center text-xs text-muted-foreground sm:px-6">
      {rich(t("ai_note"), {
        vmcmail: (
          <a className="underline" href="mailto:vmc@aidbuddhism.com">
            vmc@aidbuddhism.com
          </a>
        ),
      })}
    </p>
  );
}
