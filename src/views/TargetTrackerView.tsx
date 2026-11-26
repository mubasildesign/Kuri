import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  BadgeCheck,
  Download,
  Flame,
  MessageCircle,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { KpiCard } from "@/components/KpiCard";
import { PageHeader } from "@/components/PageHeader";
import { TierBadge } from "@/components/TierBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CATEGORY_OPTIONS,
  CHANNEL_OPTIONS,
  createEmptyLead,
  EXAMPLE_LEAD_ID,
  PRESENCE_OPTIONS,
  STATUS_OPTIONS,
} from "../constants";
import { csvToLeads, downloadCsv, leadsToCsv } from "../utils/csv";
import { computePriorityScore, formatScore, getTier } from "../utils/scoring";
import type { Lead, Status, Tier } from "../types";

type SortKey =
  | "name"
  | "city"
  | "category"
  | "area"
  | "presence"
  | "reviews"
  | "rating"
  | "status"
  | "score"
  | "dateContacted"
  | "nextFollowUp";

type SortDir = "asc" | "desc";

const TIERS: Tier[] = ["Hot", "Warm", "Cool", "Low"];

const CONTACTED_STATUSES: Status[] = [
  "Contacted",
  "Replied",
  "Meeting set",
  "Proposal sent",
  "Won",
  "Lost",
  "Not interested",
];

interface TargetTrackerViewProps {
  leads: Lead[];
  cities: string[];
  activeCity: string;
  onLeadsChange: (leads: Lead[]) => void;
}

function cmpNullable(a: number | null, b: number | null, dir: SortDir): number {
  const av = a ?? -Infinity;
  const bv = b ?? -Infinity;
  return dir === "asc" ? av - bv : bv - av;
}

function cmpStr(a: string, b: string, dir: SortDir): number {
  const r = a.localeCompare(b, undefined, { sensitivity: "base" });
  return dir === "asc" ? r : -r;
}

const sheetField =
  "sheet-field border-transparent bg-transparent shadow-none hover:bg-muted";
const cellSelect = `sheet-field h-8 w-full min-w-36 rounded-lg border px-2 text-sm outline-none`;

