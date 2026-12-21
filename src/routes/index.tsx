import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mail,
  Phone,
  MapPin,
  BadgeCheck,
  BookOpen,
  Users,
  Globe,
  Heart,
  Leaf,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AidBuddhism Foundation — Official Verification" },
      {
        name: "description",
        content:
          "Official organizational verification for AidBuddhism Foundation, a registered 501(c)(3) nonprofit providing Theravāda Buddhist education and counseling.",
      },
      { property: "og:title", content: "AidBuddhism Foundation — Official Verification" },
      {
        property: "og:description",
        content:
          "Official organizational verification for AidBuddhism Foundation, a registered 501(c)(3) nonprofit providing Theravāda Buddhist education and counseling.",
      },
    ],
  }),
  component: Index,
});

const verificationDetails = [
  {
    label: "Legal Status",
    value: "Registered 501(c)(3) Nonprofit Organization",
  },
  {
    label: "Employer Identification Number (EIN)",
    value: "41-3195559",
  },
  {
    label: "Registered Address",
    value: "522 W Riverside Ave, Spokane, WA 99201",
  },
  {
    label: "Contact Email",
    value: "help@aidbuddhism.com",
  },
  {
    label: "Contact Phone",
    value: "(425) 550-2950",
  },
];

const activities = [
  {
    icon: BookOpen,
    title: "Online Dhamma Teachings",
    description:
      "Live and recorded Dhamma talks, guided meditation sessions, and structured courses rooted in classical Pali sources.",
  },
  {
    icon: Users,
    title: "Buddhist Children's Academy",
    description:
      "OCBA offers age-appropriate Buddhist values, ethics, and mindfulness education for young learners and families.",
  },
  {
    icon: Heart,
    title: "One-on-One Dhamma Consultations",
    description:
      "Personal, compassionate guidance for practitioners seeking support with practice, study, and everyday application of the Dhamma.",
  },
  {
    icon: Globe,
    title: "Translation & Publishing",
    description:
      "Making essential Buddhist texts, resources, and teachings available in multiple languages for global accessibility.",
  },
];

const directors = [
  { name: "Jan Šťovíček", role: "President" },
  { name: "Yoe Thu", role: "Secretary" },
  { name: "Shwe Zin", role: "Treasurer" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Official Verification Page</p>
              <p className="text-lg font-semibold leading-tight">AidBuddhism Foundation</p>
            </div>
          </div>
          <Link
            to="/vmc"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Video Meditation Course
          </Link>
        </div>
      </header>

      <main>
        {/* Hero / Verification Banner */}
        <section className="relative overflow-hidden bg-primary px-6 py-16 text-primary-foreground sm:py-20">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary-foreground blur-3xl" />
            <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary-foreground blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              <span>Verified 501(c)(3) Nonprofit Organization</span>
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              AidBuddhism Foundation
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-primary-foreground/80">
              Dedicated to authentic, accessible, and inclusive Theravāda Buddhist education and
              counseling for people everywhere.
            </p>
          </div>
        </section>

        {/* Official Information */}
        <section className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Official Organizational Information
            </h2>
            <p className="mt-2 text-muted-foreground">
              This information is provided for verification, transparency, and official reference.
            </p>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              {verificationDetails.map((item) => (
                <div key={item.label} className="rounded-xl bg-muted/50 p-5">
                  <dt className="text-sm font-medium text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-base font-semibold text-foreground">
                    {item.label === "Contact Email" ? (
                      <a
                        href={`mailto:${item.value}`}
                        className="underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                      >
                        {item.value}
                      </a>
                    ) : item.label === "Contact Phone" ? (
                      <a
                        href={`tel:${item.value.replace(/\D/g, "")}`}
                        className="underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Mission & Purpose */}
        <section className="bg-secondary/50 px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Mission & Purpose</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              We are dedicated to providing authentic, accessible, and inclusive Theravāda Buddhist
              education and counseling through online and community-based platforms. Our mission is
              to bridge ancient wisdom and modern life, ensuring that people from all backgrounds
              and locations can find trustworthy, structured Dhamma resources, instruction, and
              compassionate guidance.
            </p>
          </div>
        </section>

        {/* Core Activities */}
        <section className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            Core Activities
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
            Our programs are designed to make the Dhamma available, understandable, and practical for all.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {activities.map((activity) => (
              <div
                key={activity.title}
                className="group rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <activity.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{activity.title}</h3>
                <p className="mt-2 text-muted-foreground">{activity.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Public Benefit */}
        <section className="bg-primary px-6 py-16 text-primary-foreground sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight">Public Benefit</h2>
            <p className="mt-5 text-lg leading-relaxed text-primary-foreground/85">
              We provide clear, structured, non-sectarian Buddhist education to underserved
              communities worldwide. All services are accessible online, multilingual where
              possible, and grounded in classical Pali sources. All programs are free or
              donation-based.
            </p>
          </div>
        </section>

        {/* Board of Directors */}
        <section className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            Board of Directors
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {directors.map((director) => (
              <div
                key={director.name}
                className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <span className="text-lg font-bold">
                    {director.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">{director.name}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{director.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="border-t border-border bg-secondary/50 px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Contact Us</h2>
            <p className="mt-3 text-muted-foreground">
              For inquiries, verification requests, or to learn more about our programs.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="mailto:help@aidbuddhism.com"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
              >
                <Mail className="h-5 w-5" aria-hidden="true" />
                help@aidbuddhism.com
              </a>
              <a
                href="tel:4255502950"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent sm:w-auto"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                (425) 550-2950
              </a>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>522 W Riverside Ave, Spokane, WA 99201</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-8">
        <div className="mx-auto max-w-5xl text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} AidBuddhism Foundation. All rights reserved.</p>
          <p className="mt-2">
            Registered 501(c)(3) nonprofit organization · EIN 41-3195559
          </p>
          <p className="mt-4">
            <Link
              to="/privacy"
              className="inline-flex min-h-10 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
