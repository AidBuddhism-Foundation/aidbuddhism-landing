import { useEffect, useRef, useState } from "react";
import { addComment, listComments, type VmcComment } from "../../lib/vmcComments";

const MAX = 10000;

export function Discussion({ lecture, lang }: { lecture: number; lang: string }) {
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
        setMsg(r.shown ? "Thank you. Your comment is shown below." : "Thank you. Your comment was received.");
        await load();
      } else if (r.error === "no-database") {
        setAvailable(false);
      } else {
        setMsg(r.error || "The comment could not be saved.");
      }
    } catch {
      setMsg("The comment could not be saved. Please try again later.");
    }
    setBusy(false);
  }

  if (!available) {
    return (
      <p>
        The discussion for each lecture will open soon. Until then, please write your questions and comments to{" "}
        <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
          help@aidbuddhism.com
        </a>
        .
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-2">
        <label className="block text-sm">
          Name (optional)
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
          Comment or question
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
            {body.length.toLocaleString("en-US")} / 10,000 characters · no login needed
          </span>
          <button
            disabled={busy || !body.trim()}
            className="min-h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "Sending…" : "Post"}
          </button>
        </div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      </form>
      <div>
        {comments === null && <p className="text-muted-foreground">Loading…</p>}
        {comments?.length === 0 && <p className="text-sm text-muted-foreground">No comments yet. Be the first to ask or share.</p>}
        {comments?.map((c) => (
          <div key={c.id} className="border-t border-border py-3">
            <p className="text-sm">
              <b>{c.name || "Anonymous"}</b>{" "}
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
