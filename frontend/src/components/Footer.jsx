import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";

const SHOP_LINKS = [
  { label: "All Collections", to: "/collection" },
  { label: "Women", to: "/collection?category=Women" },
  { label: "Men", to: "/collection?category=Men" },
  { label: "Kids", to: "/collection?category=Kids" },
  { label: "Winterwear", to: "/collection?type=Winterwear" },
];

const COMPANY_LINKS = [
  { label: "About Runway Era", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms" },
];

const SERVICE_LINKS = [
  { label: "My Orders", to: "/orders" },
  { label: "Shopping Bag", to: "/cart" },
  { label: "Sign In", to: "/login" },
];

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border bg-surface-muted text-foreground">
      <Container className="py-16 sm:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="w-fit" aria-label="Runway Era home">
              <img
                src={assets.logowhite}
                alt="Runway Era"
                className="w-28 sm:w-32 object-contain mix-blend-multiply"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-foreground-muted">
              Discover the latest trends, timeless essentials, and effortless fashion in one place.
              Curated apparel designed for everyday statements.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
              Shop
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-foreground-muted">
              {SHOP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
              Company
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-foreground-muted">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
              Customer Care
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-foreground-muted">
              {SERVICE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <a
                  href="mailto:lokeshverma.tech@gmail.com"
                  className="text-foreground transition-colors hover:text-accent break-all"
                >
                  lokeshverma.tech@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-xs text-foreground-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Runway Era. All rights reserved.</p>
          <a
            href="https://lokeshverma.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground-muted transition-colors hover:text-foreground"
          >
            Built by lokeshverma.in
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
