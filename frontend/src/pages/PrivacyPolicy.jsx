import Container from "@/components/layout/Container";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

function PrivacyPolicy() {
  useDocumentMeta({
    title: "Privacy Policy",
    description: "Read how Runway Era collects, uses, and protects your personal information.",
  });
  return (
    <div className="border-t border-border bg-background">
      <div className="border-b border-border bg-surface py-12 sm:py-16">
        <Container size="narrow">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Legal
          </p>
          <h1 className="font-display mt-2 text-3xl sm:text-5xl text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs uppercase tracking-[0.1em] text-foreground-subtle">
            Effective Date: 21 Feb 2025
          </p>
        </Container>
      </div>

      <Container size="narrow" className="py-12 sm:py-16 text-sm sm:text-base leading-relaxed text-foreground-muted space-y-8">
        <p>
          <span className="font-medium text-foreground">RunwayEra</span> (&ldquo;we,&rdquo;
          &ldquo;our,&rdquo; &ldquo;us&rdquo;) respects your privacy and is committed to protecting
          your personal data. This Privacy Policy explains how we collect, use, and safeguard your
          information when you visit our website.
        </p>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            1. Information We Collect
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Personal Information: When you create an account or place an order, we may collect your name, email, shipping address, and phone number.</li>
            <li>Payment Information: Payment details (if entered) are managed by third-party providers (e.g., Stripe) and are not stored on our servers.</li>
            <li>Cookies &amp; Analytics: We may use cookies to enhance your browsing experience and track website performance.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>To provide and manage your account.</li>
            <li>To process orders.</li>
            <li>To improve our website and customer experience.</li>
            <li>To send updates, promotions, or relevant offers (optional).</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            3. Data Security
          </h2>
          <p>
            We implement standard security measures to protect your personal data. However, no
            method of transmission or storage can guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            4. Third-Party Services
          </h2>
          <p>
            We may use third-party services (e.g., payment gateways, media hosting). These services
            have their own privacy policies, and we encourage you to review them.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            5. Your Rights
          </h2>
          <p>
            You have the right to request access, correction, or deletion of your data. Contact us
            at{" "}
            <a href="mailto:lokesh21980@gmail.com" className="text-foreground underline underline-offset-4">
              lokesh21980@gmail.com
            </a>{" "}
            for any privacy-related concerns.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-foreground">
            6. Updates to This Policy
          </h2>
          <p>
            We may update this Privacy Policy periodically. Any changes will be posted here with an
            updated effective date.
          </p>
        </section>
      </Container>
    </div>
  );
}

export default PrivacyPolicy;
