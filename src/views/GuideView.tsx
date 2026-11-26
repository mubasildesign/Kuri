import { PageHeader } from "@/components/PageHeader";
import { TierBadge } from "@/components/TierBadge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Tier } from "../types";

const STEPS = [
  {
    n: "1",
    title: "Search widely",
    body: "Use Discover or Maps Searches across shops, clinics, factories, transport, SaaS, and more. Switch the active city to cover Trichy, nearby towns, and major TN cities.",
  },
  {
    n: "2",
    title: "Flag weak digital presence",
    body: "Prefer listings with no website, Maps-only, or social-only pages. Those businesses are open to websites, apps, software, SEO/AEO, marketing, and AI, not just a brochure site.",
  },
  {
    n: "3",
    title: "Add to Leads",
    body: "Log the lead with city, category, presence, and reviews. Priority scoring helps you work the best gaps first.",
  },
  {
    n: "4",
    title: "Pitch as a growth partner",
    body: "Open Templates, personalize, and offer a free digital snapshot covering web, apps, software, marketing, SEO/AEO, and AI integration.",
  },
];

const TIERS: { tier: Tier; meaning: string }[] = [
  {
    tier: "Hot",
    meaning: "Strong trust signal and a clear digital gap. Reach out first.",
  },
  { tier: "Warm", meaning: "Good opportunity. Schedule soon." },
  { tier: "Cool", meaning: "Worth a note. Lower urgency." },
  {
    tier: "Low",
    meaning: "Weak gap or little social proof. Deprioritize.",
  },
];

interface GuideViewProps {
  activeCity: string;
}

export function GuideView({ activeCity }: GuideViewProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="How to use Kuri"
        description={
          <>
            Find businesses in{" "}
            <span className="font-medium text-foreground">{activeCity}</span>{" "}
            that need a digital growth partner: websites, applications,
            software, marketing, SEO/AEO, and AI.
          </>
        }
      />

      <ol className="flex flex-col gap-3">
        {STEPS.map((step) => (
          <li key={step.n}>
            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Badge>{step.n}</Badge>
                  {step.title}
                </CardTitle>
                <CardDescription>{step.body}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ol>

      <Card>
        <CardHeader>
          <CardTitle>What you sell</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
            <li>Websites and web applications</li>
            <li>Mobile / desktop apps and custom software</li>
            <li>Digital marketing, SEO, and AEO</li>
            <li>AI integration: chat, automation, copilots, lead handling</li>
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Good lead</CardTitle>
            <CardDescription>
              Active business with reviews or footfall, a weak digital
              presence, and room to grow. Includes local SMEs and mid-size
              industry or B2B.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Weak lead</CardTitle>
            <CardDescription>
              Already mature digitally, unclear if operating, or a large
              national with an in-house team that will not buy from outreach.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Priority tiers</CardTitle>
          <CardDescription>
            Score is review strength plus the size of the digital gap.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-3">
            {TIERS.map(({ tier, meaning }) => (
              <li key={tier} className="flex items-start gap-3 text-sm">
                <TierBadge tier={tier} />
                <span className="text-muted-foreground">{meaning}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle>Active city</CardTitle>
          <CardDescription>
            The city switcher re-scopes Discover, Maps Searches, and Templates,
            and defaults the Leads filter. Use All cities on the dashboard for
            a statewide queue.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
