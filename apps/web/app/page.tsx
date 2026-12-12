import Link from "next/link";
import { redirect } from "next/navigation";
import { Link as LinkIcon, ListChecks, Mail } from "lucide-react";
import { auth } from "@project/auth";
import Container from "../components/Container";
import Footer from "../components/Footer";
import Header from "../components/Header";
import PageShell from "../components/PageShell";
import HeroIllustration from "../components/landing/HeroIllustration";
import Rings from "../components/ui/Rings";
import { buttonClass } from "../components/ui/Button";

// Render the page dynamically so it reflects the current session.
export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: LinkIcon,
    title: "Link check",
    text: "See whether a link's domain is in a database of known phishing sites.",
  },
  {
    icon: Mail,
    title: "Email analysis",
    text: "Paste an email and get an AI safety rating, a verdict, and the reasons behind it.",
  },
  {
    icon: ListChecks,
    title: "What to do next",
    text: "Every email analysis ends with a recommended action and what couldn't be checked.",
  },
];

const HIGHLIGHT = "bg-brand px-2 text-black box-decoration-clone";

// Landing page for signed-out visitors. Signed-in users never see it.
export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/urlChecker");

  return (
    <PageShell header={<Header variant="public" />}>
      <Container width="site" className="grid items-center gap-12 pb-[72px] pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-[clamp(48px,6vw,128px)]">
        <div className="flex flex-col gap-7">
          <h1 className="m-0 text-[clamp(40px,5vw,96px)] font-normal leading-[1.1] tracking-[-0.02em]">
            Got a strange email? Find out <span className={HIGHLIGHT}>if it&apos;s a trap.</span>
          </h1>
          <p className="m-0 max-w-[460px] text-lg font-light leading-[1.55] lg:max-w-[clamp(460px,38vw,720px)] lg:text-[clamp(18px,1.4vw,26px)]">
            Look up a link against known phishing sites, or paste the whole email and get a plain-language
            assessment.
          </p>
          <div className="flex flex-col items-start gap-2.5">
            <Link href="/login" className={buttonClass({ size: "lg" })}>
              Try it out
            </Link>
            <span className="text-sm">Sign in with Google to start.</span>
          </div>
        </div>
        <HeroIllustration />
      </Container>

      {/* Black box: same width as the hero above it, with the cards inside it. */}
      <Container width="site">
        <section
          id="features"
          className="relative overflow-hidden rounded-panel bg-black px-[clamp(24px,3vw,48px)] pb-9 pt-16 md:pb-0"
        >
          <Rings start={220} step={110} glow y="10%" />
          <div className="relative">
            <h2 className="m-0 mb-12 text-center text-[clamp(28px,2.6vw,44px)] font-medium leading-tight text-white">
              Check <span className={HIGHLIGHT}>before you click.</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-3 md:gap-9">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="flex w-full max-w-[290px] flex-col items-center gap-3.5 justify-self-center rounded-card bg-white px-4 pb-12 pt-9 text-center md:rounded-b-none"
                >
                  <span className="flex size-14 items-center justify-center rounded-full border border-black bg-white">
                    <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-xl font-medium leading-tight">{title}</span>
                  <span className="w-full max-w-[234px] text-sm leading-[1.45]">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Container>

      <div className="h-24" />
      <Footer />
    </PageShell>
  );
}
