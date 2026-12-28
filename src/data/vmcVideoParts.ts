// The filmed parts of each lecture video (A, B, C ...; "" = one whole video). A part counts as published when
// vmcCourse.ts `videos` has it. Lecture 4: part A is published, part B waits (Jansen's note, Dec 2026).
import { videos } from "./vmcCourse";

export const videoParts: Record<number, string[]> = {
  1: ["A", "B"], 2: ["A", "B"], 3: ["A", "B", "C"], 4: ["A", "B"], 5: ["A", "B"],
  6: [""], 7: ["A", "B"], 8: ["A", "B", "C"], 9: ["A", "B", "C"], 10: ["A", "B"],
};

/** Share of the lecture's video that is published: 0, 0.5 (some parts) or 1 (all parts). */
export function videoShare(n: number): 0 | 0.5 | 1 {
  const done = videos[n]?.length ?? 0;
  const all = videoParts[n]?.length ?? 1;
  return done === 0 ? 0 : done >= all ? 1 : 0.5;
}

/** Parts not published yet, shown as "Coming soon" places in the Video tab. */
export function partsToCome(n: number): string[] {
  const done = videos[n]?.length ?? 0;
  return (videoParts[n] ?? [""]).slice(done);
}

/* Subtitle tracks that each published video really has on YouTube (uploaded files, not YouTube's automatic ones).
   Checked 21 Dec 2026 with F:/Projects/VMCweb/build/yt_caps.py: run it again after every upload and update this list.
   The table and the player's default subtitle language both follow it. */
export const videoSubtitles: Record<string, string[]> = {
  "nobGjfiWrIM": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "h3hPrk3Fqc8": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "xPD0gR5a9j0": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "7TprhqZZyKI": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "JaykCaC3kXU": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "BVYJ3uxZ46Y": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "xzeCNkMwW-c": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "hu", "it"],
  "EJKxVh9ly4E": ["en", "my", "vi", "cs", "de", "ja", "km", "mr", "bn", "si", "ta", "hi", "fr", "ru", "it"],
};

export const hasSubtitles = (videoId: string, lang: string) => !!videoSubtitles[videoId]?.includes(lang);

/** Share of the lecture's video that has subtitles in this language: 0, 0.5 (some parts) or 1 (all parts). */
export function subtitleShare(n: number, lang: string): 0 | 0.5 | 1 {
  const done = (videos[n] ?? []).filter((v) => hasSubtitles(v.id, lang)).length;
  const all = videoParts[n]?.length ?? 1;
  return done === 0 ? 0 : done >= all ? 1 : 0.5;
}
