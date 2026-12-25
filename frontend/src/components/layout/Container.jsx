import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  narrow: "max-w-4xl px-4 sm:px-6",
  default: "max-w-[1440px] px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]",
  wide: "max-w-[1600px] px-4 sm:px-8 lg:px-12",
  full: "w-full px-0",
};

export function Container({
  as: Tag = "div",
  size = "default",
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn("mx-auto w-full", SIZE_CLASSES[size] || SIZE_CLASSES.default, className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

export default Container;
