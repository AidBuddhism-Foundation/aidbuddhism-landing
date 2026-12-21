import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Globe } from "lucide-react";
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
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  return (
    <label className={"inline-flex items-center gap-1.5 text-sm " + className}>
      <Globe className="h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">{t("language")}</span>
      <select
        value={lang}
        onChange={(e) => void setLang(e.target.value)}
        className="min-h-10 max-w-[9.5rem] rounded-lg border border-border bg-card px-2 text-sm text-foreground"
      >
        {SITE_LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native}
            {l.native !== l.name ? ` · ${l.name}` : ""}
          </option>
        ))}
      </select>
    </label>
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
