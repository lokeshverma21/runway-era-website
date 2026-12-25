import { Headphones, RefreshCw, RotateCcw } from "lucide-react";
import Container from "@/components/layout/Container";
import { StaggerGroup, StaggerItem } from "@/components/animations";

const POLICIES = [
  {
    index: "01",
    icon: RefreshCw,
    title: "Easy Exchange",
    description: "Straightforward size and style exchanges on eligible orders.",
  },
  {
    index: "02",
    icon: RotateCcw,
    title: "7-Day Return Policy",
    description: "Simple returns within 7 days of receiving your order.",
  },
  {
    index: "03",
    icon: Headphones,
    title: "Customer Support",
    description: "Reach out anytime at lokeshverma.tech@gmail.com for assistance.",
  },
];

function OurPolicy() {
  return (
    <section className="border-y border-border bg-surface py-14 sm:py-16">
      <Container>
        <StaggerGroup className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          {POLICIES.map(({ index, icon: Icon, title, description }) => (
            <StaggerItem
              key={title}
              className="group flex flex-col py-7 first:pt-0 last:pb-0 sm:py-2 sm:px-8 sm:first:pl-0 sm:last:pr-0"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-background text-foreground transition-colors group-hover:border-border-strong group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <span className="font-display text-xs font-bold tracking-[0.1em] text-foreground-subtle group-hover:text-accent transition-colors">
                  {index}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                {title}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-foreground-muted">
                {description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}

export default OurPolicy;
