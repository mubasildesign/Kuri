import { Badge } from "@/components/ui/badge";
import type { Tier } from "../types";

const TIER_VARIANT: Record<
  Tier,
  "default" | "secondary" | "outline" | "ghost"
> = {
  Hot: "default",
  Warm: "secondary",
  Cool: "outline",
  Low: "ghost",
};

export function TierBadge({ tier }: { tier: Tier }) {
  return <Badge variant={TIER_VARIANT[tier]}>{tier}</Badge>;
}
