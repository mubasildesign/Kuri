import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Flame,
  TriangleAlert,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { PageHeader } from "@/components/PageHeader";
import { TierBadge } from "@/components/TierBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardAction,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Lead } from "../types";
import {
  buildDashboardQueues,
  buildDashboardStats,
  scopeLeadsByCity,
} from "../utils/followUps";
import { computePriorityScore, formatScore, getTier } from "../utils/scoring";

interface DashboardViewProps {
  leads: Lead[];
  activeCity: string;
  onOpenLeads: () => void;
  onOpenGuide: () => void;
}

function QueueSection({
  title,
  hint,
  icon: Icon,
  tone,
  leads,
  empty,
  dateLabel,
  onOpenLeads,
}: {
  title: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
  leads: Lead[];
  empty: string;
  dateLabel?: "followUp" | "none";
  onOpenLeads: () => void;
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <span className={`grid size-7 place-items-center rounded-lg ${tone}`}>
            <Icon className="size-3.5" />
          </span>
          {title}
          <Badge variant="outline">{leads.length}</Badge>
        </CardTitle>
        <CardDescription>{hint}</CardDescription>
      </CardHeader>
      {leads.length === 0 ? (
        <CardContent>
          <Empty className="border-0 p-2">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon />
              </EmptyMedia>
              <EmptyTitle>Clear</EmptyTitle>
              <EmptyDescription>{empty}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      ) : (
        <CardContent className="px-0">
          <ul className="flex flex-col">
            {leads.slice(0, 8).map((lead) => {
              const score = computePriorityScore(lead.reviews, lead.presence);
              const tier = getTier(score);
              return (
                <li
                  key={lead.id}
                  className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{lead.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[lead.city, lead.area].filter(Boolean).join(" · ")}
                      {dateLabel === "followUp" && lead.nextFollowUp
                        ? ` · Follow-up ${lead.nextFollowUp}`
                        : ""}
                      {` · ${lead.status}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <TierBadge tier={tier} />
                    <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                      {formatScore(score)}
                    </span>
                    <Button variant="ghost" size="sm" onClick={onOpenLeads}>
                      Open
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      )}
      {leads.length > 8 && (
        <CardFooter>
          <Button variant="link" onClick={onOpenLeads}>
            View all {leads.length} in Leads
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

export function DashboardView({
  leads,
  activeCity,
  onOpenLeads,
  onOpenGuide,
}: DashboardViewProps) {
  const [cityScope, setCityScope] = useState<"active" | "all">("active");

  const scoped = useMemo(
    () => scopeLeadsByCity(leads, cityScope === "all" ? "all" : activeCity),
    [leads, cityScope, activeCity],
  );

  const stats = useMemo(() => buildDashboardStats(scoped), [scoped]);
  const queues = useMemo(() => buildDashboardQueues(scoped), [scoped]);
  const scopeLabel = cityScope === "all" ? "All cities" : activeCity;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        title="Today's work"
        description={
          <>
            Follow-ups and Hot prospects for{" "}
            <span className="font-medium text-foreground">{scopeLabel}</span>.
          </>
        }
        actions={
          <>
            <ToggleGroup
              type="single"
              value={cityScope}
              variant="outline"
              spacing={0}
              onValueChange={(value) => {
                if (value === "active" || value === "all") setCityScope(value);
              }}
            >
              <ToggleGroupItem value="active">{activeCity}</ToggleGroupItem>
              <ToggleGroupItem value="all">All cities</ToggleGroupItem>
            </ToggleGroup>
            <Button onClick={onOpenLeads}>
              Open Leads
              <ArrowRight data-icon="inline-end" />
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total" value={stats.total} icon={Users} tone="ink" />
        <KpiCard label="Hot" value={stats.hot} icon={Flame} tone="clay" />
        <KpiCard
          label="Overdue"
          value={stats.overdue}
          icon={TriangleAlert}
          tone="rose"
        />
        <KpiCard
          label="Due today"
          value={stats.dueToday}
          icon={CalendarDays}
          tone="gold"
        />
        <KpiCard
          label="Not contacted"
          value={stats.notContacted}
          icon={UserRound}
          tone="teal"
        />
      </div>

      <div className="flex flex-col gap-4">
        <QueueSection
          title="Overdue follow-ups"
          hint="Past due dates that still need a reply or next step."
          icon={TriangleAlert}
          tone="bg-[#fde2e6] text-[#9f1239]"
          leads={queues.overdue}
          empty="No overdue follow-ups."
          dateLabel="followUp"
          onOpenLeads={onOpenLeads}
        />
        <QueueSection
          title="Due today"
          hint="Scheduled for today. Work these before the day ends."
          icon={CalendarDays}
          tone="bg-[#efe4c8] text-[#8a6418]"
          leads={queues.dueToday}
          empty="Nothing due today."
          dateLabel="followUp"
          onOpenLeads={onOpenLeads}
        />
        <QueueSection
          title="Hot, not contacted"
          hint="Highest priority gaps you have not reached yet."
          icon={Flame}
          tone="bg-[#f8e4dc] text-[#b54432]"
          leads={queues.hotNotContacted}
          empty="No Hot leads waiting for first contact."
          dateLabel="none"
          onOpenLeads={onOpenLeads}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New to Kuri?</CardTitle>
          <CardDescription>
            Skim the short guide for the prospecting workflow.
          </CardDescription>
          <CardAction>
            <Button variant="outline" onClick={onOpenGuide}>
              <BookOpen data-icon="inline-start" />
              How to use Kuri
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
