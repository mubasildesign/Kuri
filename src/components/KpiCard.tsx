import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

export type KpiTone = "ink" | "clay" | "rose" | "gold" | "teal";

const TONE: Record<
  KpiTone,
  { card: string; chip: string; icon: string; value: string }
> = {
  ink: {
    card: "bg-card",
    chip: "bg-[#e8eef4]",
    icon: "text-[#1a2332]",
    value: "text-foreground",
  },
  clay: {
    card: "bg-[#fff6f3]",
    chip: "bg-[#f8e4dc]",
    icon: "text-[#b54432]",
    value: "text-[#8c2f22]",
  },
  rose: {
    card: "bg-[#fff5f6]",
    chip: "bg-[#fde2e6]",
    icon: "text-[#9f1239]",
    value: "text-[#9f1239]",
  },
  gold: {
    card: "bg-[#fffaf0]",
    chip: "bg-[#efe4c8]",
    icon: "text-[#8a6418]",
    value: "text-[#6a4a16]",
  },
  teal: {
    card: "bg-[#f3faf8]",
    chip: "bg-[#d7efe9]",
    icon: "text-[#1f6f66]",
    value: "text-[#155e56]",
  },
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: KpiTone;
}) {
  const style = TONE[tone];
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 shadow-[0_1px_0_rgb(26_35_50_/_4%)]",
        style.card,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg",
            style.chip,
          )}
        >
          <Icon className={cn("size-4", style.icon)} aria-hidden />
        </span>
      </div>
      <p
        className={cn(
          "font-heading text-3xl font-semibold tabular-nums leading-none",
          style.value,
        )}
      >
        {value}
      </p>
    </div>
  );
}
