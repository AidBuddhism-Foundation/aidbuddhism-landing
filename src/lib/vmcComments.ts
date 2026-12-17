/* Discussion under each lecture of the Video Meditation Course.
   No login; the name is optional; at most 10,000 characters.
   Comments are stored in the Neon (Postgres) database connected to the Vercel project
   (environment variable DATABASE_URL). An automatic spam filter decides whether a comment is
   shown at once ("shown") or kept hidden ("spam"); hidden ones stay in the database. */
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { neon } from "@neondatabase/serverless";

export type VmcComment = { id: number; name: string; body: string; created: string };

const MAX = 10000;

function db() {
  const url = process.env["DATABASE_URL"] || process.env["POSTGRES_URL"];
  if (!url) throw new Error("no-database");
  return neon(url);
}

let ready = false;
type Sql = ReturnType<typeof db>;
async function ensureTable(sql: Sql) {
  if (ready) return;
  await sql`CREATE TABLE IF NOT EXISTS vmc_comments (
    id SERIAL PRIMARY KEY,
    lecture INT NOT NULL,
    lang TEXT NOT NULL,
    name TEXT,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'shown',
    reason TEXT,
    ip_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS vmc_comments_lecture ON vmc_comments (lecture, status, created_at)`;
  ready = true;
}

async function sha(text: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* Simple, free spam rules. */
function spamReason(name: string, body: string, trap: string, ms: number): string | null {
  if (trap) return "hidden field filled";
  if (ms < 4000) return "sent too fast";
  const links = (body.match(/https?:\/\/|www\./gi) || []).length;
  if (links > 2) return "too many links";
  if (/\b(viagra|casino|crypto ?invest|bitcoin|forex|loan offer|seo services|backlinks?|porn|escort)\b/i.test(body + " " + name))
    return "spam words";
  if (/(.)\1{30,}/.test(body)) return "repeated characters";
  return null;
}

export const listComments = createServerFn({ method: "GET" })
  .validator((d: { lecture: number }) => ({ lecture: Math.trunc(Number(d.lecture)) }))
  .handler(async ({ data }): Promise<{ ok: boolean; comments: VmcComment[] }> => {
    try {
      const sql = db();
      await ensureTable(sql);
      const rows = (await sql`SELECT id, name, body, created_at FROM vmc_comments
        WHERE lecture = ${data.lecture} AND status = 'shown' ORDER BY created_at ASC LIMIT 500`) as {
        id: number; name: string | null; body: string; created_at: string;
      }[];
      return {
        ok: true,
        comments: rows.map((r) => ({ id: r.id, name: r.name || "", body: r.body, created: new Date(r.created_at).toISOString() })),
      };
    } catch {
      return { ok: false, comments: [] };
    }
  });

export const addComment = createServerFn({ method: "POST" })
  .validator((d: { lecture: number; lang: string; name: string; body: string; trap: string; ms: number }) => ({
    lecture: Math.trunc(Number(d.lecture)),
    lang: String(d.lang || "").slice(0, 8),
    name: String(d.name || "").trim().slice(0, 80),
    body: String(d.body || "").trim(),
    trap: String(d.trap || ""),
    ms: Number(d.ms) || 0,
  }))
  .handler(async ({ data }): Promise<{ ok: boolean; shown?: boolean; error?: string }> => {
    if (!data.body) return { ok: false, error: "Please write a comment." };
    if (data.body.length > MAX) return { ok: false, error: "The comment is longer than 10,000 characters." };
    if (!(data.lecture >= 1 && data.lecture <= 25)) return { ok: false, error: "Unknown lecture." };
    try {
      const sql = db();
      await ensureTable(sql);
      const ip = getRequestIP({ xForwardedFor: true }) || getRequestHeader("x-real-ip") || "";
      const ipHash = ip ? await sha("vmc:" + ip) : null;
      let reason = spamReason(data.name, data.body, data.trap, data.ms);
      if (!reason && ipHash) {
        const recent = (await sql`SELECT count(*)::int AS n FROM vmc_comments
          WHERE ip_hash = ${ipHash} AND created_at > now() - interval '10 minutes'`) as { n: number }[];
        if ((recent[0]?.n ?? 0) >= 5) reason = "too many comments in 10 minutes";
      }
      const status = reason ? "spam" : "shown";
      await sql`INSERT INTO vmc_comments (lecture, lang, name, body, status, reason, ip_hash)
        VALUES (${data.lecture}, ${data.lang}, ${data.name || null}, ${data.body}, ${status}, ${reason}, ${ipHash})`;
      return { ok: true, shown: !reason };
    } catch (e) {
      return { ok: false, error: (e as Error).message === "no-database" ? "no-database" : "The comment could not be saved." };
    }
  });
