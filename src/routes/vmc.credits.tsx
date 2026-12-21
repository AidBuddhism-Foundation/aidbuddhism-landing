import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { DonorsContent, Section } from "../components/vmc/info";
import { useEffect, useState } from "react";
import { Flag, SITE_LANGS, useLang, useT } from "../i18n";
import type { Key } from "../i18n/en";
import { proofreadersByLang } from "../data/vmcProofreaders";

export const Route = createFileRoute("/vmc/credits")({
  component: CreditsPage,
});

const ANON = "and an editor who prefers to remain anonymous";

/* Roles as shown in the credits at the end of the lectures. */
const roles: { role: string; names: string[] }[] = [
  { role: "Director", names: ["Pyin Nyar Zeya"] },
  { role: "Producer and Editor", names: ["Khin Khin Hsu"] },
  { role: "Script Writer & Guide", names: ["Monk Sarana"] },
  { role: "Camera man", names: ["Tun Tun", "Sein Hla", "Myo Sett Paing"] },
  { role: "Sound Designer", names: ["Khin Khin Hsu"] },
  { role: "Teleprompter operator", names: ["Wai Yan Soe"] },
  { role: "Sound Mixer", names: ["Min Tun"] },
  { role: "Clapper", names: ["Chit Min Ko"] },
  { role: "Painter", names: ["Kyaw Phyu San"] },
  { role: "Animator", names: ["Kyaw Phyu San", "Zue Htike", "Hla Htay Aung"] },
  { role: "Location Scouting", names: ["Monk Sarana", "Kaung Myat", "Pyin Nyar Zeya"] },
  {
    role: "Animation Effect Advisers",
    names: [
      "Ashin Kavidhaja (Netherlands)",
      "Ashin Sasanadhaja (Italy)",
      "Dominika Bastrzyk (Poland)",
      "Rica Yamaguchi (Japan)",
      "Peter Šüklar (Slovenija)",
    ],
  },
  {
    role: "English Version Proofreading",
    names: [
      "Tanja Kaller, PhD. (Psychology)",
      "Alexander May",
      "Ven. Obhasa",
      "Roberto Mannai",
      "June Rainey",
      "Ven. Rahula",
      "and an editor who prefers to remain anonymous",
      "Sayadaw Ashin Uttaranyana (from UK London Buddhist Vihara)",
      "Tom Butler",
      "Tebogo Leshabane",
      "Simon Lenhart",
      "Myat Hsu Sandar Lwin",
      "Sebastian",
      "Ashin Kavidhaja (Sten Heimensem)",
      "Jimmy Baldwin",
      "Birk McClain",
      "Dylan Jewel",
      "Kyaw Toe",
      "Antonio Constanzo",
    ],
  },
];

/* "Proofreading in [language]" (Jansen, 20 Dec 2026): the list follows the site language, and anyone can pick another.
   A language without names (Tamil, Hungarian so far) shows the thanks to the translator. */
const PROOF_EN = "English Version Proofreading";
const proofreaders: Record<string, string[]> = {
  ...Object.fromEntries(Object.entries(proofreadersByLang).map(([k, v]) => [k, v.map((x) => (x === "ANON" ? ANON : x))])),
  en: roles.find((r) => r.role === PROOF_EN)?.names ?? [],
};
function Proofreading() {
  const t = useT();
  const lang = useLang();
  const [pl, setPl] = useState(lang);
  useEffect(() => setPl(lang), [lang]);
  const names = proofreaders[pl] ?? [];
  return (
    <div className="mt-5 border-t border-border pt-4">
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold text-primary">
        {t("proofreading_in")}
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2">
          <Flag code={pl} />
          <select value={pl} onChange={(e) => setPl(e.target.value)} className="min-h-9 bg-transparent text-sm font-medium text-foreground">
            {[...SITE_LANGS].sort((a, b) => a.name.localeCompare(b.name, "en")).map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
                {l.native !== l.name ? ` · ${l.name}` : ""}
              </option>
            ))}
          </select>
        </span>
      </label>
      <p className="mt-2">
        {names.length ? names.map((x) => (x === ANON ? t("anon_editor") : x)).join(", ") : t("thanks_translator")}
      </p>
    </div>
  );
}

function CreditsPage() {
  const t = useT();
  return (
    <VmcShell>
      <PageTitle title={t("nav_credits")}>{t("credits_sub")}</PageTitle>
      <Section title={t("team")}>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {roles.filter((r) => r.role !== PROOF_EN).map((r) => (
            <div key={r.role}>
              <dt className="text-sm font-semibold text-primary">{t(`role:${r.role}` as Key)}</dt>
              <dd>{r.names.map((x) => (x === ANON ? t("anon_editor") : x)).join(", ")}</dd>
            </div>
          ))}
        </dl>
        <Proofreading />
      </Section>
      <Section title={t("special_thanks")}>
        <p>{t("thanks1")}</p>
        <p>{t("thanks2")}</p>
      </Section>
      <DonorsContent />
    </VmcShell>
  );
}
