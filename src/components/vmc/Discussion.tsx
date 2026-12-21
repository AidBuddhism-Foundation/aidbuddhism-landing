import { useEffect, useRef, useState } from "react";
import { addComment, listComments, type VmcComment } from "../../lib/vmcComments";
import { mailLink, rich, useTIn } from "../../i18n";

const MAX = 10000;

export function Discussion({ lecture, lang }: { lecture: number; lang: string }) {
  const t = useTIn(lang);
  const [comments, setComments] = useState<VmcComment[] | null>(null);
  const [available, setAvailable] = useState(true);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [trap, setTrap] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const opened = useRef(Date.now());

  const load = () =>
    listComments({ data: { lecture } })
      .then((r) => {
        setAvailable(r.ok);
        setComments(r.comments);
      })
      .catch(() => {
        setAvailable(false);
        setComments([]);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lecture]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await addComment({ data: { lecture, lang, name, body, trap, ms: Date.now() - opened.current } });
      if (r.ok) {
        setBody("");
        setMsg(r.shown ? t("thanks_shown") : t("thanks_received"));
        await load();
      } else if (r.error === "no-database") {
        setAvailable(false);
      } else {
        setMsg(r.error || t("not_saved"));
      }
    } catch {
      setMsg(t("not_saved_later"));
    }
    setBusy(false);
  }

  if (!available) {
    return (
      <p>{rich(t("discussion_soon"), { email: mailLink("help@aidbuddhism.com") })}</p>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-2">
        <label className="block text-sm">
          {t("name_optional")}
          <input
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-base"
          />
        </label>
        {/* hidden field for the spam filter: people do not see it, robots fill it in */}
        <input
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
          className="absolute -left-[9999px] h-px w-px opacity-0"
          name="website"
        />
        <label className="block text-sm">
          {t("comment_or_question")}
          <textarea
            value={body}
            maxLength={MAX}
            rows={4}
            onChange={(e) => setBody(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-base"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            {t("characters_count", { n: body.length.toLocaleString("en-US") })}
          </span>
          <button
            disabled={busy || !body.trim()}
            className="min-h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? t("sending") : t("post")}
          </button>
        </div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      </form>
      <div>
        {comments === null && <p className="text-muted-foreground">{t("loading")}</p>}
        {comments?.length === 0 && <p className="text-sm text-muted-foreground">{t("no_comments")}</p>}
        {comments?.map((c) => (
          <div key={c.id} className="border-t border-border py-3">
            <p className="text-sm">
              <b>{c.name || t("anonymous")}</b>{" "}
              <span className="text-xs text-muted-foreground">
                {new Date(c.created).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </p>
            <p className="mt-1 whitespace-pre-wrap">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
