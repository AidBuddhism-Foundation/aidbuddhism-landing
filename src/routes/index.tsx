import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AtSign, Check, Mail, Phone } from "lucide-react";
import homeCss from "../components/home/home.css?url";
import { LanguageSwitch, rich, useLang, useT } from "../i18n";
import type { Key } from "../i18n/en";

const TITLE = "AidBuddhism Foundation";
const DESCRIPTION =
  "AidBuddhism Foundation is a registered 501(c)(3) nonprofit providing free Theravāda Buddhist education, meditation and counseling online.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
    links: [{ rel: "stylesheet", href: homeCss }],
  }),
  component: Index,
});

/* The Lotus Pond home page, designed with Jansen (rounds 1–4, 21 Dec 2026). Texts are in src/i18n.
   A program with `to` or `href` is open; the others show "Under construction" and open a small window. */
type Program = {
  id: string;
  title: Key;
  pond?: Key;
  sub?: Key;
  text: Key;
  acronym?: string;
  to?: "/vmc";
  href?: string;
  open?: Key;
  /* smaller lotuses that come out from behind this one on hover or tap (Translation & Publishing, Jansen 21 Dec 2026) */
  kids?: { id: string; name: Key; sub: Key }[];
};
/* Order of development, clockwise round the pond from 1 o'clock (Jansen, 21 Dec 2026):
   VMC, Nissaya, OCBA, Dhamma teaching, translation and publishing, one-on-one. Phone, cards and footer follow it too. */
const PROGRAMS: Program[] = [
  { id: "vmc", title: "vmc", sub: "sub_vmc", text: "vmc_short", to: "/vmc", open: "open_course" },
  {
    id: "nissaya",
    title: "nissaya_title",
    sub: "nissaya_sub",
    text: "nissaya_text",
    href: "/nissaya/",
    open: "open_reader",
  },
  { id: "kids", title: "act2_title", text: "act2_text", acronym: "OCBA" },
  { id: "teach", title: "act1_title", sub: "sub_teach", text: "act1_text" },
  {
    id: "trans",
    title: "act4_title",
    sub: "sub_trans",
    text: "act4_text",
    kids: [
      { id: "teach", name: "kid_teach", sub: "kid_teach_sub" },
      { id: "dict", name: "kid_dict", sub: "kid_dict_sub" },
    ],
  },
  {
    id: "consult",
    title: "act3_title",
    pond: "pond_consult",
    sub: "sub_consult",
    text: "act3_text",
  },
];

/* The first lotus stands at 288° on the ring (1 o'clock), the others follow every 60° clockwise.
   Phones show a small pond (Jansen chose layout A, 21 Dec 2026): there VMC stands at 11 o'clock (240°), Nissaya at 1.
   PDX moves each leaf a little sideways, so the leaves do not all line up the same way. */
const PDX = [-0.05, 0.06, -0.035, 0.05, -0.06, 0.03];
const PLACES = PROGRAMS.map((_, i) => {
  const a = ((288 + i * 60) * Math.PI) / 180;
  const b = ((240 + i * 60) * Math.PI) / 180;
  return {
    c: Math.cos(a).toFixed(4),
    s: Math.sin(a).toFixed(4),
    c2: Math.cos(b).toFixed(4),
    s2: Math.sin(b).toFixed(4),
  };
});
const swayStyle = (i: number) => ({
  "--sp": `${(17 + ((i * 2.74) % 6)).toFixed(2)}s`,
  "--sd": `${(-(i * 4.6) % 18).toFixed(2)}s`,
});

const DIRECTORS: { name: string; initials: string; role: Key }[] = [
  { name: "Jan Šťovíček", initials: "JŠ", role: "role_president" },
  { name: "Yoe Thu", initials: "YT", role: "role_secretary" },
  { name: "Shwe Zin", initials: "SZ", role: "role_treasurer" },
];

const HELP = <a href="mailto:help@aidbuddhism.com">help@aidbuddhism.com</a>;

let lastPointer = "mouse";

