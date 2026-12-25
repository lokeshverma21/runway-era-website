import { ArrowUpRight, Mail } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import NewsLetterBox from "@/components/NewsLetterBox";
import { FadeIn, ImageReveal } from "@/components/animations";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

function Contact() {
  useDocumentMeta({
    title: "Contact",
    description: "Get in touch with Runway Era for order support, sizing questions, or inquiries.",
  });
  return (
    <div className="border-t border-border bg-background">
      {/* Header */}
      <div className="border-b border-border bg-surface py-14 sm:py-20">
        <Container>
          <FadeIn y={14} className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              Contact
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl leading-[1.08] text-foreground">
              Get in touch.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-foreground-muted">
              Questions about an order, sizing, or the project? Reach out directly via email below.
            </p>
          </FadeIn>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="py-16 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 items-start">
          <ImageReveal
            src={assets.pimg2}
            alt="Runway Era studio apparel"
            wrapperClassName="aspect-[4/5] w-full rounded-[2px] border border-border"
            className="h-full w-full object-cover object-top"
          />

          <FadeIn scroll y={16} className="flex flex-col gap-8">
            <div className="border-b border-border pb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground-subtle">
                Email
              </p>
              <a
                href="mailto:lokeshverma.tech@gmail.com"
                className="mt-2 inline-flex items-center gap-2 text-lg font-medium text-foreground transition-colors hover:text-accent break-all"
              >
                <Mail className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                lokeshverma.tech@gmail.com
              </a>
            </div>

            <div className="border-b border-border pb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground-subtle">
                Developer &amp; Inquiries
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                For feedback, collaboration, or technical questions regarding Runway Era, you can
                reach the developer directly.
              </p>
              <a
                href="https://lokeshverma.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-[2px] border border-border-strong px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Visit lokeshverma.in
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="rounded-[2px] border border-border bg-accent-soft p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
                Contact Form Notice
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                An online contact-form submission endpoint is not configured on the backend yet.
                Please use the email link above to make sure your message is received.
              </p>
            </div>
          </FadeIn>
        </div>
      </Container>

      <NewsLetterBox />
    </div>
  );
}

export default Contact;
