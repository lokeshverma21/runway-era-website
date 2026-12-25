import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import { FadeIn } from "@/components/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function BrandStory() {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const rightY = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-32 bg-background">
      <Container>
        <div className="relative mx-auto max-w-5xl py-6">
          {/* Drifting Left Studio Frame */}
          <motion.div
            style={prefersReducedMotion ? undefined : { y: leftY }}
            aria-hidden="true"
            className="hidden md:block absolute -top-4 left-0 w-28 lg:w-36 overflow-hidden rounded-[2px] border border-border bg-surface-muted p-1 shadow-editorial-card -rotate-2"
          >
            <img
              src={assets.pimg}
              alt=""
              loading="lazy"
              className="aspect-[3/4] w-full object-cover object-top"
            />
          </motion.div>

          {/* Drifting Right Studio Frame */}
          <motion.div
            style={prefersReducedMotion ? undefined : { y: rightY }}
            aria-hidden="true"
            className="hidden md:block absolute -bottom-4 right-0 w-28 lg:w-36 overflow-hidden rounded-[2px] border border-border bg-surface-muted p-1 shadow-editorial-card rotate-2"
          >
            <img
              src={assets.pimg2}
              alt=""
              loading="lazy"
              className="aspect-[3/4] w-full object-cover object-top"
            />
          </motion.div>

          {/* Centered Editorial Manifesto */}
          <FadeIn scroll y={18} className="relative z-10 mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
              About Runway Era
              <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
            </p>

            <blockquote className="font-display mt-6 text-3xl sm:text-5xl font-bold leading-[1.12] tracking-[-0.03em] text-foreground">
              &ldquo;Fashion isn&rsquo;t just about clothing&mdash;it&rsquo;s a{" "}
              <span className="inline-block rounded-[2px] bg-accent-soft px-2 py-0.5 font-semibold text-foreground">
                statement, an attitude,
              </span>{" "}
              and a way of life.&rdquo;
            </blockquote>

            <p className="mx-auto mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-foreground-muted">
              Our mission is to make online fashion shopping straightforward and inspiring—bringing
              together contemporary styles, timeless essentials, and effortless silhouettes in one place.
            </p>

            <Link
              to="/about"
              className="mt-8 inline-flex items-center gap-2 rounded-[2px] border border-border-strong bg-background px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Read More About Us
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}

export default BrandStory;