function ProgramLink({
  p,
  className,
  style,
  onClosed,
  children,
}: {
  p: Program;
  className?: string;
  style?: CSSProperties;
  onClosed: (p: Program, e?: ReactMouseEvent) => void;
  children: ReactNode;
}) {
  if (p.to)
    return (
      <Link to={p.to} className={className} style={style}>
        {children}
      </Link>
    );
  if (p.href)
    return (
      <a href={p.href} className={className} style={style}>
        {children}
      </a>
    );
  return (
    <button
      type="button"
      className={className}
      style={style}
      onPointerDown={(e) => (lastPointer = e.pointerType)}
      onClick={(e) => onClosed(p, e)}
    >
      {children}
    </button>
  );
}

/* Pond labels (Jansen, 21 Dec 2026): name and subline stand on two lines while the name fits on one line.
   When a translated name wraps, the subline follows on in the same line, like "Academy OCBA" (class hm-flow). */
function flowLabels(pond: HTMLElement) {
  const labels = [...pond.querySelectorAll<HTMLElement>(".hm-lab")];
  labels.forEach((l) => l.classList.remove("hm-flow"));
  const wraps = labels.map((l) => {
    const name = l.querySelector("b");
    return (
      Boolean(name) && name!.offsetHeight > parseFloat(getComputedStyle(name!).lineHeight) * 1.5
    );
  });
  labels.forEach((l, i) => l.classList.toggle("hm-flow", wraps[i]));
}

