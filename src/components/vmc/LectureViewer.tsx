import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Play, Square, X } from "lucide-react";
import { Discussion } from "./Discussion";
import { mailLink, rich, useTIn } from "../../i18n";
import type { Key } from "../../i18n/en";
import { expand, highlights, readings, videos, voiceParts, type CourseLanguage } from "../../data/vmcCourse";
import { translatedNotes } from "../../data/vmcNotes";
import { hasSubtitles, partsToCome } from "../../data/vmcVideoParts";

/* The chosen tab is blue when people made its content and a calm dark purple when AI made it (Jansen, 20 Dec 2026). */
const AI_PURPLE = "#5d3a96";

type Notes = { highlights?: string; expand?: string };

/* n = the centered line "Below follows AI-generated translation." where a volunteer translation ends (Jansen, 20 Dec 2026) */
type Block = { h?: string; p?: string; n?: string };
/* Lecture pictures: one central store (public/vmc/pics), and per language a list of where each picture goes
   (public/vmc/pics/place/<lang>/<n>.json, made by F:/Projects/VMCweb/build/make_pics.py). Texts stay untouched. */
type Pic = { after: number; id: string; w: number; h: number; cap?: string };
const TABS = ["Document", "Video", "Highlights", "Expand", "Discussion"] as const;
const TAB_KEY: Record<(typeof TABS)[number], Key> = {
  Document: "tab_document",
  Video: "tab_video",
  Highlights: "tab_highlights",
  Expand: "tab_expand",
  Discussion: "tab_discussion",
};
export type Tab = (typeof TABS)[number];

const MYANMAR = ["my", "shn"];
export const scriptClass = (code: string) =>
  MYANMAR.includes(code) ? "font-['Noto_Sans_Myanmar','Myanmar_Text','Padauk',sans-serif] leading-[1.9]" : "";

/* The device's own voices. For English an American voice is chosen first. */
function pickVoice(code: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const want = code.toLowerCase();
  const pre = want.split("-")[0] ?? want;
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(pre));
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.replace("_", "-").toLowerCase() === want ? 2 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
  return voices.sort((a, b) => score(b) - score(a))[0] ?? null;
}

