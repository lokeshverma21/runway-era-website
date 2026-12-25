import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/layout/Container";
import Button from "@/components/ui/Button";
import { FadeIn } from "@/components/animations";

function NewsLetterBox() {
  const [email, setEmail] = useState("");
  const [submittedNote, setSubmittedNote] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmittedNote(
      "Newsletter subscriptions are not connected to a backend service yet, so your email was not stored."
    );
    setEmail("");
  };

  return (
    <section className="py-20 sm:py-24 bg-background">
      <Container>
        <FadeIn
          scroll
          y={16}
          className="relative overflow-hidden rounded-[2px] border border-border-strong bg-accent-soft p-8 sm:p-12 lg:p-16"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
                The Journal
              </p>
              <h2 className="font-display mt-3 text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-foreground">
                First look at new arrivals &amp; seasonal edits.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-foreground-muted">
                Preview upcoming drops and wardrobe essentials from Runway Era.
              </p>
            </div>

            <div>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-2.5 sm:flex-row sm:gap-0"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (submittedNote) setSubmittedNote("");
                  }}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 rounded-[2px] sm:rounded-r-none border border-border-strong bg-background px-4 py-3.5 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="sm:rounded-l-none sm:border-l-0 px-7 py-3.5"
                >
                  Notify Me
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </form>

              {submittedNote && (
                <p
                  role="status"
                  className="mt-3 rounded-[2px] border border-border bg-background px-4 py-2.5 text-xs leading-relaxed text-foreground"
                >
                  {submittedNote}
                </p>
              )}
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}

export default NewsLetterBox;