function Index() {
  const t = useT();
  const lang = useLang();
  const pond = useRef<HTMLElement>(null);
  useEffect(() => {
    if (pond.current) flowLabels(pond.current);
  });
  useEffect(() => {
    const el = pond.current;
    if (!el) return;
    /* again whenever a label changes its size: window width, fonts or styles that arrive late */
    const watch = new ResizeObserver(() => flowLabels(el));
    el.querySelectorAll(".hm-lab").forEach((l) => watch.observe(l));
    return () => watch.disconnect();
  }, []);
  const uc = useRef<HTMLDialogElement>(null);
  const ucImg = useRef<HTMLImageElement>(null);
  const ucName = useRef<HTMLHeadingElement>(null);
  const isOpen = (p: Program) => Boolean(p.to ?? p.href);
  /* on a touch screen the first tap on a lotus with kids only brings them out; a tap elsewhere hides them */
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (!shown) return;
    const hide = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.(".hm-haskids")) setShown(null);
    };
    document.addEventListener("pointerdown", hide);
    return () => document.removeEventListener("pointerdown", hide);
  }, [shown]);
  const showClosed = (p: Program, e?: ReactMouseEvent) => {
    let title = t(p.title) + (p.acronym ? ` (${p.acronym})` : "");
    if (p.kids) {
      const kidEl = (e?.target as HTMLElement | undefined)?.closest?.<HTMLElement>(".hm-kid");
      const kid = p.kids.find((k) => k.id === kidEl?.dataset["kid"]);
      if (kid) title = `${t(kid.name)} (${t(kid.sub)})`;
      else if (lastPointer !== "mouse" && shown !== p.id) {
        setShown(p.id);
        return;
      }
    }
    if (ucImg.current) ucImg.current.src = `/home/lotus_${p.id}.webp`;
    if (ucName.current) ucName.current.textContent = title;
    uc.current?.showModal();
  };
  const name = (p: Program, key: Key = p.title) => (
    <>
      {t(key)}
      {p.acronym && (
        <>
          {" "}
          <span className="hm-acr">{p.acronym}</span>
        </>
      )}
    </>
  );

  return (
    <>
      <div className="hm">
        <div className="hm-hero">
          <header className="hm-hd">
            <Link to="/" className="hm-brand">
              <img src="/home/logo.svg" alt="" width={40} height={40} />
              <span>AidBuddhism Foundation</span>
            </Link>
            <LanguageSwitch />
          </header>
          <div className="hm-wrap hm-txt">
            <span className="hm-badge">
              <Check strokeWidth={2.6} aria-hidden="true" />
              {t("home_verified")}
            </span>
            <h1>AidBuddhism Foundation</h1>
            <p className="hm-sub">{t("home_tagline")}</p>
          </div>

          <nav ref={pond} className="hm-pond" aria-label={t("programs")}>
            <div className="hm-ripples" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="hm-orbit" aria-hidden="true" />
            <div className="hm-lo hm-core" style={swayStyle(0) as CSSProperties}>
              <span className="hm-pad">
                <img src="/home/leaf_0.webp" alt="" width={640} height={230} />
              </span>
              <span className="hm-stem" />
              <span className="hm-fw">
                <img src="/home/lotus_core.webp" alt="" width={560} height={348} />
              </span>
              <span className="hm-corelab">AidBuddhism Foundation</span>
            </div>
            {PROGRAMS.map((p, i) => {
              const { c, s, c2, s2 } = PLACES[i]!;
              const style = {
                "--c1": c,
                "--s1": s,
                "--c2": c2,
                "--s2": s2,
                "--pdx": PDX[i],
                zIndex: 32 + Math.round(20 * Number(s)),
                ...swayStyle(i + 1),
              } as CSSProperties;
              return (
                <ProgramLink
                  key={p.id}
                  p={p}
                  className={
                    "hm-lo hm-sat" +
                    (isOpen(p) ? "" : " hm-closed") +
                    (p.kids ? " hm-haskids" : "") +
                    (shown === p.id ? " hm-show" : "")
                  }
                  style={style}
                  onClosed={showClosed}
                >
                  <span className="hm-pad">
                    <img src={`/home/leaf_${i + 1}.webp`} alt="" width={640} height={230} />
                  </span>
                  <span className="hm-hit" aria-hidden="true" />
                  <span className="hm-stem" />
                  {p.kids?.map((k, j) => (
                    <span key={k.id} className={`hm-kid hm-kid${j}`} data-kid={k.id}>
                      <img src={`/home/lotus_${p.id}.webp`} alt="" width={560} height={348} />
                      <span className="hm-kidlab">
                        <b>{t(k.name)}</b>
                        <small>({t(k.sub)})</small>
                      </span>
                    </span>
                  ))}
                  <span className="hm-fw">
                    <img src={`/home/lotus_${p.id}.webp`} alt="" width={560} height={348} />
                  </span>
                  <span className="hm-lab">
                    <b>{name(p, p.pond ?? p.title)}</b>
                    {p.sub && <small> {t(p.sub)}</small>}
                    {!isOpen(p) && <em className="hm-ucpill">{t("under_construction")}</em>}
                  </span>
                </ProgramLink>
              );
            })}
          </nav>
          <svg
            className="hm-wave"
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 30 C200 60 400 0 600 28 C800 56 1000 6 1200 30 L1200 60 L0 60Z"
              fill="#fbf6ec"
            />
          </svg>
        </div>

        <main>
          <section className="hm-blk">
            <div className="hm-wrap">
              <h2>{t("home_core")}</h2>
              <p className="hm-lead">{t("home_core_sub")}</p>
              <div className="hm-acts">
                {PROGRAMS.map((p) => (
                  <ProgramLink
                    key={p.id}
                    p={p}
                    className={"hm-card" + (isOpen(p) ? " hm-live" : "")}
                    onClosed={showClosed}
                  >
                    <img
                      src={`/home/lotus_${p.id}.webp`}
                      alt=""
                      width={96}
                      height={60}
                      loading="lazy"
                    />
                    <h3>
                      {name(p)}
                      {p.sub && <small>{t(p.sub)}</small>}
                    </h3>
                    <p>{t(p.text)}</p>
                    {p.open ? (
                      <span className="hm-go">{t(p.open)} →</span>
                    ) : (
                      <span className="hm-ucp">{t("under_construction")}</span>
                    )}
                  </ProgramLink>
                ))}
              </div>
            </div>
          </section>

          <section className="hm-blk hm-alt">
            <div className="hm-wrap">
              <div className="hm-vmc">
                <img src="/home/lotus_vmc.webp" alt="" width={140} height={87} loading="lazy" />
                <div>
                  <h2 className="hm-plain">{t("vmc")}</h2>
                  {lang !== "my" && (
                    <p className="hm-mm" lang="my">
                      ဗီဒီယို ကမ္မဋ္ဌာန်း သင်တန်း
                    </p>
                  )}
                  <p>{t("course_intro")}</p>
                  <div className="hm-pills">
                    <span>{t("badge_1_4")}</span>
                    <span className="hm-wip">{t("badge_5_10")}</span>
                    <span className="hm-soon">{t("badge_11_25")}</span>
                  </div>
                  <div className="hm-btns">
                    <Link to="/vmc" className="hm-btn">
                      {t("open_course")}
                    </Link>
                    <Link to="/vmc/updates">{t("nav_updates")}</Link>
                    <Link to="/vmc/donations">{t("nav_donations")}</Link>
                    <Link to="/vmc/credits">{t("nav_credits")}</Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="hm-blk">
            <div className="hm-wrap">
              <h2>{t("home_mission")}</h2>
              <p className="hm-prose">{t("home_mission_text")}</p>
              <p className="hm-prose hm-thanks">
                {t("home_thanks").split("{site}")[0]}
                <a href="https://americanmonk.org" target="_blank" rel="noopener">
                  americanmonk.org
                </a>
                {t("home_thanks").split("{site}")[1]}
              </p>
            </div>
          </section>
          <section className="hm-blk hm-alt">
            <div className="hm-wrap">
              <h2>{t("home_benefit")}</h2>
              <p className="hm-prose">{t("home_benefit_text")}</p>
            </div>
          </section>

          <section className="hm-blk">
            <div className="hm-wrap">
              <h2>{t("home_board")}</h2>
              <div className="hm-board">
                {DIRECTORS.map((d) => (
                  <div key={d.name} className="hm-person">
                    <i aria-hidden="true">{d.initials}</i>
                    <div>
                      <b>{d.name}</b>
                      <span>{t(d.role)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="hm-blk">
            <div className="hm-wrap">
              <div className="hm-support">
                <h2>{t("support")}</h2>
                <p>{rich(t("support_text"), { email: HELP })}</p>
                <p>{t("support_note")}</p>
              </div>
            </div>
          </section>
        </main>

        <footer className="hm-foot">
          <div className="hm-wrap">
            <div className="hm-cols">
              <div>
                <div className="hm-fbrand">
                  <img src="/home/logo.svg" alt="" width={38} height={38} />
                  AidBuddhism Foundation
                </div>
                <p>{t("home_tagline")}</p>
                <h4 style={{ marginTop: 16 }}>{t("home_official")}</h4>
                <ul className="hm-facts">
                  <li>
                    <span>{t("home_legal_status")}:</span> <b>{t("home_legal_status_value")}</b>
                  </li>
                  <li>
                    <span>EIN:</span> <b>41-3195559</b>
                  </li>
                </ul>
              </div>
              <div>
                <h4>{t("home_contact")}</h4>
                <p>{t("home_contact_sub")}</p>
                <ul className="hm-ct">
                  <li>
                    <AtSign aria-hidden="true" />
                    <span>
                      <small>{t("label_email")}:</small>
                      {HELP}
                    </span>
                  </li>
                  <li>
                    <Phone aria-hidden="true" />
                    <span>
                      <small>{t("label_phone")}:</small>
                      <a href="tel:+14255502950">(425) 550-2950</a>
                    </span>
                  </li>
                  <li>
                    <Mail aria-hidden="true" />
                    <span>
                      <small>{t("mailing_address")}:</small>
                      522 W Riverside Ave, Spokane, WA 99201
                    </span>
                  </li>
                </ul>
              </div>
              <div>
                <h4>{t("programs")}</h4>
                <ul className="hm-progs">
                  {/* open programs first, then one "Under construction:" line over the others (Jansen, 22 Dec 2026) */}
                  {PROGRAMS.filter(isOpen).map((p) => (
                    <li key={p.id}>
                      <ProgramLink p={p} onClosed={showClosed}>
                        {name(p)}
                      </ProgramLink>
                    </li>
                  ))}
                  <li>
                    <em>{t("under_construction")}:</em>
                  </li>
                  {PROGRAMS.filter((p) => !isOpen(p)).map((p) => (
                    <li key={p.id}>
                      <ProgramLink p={p} onClosed={showClosed}>
                        {name(p)}
                      </ProgramLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="hm-bar">
              <span>
                © {new Date().getFullYear()} AidBuddhism Foundation. {t("all_rights")}
              </span>
              <span>
                {t("registered")} · EIN 41-3195559 ·{" "}
                <Link to="/privacy">{t("privacy_policy")}</Link>
              </span>
            </div>
          </div>
        </footer>
      </div>

      <dialog
        ref={uc}
        className="hm-uc"
        aria-labelledby="uc-name"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <img ref={ucImg} alt="" width={130} height={81} />
        <h3 id="uc-name" ref={ucName} />
        <p>{rich(t("uc_text"), { email: HELP })}</p>
        <button type="button" onClick={() => uc.current?.close()}>
          {t("close")}
        </button>
      </dialog>
    </>
  );
}