export function LectureViewer({
  lang,
  n,
  initialTab = "Document",
  onClose,
}: {
  lang: CourseLanguage;
  n: number;
  initialTab?: Tab;
  onClose: () => void;
}) {
  /* The whole panel (the five buttons included) speaks the lecture's own language, whatever the site language is. */
  const t = useTIn(lang.code);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(0.8); // share of the screen height, phones only
  const [reading, setReading] = useState<number | null>(null);
  const [voiceMsg, setVoiceMsg] = useState("");
  const [rate, setRate] = useState(1);
  const rateRef = useRef(1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; h: number; moved: boolean } | null>(null);
  const session = useRef(0); // each start, stop or speed change begins a new read-aloud session; old sentences then end quietly
  const title = lang.titles[n - 1];
  const aiText = lang.ai?.includes(n) ?? false;

  useEffect(() => {
    setBlocks(null);
    setFailed(false);
    fetch(`/vmc/text/${lang.code}/${n}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((b: Block[]) => setBlocks(b))
      .catch(() => setFailed(true));
  }, [lang.code, n]);

  const [pics, setPics] = useState<Pic[]>([]);
  useEffect(() => {
    setPics([]);
    fetch(`/vmc/pics/place/${lang.code}/${n}.json`)
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : []))
      .then((x: Pic[]) => setPics(Array.isArray(x) ? x : []))
      .catch(() => setPics([]));
  }, [lang.code, n]);
  const picsAfter = (i: number) =>
    pics
      .filter((x) => x.after === i)
      .map((x) => (
        <figure key={x.id} className="my-4">
          <img
            src={`/vmc/pics/${x.id}-960.webp`}
            srcSet={`/vmc/pics/${x.id}-960.webp 960w, /vmc/pics/${x.id}.webp 1920w`}
            sizes="(min-width: 768px) 760px, 100vw"
            width={x.w}
            height={x.h}
            loading="lazy"
            alt={x.cap ?? ""}
            className="mx-auto h-auto max-h-[80vh] w-auto max-w-full rounded-lg"
          />
          {x.cap && <figcaption className="mt-1 text-center text-xs text-muted-foreground" lang="en">{x.cap}</figcaption>}
        </figure>
      ));

  const notesAi = lang.code !== "en" && (translatedNotes[lang.code]?.includes(n) ?? false);
  const [notes, setNotes] = useState<Notes | null>(null);
  useEffect(() => {
    setNotes(null);
    if (!notesAi) return;
    fetch(`/vmc/notes/${lang.code}/${n}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((x: Notes) => setNotes(x))
      .catch(() => setNotes(null));
  }, [lang.code, n, notesAi]);
  const byAi = (x: Tab) =>
    x === "Document" ? aiText : x === "Highlights" ? !!notes?.highlights : x === "Expand" ? !!notes?.expand : false;
  const hl = notes?.highlights ?? highlights[n];
  const ex = notes?.expand ?? expand[n];
  const notesNote =
    lang.code === "en" ? null : notes ? (
      <p className={"mb-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs " + scriptClass(lang.code)} lang={lang.code}>
        {rich(t("ai_note"), { vmcmail: mailLink("vmc@aidbuddhism.com") })}
      </p>
    ) : (
      <p className="text-xs text-muted-foreground">{t("notes_in_english")}</p>
    );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.speechSynthesis?.getVoices();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      stopReading();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    stopReading();
  }, [tab]);

  function close() {
    stopReading();
    onClose();
  }

  function stopReading() {
    session.current++;
    window.speechSynthesis?.cancel();
    setReading(null);
  }

  function readFrom(i: number, voice: SpeechSynthesisVoice, sid: number) {
    const paras = blocks?.map((b) => b.p ?? b.h ?? b.n ?? "") ?? [];
    if (sid !== session.current) return;
    if (i >= paras.length) {
      setReading(null);
      return;
    }
    setReading(i);
    document.getElementById(`vmc-para-${i}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(paras[i]);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rateRef.current;
    u.onend = () => readFrom(i + 1, voice, sid);
    window.speechSynthesis.speak(u);
  }

  /* Slow / Normal / Fast: works at once on the recordings and on read-aloud (Jansen, 21 Dec 2026). */
  function changeRate(r: number) {
    setRate(r);
    rateRef.current = r;
    bodyRef.current?.querySelectorAll("audio").forEach((a) => (a.playbackRate = r));
    if (reading !== null) {
      const voice = pickVoice(lang.speech);
      if (voice) {
        const sid = ++session.current;
        window.speechSynthesis.cancel();
        readFrom(reading, voice, sid);
      }
    }
  }
  const speedButtons = (
    <div className="mt-2 flex gap-1" role="group" aria-label={t("reading_speed")}>
      {([[0.8, "slow"], [1, "normal"], [1.25, "fast"]] as const).map(([r, k]) => (
        <button
          key={k}
          aria-pressed={rate === r}
          onClick={() => changeRate(r)}
          className={
            "min-h-10 flex-1 rounded-lg border px-3 text-sm " +
            (rate === r ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-border bg-card")
          }
        >
          {t(k)}
        </button>
      ))}
    </div>
  );

  function listen() {
    if (!window.speechSynthesis) {
      setVoiceMsg(t("no_read_aloud"));
      return;
    }
    const voice = pickVoice(lang.speech);
    if (!voice) {
      setVoiceMsg(t("no_voice", { lang: lang.name }));
      return;
    }
    setVoiceMsg(t("voice_name", { name: voice.name }));
    const sid = ++session.current;
    window.speechSynthesis.cancel();
    readFrom(reading ?? 0, voice, sid);
  }

  function onPointerDown(e: React.PointerEvent) {
    drag.current = { y: e.clientY, h: height, moved: false };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const dy = drag.current.y - e.clientY;
    if (Math.abs(dy) > 4) drag.current.moved = true;
    setHeight(Math.max(0.3, Math.min(0.97, drag.current.h + dy / window.innerHeight)));
  }
  function onPointerUp() {
    if (!drag.current) return;
    const { moved } = drag.current;
    drag.current = null;
    if (!moved) return setHeight((h) => (h > 0.9 ? 0.8 : 0.97));
    if (height < 0.35) return close();
    setHeight([0.5, 0.8, 0.97].reduce((a, b) => (Math.abs(b - height) < Math.abs(a - height) ? b : a)));
  }

  const sc = scriptClass(lang.code);
  const rec = readings[lang.code]?.[n];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Lecture ${n}: ${title}`}>
      <button className="absolute inset-0 h-full w-full cursor-default bg-black/40" aria-label={t("close")} onClick={close} />
      <div
        className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-2xl bg-card shadow-2xl md:inset-y-4 md:left-auto md:right-4 md:!h-auto md:w-[min(820px,calc(100vw-2rem))] md:rounded-2xl h-[var(--vmc-h)]"
        style={{ "--vmc-h": `${height * 100}dvh` } as React.CSSProperties}
      >
        <button
          className="flex h-7 w-full flex-none touch-none cursor-grab items-center justify-center md:hidden"
          aria-label={t("panel_drag")}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") setHeight((h) => Math.min(0.97, h + 0.1));
            if (e.key === "ArrowDown") setHeight((h) => Math.max(0.3, h - 0.1));
          }}
        >
          <span className="h-1.5 w-14 rounded-full bg-border" />
        </button>
        <div className="flex-none border-b border-border px-4 pb-2 md:pt-4">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                <span className={sc}>{lang.native}</span> · {n}
              </p>
              <h2 className={`text-lg font-semibold leading-snug ${sc}`}>{title}</h2>
            </div>
            <button
              className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-border md:hidden"
              aria-label={height > 0.9 ? t("panel_smaller") : t("panel_full")}
              onClick={() => setHeight((h) => (h > 0.9 ? 0.8 : 0.97))}
            >
              {height > 0.9 ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              className="flex h-10 flex-none items-center gap-1 rounded-lg border border-border px-3 text-sm"
              onClick={close}
            >
              <X className="h-4 w-4" aria-hidden="true" /> {t("close")}
            </button>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1" role="tablist">
            {TABS.map((x) => (
              <button
                key={x}
                role="tab"
                aria-selected={tab === x}
                onClick={() => setTab(x)}
                className={
                  "min-h-10 rounded-lg border px-0.5 text-[11.5px] tracking-tight sm:text-sm " +
                  (tab === x ? (byAi(x) ? "text-white" : "border-primary bg-primary text-primary-foreground") : "border-border bg-card")
                }
                style={tab === x && byAi(x) ? { background: AI_PURPLE, borderColor: AI_PURPLE } : undefined}
              >
                {t(TAB_KEY[x])}
              </button>
            ))}
          </div>
        </div>

        <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 pb-8 pt-3 text-[15.5px] leading-relaxed sm:px-6">
          {tab === "Document" && (
            <>
              {lang.code === "en" && voiceParts[n] ? (
                <div className="mb-4 rounded-xl bg-secondary p-3">
                  <p className="mb-2 text-sm font-semibold">{t("listen_jansen")}</p>
                  {voiceParts[n].map((v) => (
                    <div key={v.src} className="mb-2 last:mb-0">
                      <p className="text-xs text-muted-foreground">
                        {v.label.startsWith("Part ") ? t("part_x", { x: v.label.slice(5) }) : t("whole_lecture")}
                      </p>
                      <audio controls preload="none" src={v.src} className="w-full" onPlay={(e) => (e.currentTarget.playbackRate = rateRef.current)} />
                    </div>
                  ))}
                  {speedButtons}
                </div>
              ) : (
              <>
              {rec && (
                <div className="mb-3 rounded-xl bg-secondary p-3">
                  <p className="mb-2 text-sm font-semibold">{t("listen_lecture")}</p>
                  <audio controls preload="none" src={rec.src} className="w-full" onPlay={(e) => { stopReading(); e.currentTarget.playbackRate = rateRef.current; }} />
                  {speedButtons}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("recorded_note", { voices: rec.voices })}
                  </p>
                </div>
              )}
              {!rec && (
                <div className="mb-3">
                  <button
                    onClick={reading === null ? listen : stopReading}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  >
                    {reading === null ? <Play className="h-4 w-4" aria-hidden="true" /> : <Square className="h-3.5 w-3.5" aria-hidden="true" />}
                    {reading === null ? t("listen") : t("stop")}
                  </button>
                  {voiceMsg && <span className="ml-2 text-xs text-muted-foreground">{voiceMsg}</span>}
                  {speedButtons}
                </div>
              )}
              </>
              )}
              {failed && <p>{t("text_failed")}</p>}
              {!blocks && !failed && <p className="text-muted-foreground">{t("loading")}</p>}
              {aiText && blocks && (
                <p className={"mb-3 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground " + sc} lang={lang.code}>
                  {rich(t("ai_note"), { vmcmail: mailLink("vmc@aidbuddhism.com") })}
                </p>
              )}
              <div className={sc} lang={lang.code}>
                {blocks?.map((b, i) => [
                  b.h ? (
                    <h3 id={`vmc-para-${i}`} key={i} className={"mb-1 mt-5 text-base font-semibold " + (reading === i ? "rounded bg-amber-100 dark:bg-amber-900/40" : "")}>
                      {b.h}
                    </h3>
                  ) : b.n ? (
                    <p id={`vmc-para-${i}`} key={i} className="mb-3 mt-6 text-center">
                      {b.n}
                    </p>
                  ) : (
                    <p id={`vmc-para-${i}`} key={i} className={"mb-3 " + (reading === i ? "rounded bg-amber-100 ring-4 ring-amber-100 dark:bg-amber-900/40 dark:ring-amber-900/40" : "")}>
                      {b.p}
                    </p>
                  ),
                  ...picsAfter(i),
                ])}
              </div>
            </>
          )}
          {tab === "Video" && (
            <div className="space-y-5">
              {videos[n]?.length ? (
                videos[n].map((v) => (
                  <div key={v.id}>
                    <h3 className="mb-2 font-semibold">{v.title}</h3>
                    <div className="aspect-video overflow-hidden rounded-xl bg-muted">
                      <iframe
                        className="h-full w-full"
                        /* the page's language for the player; subtitles in it switch on by themselves when the video has them */
                        src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0&hl=${lang.code}${
                          lang.code !== "en" && hasSubtitles(v.id, lang.code) ? `&cc_lang_pref=${lang.code}&cc_load_policy=1` : ""
                        }`}
                        title={v.title}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                ))
              ) : null}
              {/* every part not published yet keeps its place, in every lecture (Jansen, 20 Dec 2026) */}
              {partsToCome(n).map((x) => (
                <div key={x || "whole"}>
                  <h3 className="mb-2 font-semibold">{t("pop_lecture", { n: `${n}${x}` })}</h3>
                  <div className="flex aspect-video items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/50 text-lg font-semibold text-muted-foreground">
                    {t("coming_soon")}
                  </div>
                </div>
              ))}
              {videos[n]?.length ? (
                <p className="text-sm text-muted-foreground">
                  {rich(t("videos_english"), {
                    link: (
                      <a className="text-primary underline" href="https://www.youtube.com/playlist?list=PLzEjkwQSgcADmNfg5TM-hzQN9c65fwpvb" target="_blank" rel="noreferrer">
                        Video Meditation Course Series
                      </a>
                    ),
                  })}
                </p>
              ) : null}
            </div>
          )}
          {tab === "Highlights" &&
            (hl ? (
              <div className="vmc-notes">
                <p className="text-xs text-muted-foreground">{t("highlights_note")}</p>
                {notesNote}
                <div className={sc} lang={notes?.highlights ? lang.code : "en"} dangerouslySetInnerHTML={{ __html: hl }} />
              </div>
            ) : (
              <p>{t("highlights_soon", { n })}</p>
            ))}
          {tab === "Expand" && (
            <div className="vmc-notes">
              <p className="mb-3 rounded-xl bg-secondary p-3 text-sm">
                {rich(t("expand_note"), { email: mailLink("help@aidbuddhism.com") })}
              </p>
              {ex && notesNote}
              {ex && <div className={sc} lang={notes?.expand ? lang.code : "en"} dangerouslySetInnerHTML={{ __html: ex }} />}
            </div>
          )}
          {tab === "Discussion" && <Discussion lecture={n} lang={lang.code} />}
        </div>
      </div>
    </div>
  );
}
