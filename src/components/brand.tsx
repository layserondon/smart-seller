import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
};

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-9 w-9", className)}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path d="M10 13.5H24.5L30 18.5H15.5L10 13.5Z" fill="var(--hero)" />
      <path d="M10 21.5H24.5L30 26.5H15.5L10 21.5Z" fill="var(--hero)" />
      <circle cx="11" cy="28.5" r="2" fill="var(--hero)" />
    </svg>
  );
}

export function Brand({ className, compact = false, inverted = false }: BrandProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark className={inverted ? "text-signal" : "text-primary"} />
      {!compact ? (
        <div className="leading-none">
          <span
            className={cn(
              "block text-lg font-bold tracking-[-0.04em]",
              inverted ? "text-white" : "text-foreground",
            )}
          >
            Smart Seller
          </span>
          <span
            className={cn(
              "mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em]",
              inverted ? "text-white/50" : "text-muted-foreground",
            )}
          >
            by AvengerCode
          </span>
        </div>
      ) : null}
    </div>
  );
}