export function TargetTrackerView({
  leads,
  cities,
  activeCity,
  onLeadsChange,
}: TargetTrackerViewProps) {
  const [cityFilter, setCityFilter] = useState<string>(activeCity);
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [pendingDelete, setPendingDelete] = useState<Lead | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [prevActive, setPrevActive] = useState(activeCity);
  if (prevActive !== activeCity) {
    setPrevActive(activeCity);
    if (cityFilter !== "all") setCityFilter(activeCity);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = leads.filter((lead) => {
      if (cityFilter !== "all" && lead.city !== cityFilter) return false;
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (categoryFilter !== "all" && lead.category !== categoryFilter) {
        return false;
      }
      const score = computePriorityScore(lead.reviews, lead.presence);
      const tier = getTier(score);
      if (tierFilter !== "all" && tier !== tierFilter) return false;
      if (q) {
        const hay = `${lead.name} ${lead.area} ${lead.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rows = [...rows].sort((a, b) => {
      const sa = computePriorityScore(a.reviews, a.presence);
      const sb = computePriorityScore(b.reviews, b.presence);
      switch (sortKey) {
        case "score":
          return sortDir === "asc" ? sa - sb : sb - sa;
        case "reviews":
          return cmpNullable(a.reviews, b.reviews, sortDir);
        case "rating":
          return cmpNullable(a.rating, b.rating, sortDir);
        case "name":
          return cmpStr(a.name, b.name, sortDir);
        case "city":
          return cmpStr(a.city, b.city, sortDir);
        case "category":
          return cmpStr(a.category, b.category, sortDir);
        case "area":
          return cmpStr(a.area, b.area, sortDir);
        case "presence":
          return cmpStr(a.presence, b.presence, sortDir);
        case "status":
          return cmpStr(a.status, b.status, sortDir);
        case "dateContacted":
          return cmpStr(a.dateContacted, b.dateContacted, sortDir);
        case "nextFollowUp":
          return cmpStr(a.nextFollowUp, b.nextFollowUp, sortDir);
        default:
          return 0;
      }
    });

    return rows;
  }, [
    leads,
    cityFilter,
    tierFilter,
    statusFilter,
    categoryFilter,
    search,
    sortKey,
    sortDir,
  ]);

  const stats = useMemo(() => {
    const scoped =
      cityFilter === "all" ? leads : leads.filter((l) => l.city === cityFilter);
    return {
      total: scoped.length,
      hot: scoped.filter(
        (l) => getTier(computePriorityScore(l.reviews, l.presence)) === "Hot",
      ).length,
      contacted: scoped.filter((l) => CONTACTED_STATUSES.includes(l.status))
        .length,
      won: scoped.filter((l) => l.status === "Won").length,
    };
  }, [leads, cityFilter]);

  function updateLead(id: string, patch: Partial<Lead>) {
    onLeadsChange(leads.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLead() {
    const city = cityFilter === "all" ? activeCity : cityFilter;
    const lead = createEmptyLead(city);
    onLeadsChange([lead, ...leads]);
    setEditingId(lead.id);
  }

  function deleteLead(id: string) {
    onLeadsChange(leads.filter((l) => l.id !== id));
    setPendingDelete(null);
    if (editingId === id) setEditingId(null);
  }

  function clearExample() {
    onLeadsChange(leads.filter((l) => l.id !== EXAMPLE_LEAD_ID));
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "score" ? "desc" : "asc");
    }
  }

  function exportCsv() {
    downloadCsv("kuri-leads.csv", leadsToCsv(leads));
  }

  function importCsv(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const imported = csvToLeads(text);
      if (imported.length === 0) {
        toast.error("No leads found in that CSV.");
        return;
      }
      const byId = new Map(leads.map((l) => [l.id, l]));
      for (const lead of imported) byId.set(lead.id, lead);
      onLeadsChange([...byId.values()]);
      toast.success(`Imported ${imported.length} leads`);
    };
    reader.readAsText(file);
  }

  const hasExample = leads.some((l) => l.id === EXAMPLE_LEAD_ID);
  const editing = leads.find((lead) => lead.id === editingId) ?? null;

  function SortBtn({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k;
    const Icon = !active ? ChevronsUpDown : sortDir === "asc" ? ArrowUp : ArrowDown;
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => toggleSort(k)}
        aria-sort={
          active ? (sortDir === "asc" ? "ascending" : "descending") : "none"
        }
      >
        {label}
        <Icon data-icon="inline-end" />
      </Button>
    );
  }

  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-5">
      <PageHeader
        title="Leads"
        description="Log prospects, sort by priority, and work Hot leads first."
        actions={
          <>
            <Button type="button" onClick={addLead}>
              <Plus data-icon="inline-start" />
              Add lead
            </Button>
            <Button type="button" variant="outline" onClick={exportCsv}>
              <Download data-icon="inline-start" />
              Export
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileRef.current?.click()}
            >
              <Upload data-icon="inline-start" />
              Import
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) importCsv(file);
                e.target.value = "";
              }}
            />
            {hasExample && (
              <Button type="button" variant="ghost" onClick={clearExample}>
                Clear example
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Total" value={stats.total} icon={Users} tone="ink" />
        <KpiCard label="Hot" value={stats.hot} icon={Flame} tone="clay" />
        <KpiCard
          label="Contacted"
          value={stats.contacted}
          icon={MessageCircle}
          tone="teal"
        />
        <KpiCard label="Won" value={stats.won} icon={BadgeCheck} tone="gold" />
      </div>

      <Card size="sm">
        <CardContent className="grid gap-3 pt-0 sm:grid-cols-2 lg:grid-cols-5">
          <ChoiceSelect
            ariaLabel="Filter by city"
            value={cityFilter}
            onValueChange={setCityFilter}
            options={[
              { value: "all", label: "All cities" },
              ...cities.map((city) => ({ value: city, label: city })),
            ]}
          />
          <ChoiceSelect
            ariaLabel="Filter by tier"
            value={tierFilter}
            onValueChange={setTierFilter}
            options={[
              { value: "all", label: "All tiers" },
              ...TIERS.map((tier) => ({ value: tier, label: tier })),
            ]}
          />
          <ChoiceSelect
            ariaLabel="Filter by status"
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: "all", label: "All statuses" },
              ...STATUS_OPTIONS.map((status) => ({
                value: status,
                label: status,
              })),
            ]}
          />
          <ChoiceSelect
            ariaLabel="Filter by category"
            value={categoryFilter}
            onValueChange={setCategoryFilter}
            options={[
              { value: "all", label: "All categories" },
              ...CATEGORY_OPTIONS.map((category) => ({
                value: category,
                label: category,
              })),
            ]}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, area, notes"
            aria-label="Search leads"
          />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 lg:hidden">
        {filtered.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No leads match</EmptyTitle>
              <EmptyDescription>
                Add a lead or widen the filters.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          filtered.map((lead) => {
            const score = computePriorityScore(lead.reviews, lead.presence);
            return (
              <Card key={lead.id} size="sm">
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center gap-2">
                    {lead.name || "Untitled lead"}
                    <TierBadge tier={getTier(score)} />
                  </CardTitle>
                  <CardDescription>
                    {[lead.city, lead.area, lead.status].filter(Boolean).join(" · ")}
                    {lead.nextFollowUp ? ` · Follow-up ${lead.nextFollowUp}` : ""}
                  </CardDescription>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingId(lead.id)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setPendingDelete(lead)}
                    >
                      <Trash2 data-icon="inline-start" />
                      Delete
                    </Button>
                  </div>
                </CardHeader>
              </Card>
            );
          })
        )}
      </div>

      <Card className="hidden lg:block">
        <CardContent className="px-0">
          <Table className="min-w-[92rem]">
            <TableHeader>
              <TableRow>
                <TableHead>
                  <SortBtn label="Name" k="name" />
                </TableHead>
                <TableHead>
                  <SortBtn label="City" k="city" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Category" k="category" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Area" k="area" />
                </TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>
                  <SortBtn label="Presence" k="presence" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Reviews" k="reviews" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Rating" k="rating" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Score" k="score" />
                </TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>
                  <SortBtn label="Status" k="status" />
                </TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>
                  <SortBtn label="Contacted" k="dateContacted" />
                </TableHead>
                <TableHead>
                  <SortBtn label="Follow-up" k="nextFollowUp" />
                </TableHead>
                <TableHead>Notes</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={16} className="py-10 text-center">
                    No leads match these filters. Add a lead or widen filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((lead) => {
                  const score = computePriorityScore(
                    lead.reviews,
                    lead.presence,
                  );
                  const tier = getTier(score);
                  return (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-56`}
                          value={lead.name}
                          aria-label="Name"
                          onChange={(e) =>
                            updateLead(lead.id, { name: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <select
                          className={cellSelect}
                          aria-label="City"
                          value={lead.city}
                          onChange={(e) =>
                            updateLead(lead.id, { city: e.target.value })
                          }
                        >
                          {!cities.includes(lead.city) && lead.city && (
                            <option value={lead.city}>{lead.city}</option>
                          )}
                          {cities.map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <select
                          className={cellSelect}
                          aria-label="Category"
                          value={lead.category}
                          onChange={(e) =>
                            updateLead(lead.id, { category: e.target.value })
                          }
                        >
                          {!CATEGORY_OPTIONS.includes(lead.category) &&
                            lead.category && (
                              <option value={lead.category}>
                                {lead.category}
                              </option>
                            )}
                          {CATEGORY_OPTIONS.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-28`}
                          value={lead.area}
                          aria-label="Area"
                          onChange={(e) =>
                            updateLead(lead.id, { area: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-32`}
                          value={lead.phone}
                          aria-label="Phone"
                          onChange={(e) =>
                            updateLead(lead.id, { phone: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <select
                          className={cellSelect}
                          aria-label="Presence"
                          value={lead.presence}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              presence: e.target.value as Lead["presence"],
                            })
                          }
                        >
                          {PRESENCE_OPTIONS.map((presence) => (
                            <option key={presence} value={presence}>
                              {presence}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-16`}
                          type="number"
                          min={0}
                          aria-label="Reviews"
                          value={lead.reviews ?? ""}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              reviews:
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value),
                            })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-16`}
                          type="number"
                          min={0}
                          max={5}
                          step={0.1}
                          aria-label="Rating"
                          value={lead.rating ?? ""}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              rating:
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value),
                            })
                          }
                        />
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatScore(score)}
                      </TableCell>
                      <TableCell>
                        <TierBadge tier={tier} />
                      </TableCell>
                      <TableCell>
                        <select
                          className={cellSelect}
                          aria-label="Status"
                          value={lead.status}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              status: e.target.value as Status,
                            })
                          }
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <select
                          className={cellSelect}
                          aria-label="Channel"
                          value={lead.channel}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              channel: e.target.value as Lead["channel"],
                            })
                          }
                        >
                          <option value="">None</option>
                          {CHANNEL_OPTIONS.map((channel) => (
                            <option key={channel} value={channel}>
                              {channel}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-36`}
                          type="date"
                          aria-label="Date contacted"
                          value={lead.dateContacted}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              dateContacted: e.target.value,
                            })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-36`}
                          type="date"
                          aria-label="Next follow-up"
                          value={lead.nextFollowUp}
                          onChange={(e) =>
                            updateLead(lead.id, {
                              nextFollowUp: e.target.value,
                            })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className={`${sheetField} min-w-56`}
                          aria-label="Notes"
                          value={lead.notes}
                          onChange={(e) =>
                            updateLead(lead.id, { notes: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete ${lead.name || "lead"}`}
                          onClick={() => setPendingDelete(lead)}
                        >
                          <Trash2 />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditingId(null)}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.name || "Edit lead"}</DialogTitle>
            <DialogDescription>
              Changes save as you type. Score updates from reviews and presence.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <LeadEditor
              lead={editing}
              cities={cities}
              onChange={(patch) => updateLead(editing.id, patch)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {pendingDelete?.name || "this lead"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes the lead from your pipeline.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => pendingDelete && deleteLead(pendingDelete.id)}
            >
              Delete lead
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function LeadEditor({
  lead,
  cities,
  onChange,
}: {
  lead: Lead;
  cities: string[];
  onChange: (patch: Partial<Lead>) => void;
}) {
  const score = computePriorityScore(lead.reviews, lead.presence);
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="lead-name">Name</FieldLabel>
        <Input
          id="lead-name"
          value={lead.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel>City</FieldLabel>
          <ChoiceSelect
            ariaLabel="City"
            value={lead.city}
            onValueChange={(city) => onChange({ city })}
            options={[
              ...(!cities.includes(lead.city) && lead.city
                ? [{ value: lead.city, label: lead.city }]
                : []),
              ...cities.map((city) => ({ value: city, label: city })),
            ]}
          />
        </Field>
        <Field>
          <FieldLabel>Category</FieldLabel>
          <ChoiceSelect
            ariaLabel="Category"
            value={lead.category}
            onValueChange={(category) => onChange({ category })}
            options={[
              ...(!CATEGORY_OPTIONS.includes(lead.category) && lead.category
                ? [{ value: lead.category, label: lead.category }]
                : []),
              ...CATEGORY_OPTIONS.map((category) => ({
                value: category,
                label: category,
              })),
            ]}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lead-area">Area</FieldLabel>
          <Input
            id="lead-area"
            value={lead.area}
            onChange={(e) => onChange({ area: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lead-phone">Phone</FieldLabel>
          <Input
            id="lead-phone"
            value={lead.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Presence</FieldLabel>
          <ChoiceSelect
            ariaLabel="Presence"
            value={lead.presence}
            onValueChange={(presence) =>
              onChange({ presence: presence as Lead["presence"] })
            }
            options={PRESENCE_OPTIONS.map((presence) => ({
              value: presence,
              label: presence,
            }))}
          />
        </Field>
        <Field>
          <FieldLabel>Status</FieldLabel>
          <ChoiceSelect
            ariaLabel="Status"
            value={lead.status}
            onValueChange={(status) => onChange({ status: status as Status })}
            options={STATUS_OPTIONS.map((status) => ({
              value: status,
              label: status,
            }))}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lead-reviews">Reviews</FieldLabel>
          <Input
            id="lead-reviews"
            type="number"
            min={0}
            value={lead.reviews ?? ""}
            onChange={(e) =>
              onChange({
                reviews: e.target.value === "" ? null : Number(e.target.value),
              })
            }
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lead-rating">Rating</FieldLabel>
          <Input
            id="lead-rating"
            type="number"
            min={0}
            max={5}
            step={0.1}
            value={lead.rating ?? ""}
            onChange={(e) =>
              onChange({
                rating: e.target.value === "" ? null : Number(e.target.value),
              })
            }
          />
        </Field>
      </div>
      <Field>
        <FieldLabel>Channel</FieldLabel>
        <ChoiceSelect
          ariaLabel="Channel"
          value={lead.channel || "none"}
          onValueChange={(channel) =>
            onChange({
              channel: channel === "none" ? "" : (channel as Lead["channel"]),
            })
          }
          options={[
            { value: "none", label: "None" },
            ...CHANNEL_OPTIONS.map((channel) => ({
              value: channel,
              label: channel,
            })),
          ]}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="lead-contacted">Date contacted</FieldLabel>
          <Input
            id="lead-contacted"
            type="date"
            value={lead.dateContacted}
            onChange={(e) => onChange({ dateContacted: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lead-follow">Next follow-up</FieldLabel>
          <Input
            id="lead-follow"
            type="date"
            value={lead.nextFollowUp}
            onChange={(e) => onChange({ nextFollowUp: e.target.value })}
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="lead-notes">Notes</FieldLabel>
        <Input
          id="lead-notes"
          value={lead.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
        />
      </Field>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        Score {formatScore(score)}
        <TierBadge tier={getTier(score)} />
      </p>
    </FieldGroup>
  );
}
