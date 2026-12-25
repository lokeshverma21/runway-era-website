import Container from "@/components/layout/Container";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

function Terms() {
  useDocumentMeta({
    title: "Terms & Conditions",
    description: "Terms and conditions governing use of the Runway Era storefront.",
  });
  return (
    <div className="border-t border-border bg-background">
      <div className="border-b border-border bg-surface py-12 sm:py-16">
        <Container size="narrow">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Legal
          </p>
          <h1 className="font-display mt-2 text-3xl sm:text-5xl text-foreground">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-xs uppercase tracking-[0.1em] text-foreground-subtle">
            Effective Date: 21 Feb 2025
          </p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 sm:py-16 text-sm sm:text-base leading-relaxed text-foreground-muted space-y-8">
        <p>
          By accessing RunwayEra (&ldquo;Website&rdquo;), you agree to these Terms &amp; Conditions.
          If you do not agree, please do not use this site.
        </p>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            1. Use of the Website
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>This website is for personal, non-commercial use.</li>
            <li>You must be at least 13 years old to use this site.</li>
            <li>We reserve the right to modify or discontinue any part of the website without notice.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            2. Orders &amp; Payments
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>While you can place orders, payments are optional since this is a personal learning project.</li>
            <li>We do not guarantee product availability or shipping as this project is for educational purposes.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            3. Intellectual Property
          </h2>
          <p>
            All content, including logos, images, and text, is owned by RunwayEra and may not be
            used without permission.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            4. Limitation of Liability
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>We are not responsible for any errors, interruptions, or security breaches.</li>
            <li>We do not provide warranties regarding the accuracy of information on the website.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            5. Disclaimer
          </h2>
          <p>
            This website is a hobby or personal project by the developer and is not intended for
            actual commercial use.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            6. Image Ownership Disclaimer
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>All images featured on this website belong to their respective owners. If you believe an image is being used improperly, please contact us for resolution.</li>
            <li className="space-x-4">
              <span>Images sourced from:</span>
              <a href="https://unsplash.com/" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
                Unsplash
              </a>
              <a href="https://www.pexels.com/" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
                Pexels
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            7. Changes to Terms
          </h2>
          <p>
            We may update these Terms &amp; Conditions from time to time. Continued use of the
            website signifies acceptance of the updated terms.
          </p>
        </section>

        <p>
          For any questions, contact us at{" "}
          <a href="mailto:lokesh21980@gmail.com" className="text-foreground underline underline-offset-4">
            lokesh21980@gmail.com
          </a>
          .
        </p>
      </Container>
    </div>
  );
}

export default Terms;
