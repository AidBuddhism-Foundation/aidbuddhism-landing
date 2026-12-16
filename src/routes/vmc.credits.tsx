import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, VmcShell } from "../components/vmc/shell";
import { Section, mm } from "../components/vmc/info";
import { donations2018to2020, donations2025Vietnam } from "../data/vmcDonors";

export const Route = createFileRoute("/vmc/credits")({
  component: CreditsPage,
});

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

/* Donor names without amounts or notes about the gift, each name once. */
function cleanName(raw: string): string {
  return raw
    .replace(/\(\s*(USD|US\$)?\s*[\d.,]+\s*(USD)?\s*\)?/gi, "")
    .replace(/\s*-\s*(nun monastery|for recording Studio).*$/i, "")
    .replace(/\s+for Laptop$/i, "")
    .replace(/,?\s*Transfere?d by .*$/i, "")
    .replace(/^Headphone donation From\s+/i, "")
    .replace(/\(\s*[\d\s x+]+\)/g, "")
    .replace(/\(\s*လေယာဉ်.*\)/, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s,;၊]+$/, "")
    .trim();
}

function allDonors(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const d of [...donations2018to2020, ...donations2025Vietnam]) {
    const n = cleanName(d.name);
    const key = n.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    if (!n || /^anonymous/i.test(n) || seen.has(key)) continue;
    seen.add(key);
    out.push(n);
  }
  return out;
}

function CreditsPage() {
  const donors = allDonors();
  return (
    <VmcShell>
      <PageTitle title="Credits">The people who made the Video Meditation Course possible.</PageTitle>
      <Section title="Team">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {roles.map((r) => (
            <div key={r.role}>
              <dt className="text-sm font-semibold text-primary">{r.role}</dt>
              <dd>{r.names.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Special thanks">
        <p>Dr. Tin Maung Chit: thanks to him we got our first palm-leaf manuscript pictures.</p>
        <p>
          The Venerable Sayadaw of Wakhema, who advised us to ask the abbot of the Sāsanā Wun Hsaung monastery in Hmawbi:
          thanks to him we got many palm-leaf manuscript pictures.
        </p>
      </Section>
      <Section title="Donors">
        <p>
          With gratitude to every donor ({donors.length} names). New donors are added here as their gifts arrive. If your name
          is missing or written wrongly, or if you prefer that it is not shown, please write to{" "}
          <a className="text-primary underline" href="mailto:help@aidbuddhism.com">
            help@aidbuddhism.com
          </a>
          .
        </p>
        <p className={`text-sm leading-relaxed ${mm}`}>{donors.join(" · ")}</p>
      </Section>
    </VmcShell>
  );
}
