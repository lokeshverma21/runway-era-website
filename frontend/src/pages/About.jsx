import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import NewsLetterBox from "@/components/NewsLetterBox";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/animations";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const PILLARS = [
  {
    index: "01",
    title: "Curated Selection",
    description:
      "Each piece across men, women, and kids is selected to balance everyday comfort with clean, contemporary silhouettes.",
  },
  {
    index: "02",
    title: "Effortless Shopping",
    description:
      "Clear navigation, honest product details, and a straightforward bag and checkout experience from browse to order.",
  },
  {
    index: "03",
    title: "Customer Care",
    description:
      "Easy exchanges, a 7-day return policy, and direct support whenever you have a question about an order.",
  },
];

function About() {
  useDocumentMeta({
    title: "About Us",
    description: "Learn about Runway Era's mission to curate contemporary fashion and timeless essentials.",
  });
  return (
    <div className="border-t border-border bg-background">
      {/* Editorial Intro */}
      <div className="border-b border-border bg-surface py-14 sm:py-20">
        <Container>
          <FadeIn y={14} className="max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              About Runway Era
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl leading-[1.08] text-foreground">
              Where style meets simplicity.
            </h1>
            <p className="mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-foreground-muted">
              At Runway Era, fashion isn&rsquo;t just about clothing&mdash;it&rsquo;s a statement,
              an attitude, and a way of life. We bring together contemporary trends, timeless
              essentials, and effortless shopping in one place.
            </p>
          </FadeIn>
        </Container>
      </div>

      {/* Editorial Split */}
      <Container className="py-16 sm:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16 items-center">
          <ImageReveal
            src={assets.pimg}
            alt="Runway Era studio denim look"
            wrapperClassName="aspect-[4/5] w-full rounded-[2px] border border-border"
            className="h-full w-full object-cover object-top"
          />

          <FadeIn scroll y={16} className="flex flex-col gap-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
              Our Mission
            </p>
            <h2 className="font-display text-3xl sm:text-4xl leading-snug text-foreground">
              Everyday wear and statement pieces, without the clutter.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-foreground-muted">
              We aim to curate apparel that reflects elegance, comfort, and individuality—from
              versatile daily staples to standout silhouettes designed to inspire confidence and
              self-expression.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-foreground-muted">
              Our goal is simple: offer a calm, enjoyable online shopping experience that connects
              you with styles you want to reach for again and again.
            </p>
            <div className="pt-2">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 rounded-[2px] border border-primary bg-primary px-7 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-neutral-800"
              >
                Explore Collection
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </FadeIn>
        </div>
      </Container>

      {/* Why Runway Era */}
      <section className="border-y border-border bg-surface py-16 sm:py-20">
        <Container>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Why Runway Era
          </p>
          <h2 className="font-display mt-2 mb-10 text-3xl sm:text-4xl text-foreground">
            Focused on what matters.
          </h2>

          <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((pillar) => (
              <StaggerItem
                key={pillar.index}
                className="rounded-[2px] border border-border bg-background p-7 sm:p-8"
              >
                <span className="text-[11px] font-medium tracking-[0.16em] text-accent">
                  {pillar.index}
                </span>
                <h3 className="mt-3 text-base font-medium text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground-muted">
                  {pillar.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <NewsLetterBox />
    </div>
  );
}

export default About;
