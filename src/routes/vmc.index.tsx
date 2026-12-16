import { createFileRoute, Link } from "@tanstack/react-router";
import { VmcShell } from "../components/vmc/shell";
import { CourseBrowser } from "../components/vmc/CourseBrowser";
import { mm } from "../components/vmc/info";
import { courseLanguages } from "../data/vmcCourse";

export const Route = createFileRoute("/vmc/")({
  component: CoursePage,
});

function CoursePage() {
  const withText = courseLanguages.filter((l) => l.lectures.length > 0).length;
  return (
    <VmcShell>
      <section className="border-b border-border bg-card px-4 py-6 sm:px-6 md:py-10">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex flex-none md:hidden">
                <img src="/vmc/img/ashin-sarana.jpg" alt="Ashin Sarana" className="h-16 w-16 rounded-full border-[3px] border-card object-cover shadow" />
                <img src="/vmc/img/hsaya-jansen.jpg" alt="Hsaya Jansen today" className="-ml-3.5 h-16 w-16 rounded-full border-[3px] border-card object-cover shadow" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-4xl">Video Meditation Course</h1>
                <p className={`mt-1 text-base leading-loose sm:text-xl ${mm}`} lang="my">ဗီဒီယို ကမ္မဋ္ဌာန်း သင်တန်း</p>
              </div>
            </div>
            <p className="mt-3 max-w-2xl sm:text-lg">
              All 62 kinds of meditation taught in Theravāda Buddhism, explained step by step, from the very first steps to
              jhāna, insight and Enlightenment. Taught by Hsaya Jansen, who lived as the monk Ashin Sarana in the Burmese
              tradition for 15 years.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs sm:text-sm">
              <span className="rounded-full bg-secondary px-3 py-1">Lectures 1–4 on YouTube</span>
              <span className="rounded-full bg-secondary px-3 py-1">5–10 being finished</span>
              <span className="rounded-full bg-secondary px-3 py-1">11–25 in 2027</span>
              <span className="rounded-full bg-secondary px-3 py-1">Texts in {withText} languages</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
              <Link to="/vmc/donations" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
                Donors and donations
              </Link>
              <Link to="/vmc/updates" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-primary px-4 text-sm font-semibold text-primary">
                Updates and news
              </Link>
            </div>
          </div>
          <div className="hidden gap-3 md:flex">
            <figure>
              <img src="/vmc/img/ashin-sarana.jpg" alt="Ashin Sarana" className="h-44 w-44 rounded-xl object-cover" />
              <figcaption className="mt-1 text-xs text-muted-foreground">As Ashin Sarana</figcaption>
            </figure>
            <figure>
              <img src="/vmc/img/hsaya-jansen.jpg" alt="Hsaya Jansen today" className="h-44 w-44 rounded-xl object-cover" />
              <figcaption className="mt-1 text-xs text-muted-foreground">Hsaya Jansen today</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-10">
        <h2 className="mb-3 text-xl font-semibold sm:text-2xl">Choose your language and lecture</h2>
        <CourseBrowser />
      </section>
    </VmcShell>
  );
}
