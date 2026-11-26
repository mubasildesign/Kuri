import { useMemo, useState, type FormEvent } from "react";
import { Copy, Map } from "lucide-react";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import { PageHeader } from "@/components/PageHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SEARCH_CATEGORIES } from "../constants";
import { useToast } from "../hooks/useToast";
import type { AreasByCity } from "../types";

interface MapsSearchesViewProps {
  activeCity: string;
  areasByCity: AreasByCity;
  onAreasChange: (areas: AreasByCity) => void;
}

function CopyButton({ text }: { text: string }) {
  const { toast } = useToast();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        toast("Copied");
      }}
    >
      <Copy data-icon="inline-start" />
      Copy
    </Button>
  );
}

function SearchRow({ query }: { query: string }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2">
      <code className="min-w-0 flex-1 truncate text-sm">{query}</code>
      <CopyButton text={query} />
    </li>
  );
}

export function MapsSearchesView({
  activeCity,
  areasByCity,
  onAreasChange,
}: MapsSearchesViewProps) {
  const areas = areasByCity[activeCity] ?? [];
  const [newArea, setNewArea] = useState("");
  const [sweepTerm, setSweepTerm] = useState("restaurants");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const allTerms = useMemo(
    () => [...new Set(Object.values(SEARCH_CATEGORIES).flat())],
    [],
  );

  const googleOps = [
    `site:facebook.com ${activeCity} restaurant`,
    `site:facebook.com ${activeCity} manufacturing`,
    `site:facebook.com ${activeCity} transport`,
    `site:instagram.com ${activeCity} salon`,
    `${activeCity} manufacturers -site:indiamart.com`,
    `${activeCity} logistics company contact number`,
    `${activeCity} software company`,
    `${activeCity} caterers -site:zomato.com -site:swiggy.com`,
    `${activeCity} coaching centre contact number`,
  ];

  function addArea(e: FormEvent) {
    e.preventDefault();
    const trimmed = newArea.trim();
    if (!trimmed) return;
    if (areas.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setNewArea("");
      return;
    }
    onAreasChange({
      ...areasByCity,
      [activeCity]: [...areas, trimmed],
    });
    setNewArea("");
  }

  function removeArea(area: string) {
    onAreasChange({
      ...areasByCity,
      [activeCity]: areas.filter((a) => a !== area),
    });
  }

  function commitRename() {
    if (!renaming) return;
    const next = renameValue.trim();
    if (!next || next === renaming) {
      setRenaming(null);
      return;
    }
    onAreasChange({
      ...areasByCity,
      [activeCity]: areas.map((a) => (a === renaming ? next : a)),
    });
    setRenaming(null);
  }

  const firstCategory = Object.keys(SEARCH_CATEGORIES)[0];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        title="Maps searches"
        description={
          <>
            Ready-made Google Maps queries for{" "}
            <span className="font-medium text-foreground">{activeCity}</span>.
            Copy one, paste it into Maps, and flag weak digital presence.
          </>
        }
      />

      <Accordion type="multiple" defaultValue={firstCategory ? [firstCategory] : []}>
        {Object.entries(SEARCH_CATEGORIES).map(([category, terms]) => (
          <AccordionItem key={category} value={category}>
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                {category}
                <Badge variant="outline">{terms.length}</Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-2">
                {terms.map((term) => (
                  <SearchRow key={term} query={`${term} in ${activeCity}`} />
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card>
        <CardHeader>
          <CardTitle>Areas in {activeCity}</CardTitle>
          <CardDescription>
            Localities for area-sweep searches. Trichy ships with seeds; other
            cities start empty.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <form onSubmit={addArea} className="flex gap-2">
            <Field className="flex-1">
              <FieldLabel htmlFor="new-area" className="sr-only">
                Locality
              </FieldLabel>
              <Input
                id="new-area"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                placeholder="Add locality"
              />
            </Field>
            <Button type="submit">Add</Button>
          </form>
          {areas.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Map />
                </EmptyMedia>
                <EmptyTitle>No areas yet</EmptyTitle>
                <EmptyDescription>
                  Add a few localities to generate sweep queries.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {areas.map((area) => (
                <li key={area}>
                  {renaming === area ? (
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitRename();
                      }}
                    >
                      <Input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        aria-label={`Rename ${area}`}
                        autoFocus
                        className="w-40"
                      />
                      <Button type="submit" size="sm">
                        Save
                      </Button>
                    </form>
                  ) : (
                    <Badge variant="outline" className="h-8 gap-1 px-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRenaming(area);
                          setRenameValue(area);
                        }}
                      >
                        {area}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeArea(area)}
                        aria-label={`Remove ${area}`}
                        className="text-muted-foreground"
                      >
                        ×
                      </button>
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Area sweep</CardTitle>
          <CardDescription>
            Pick a term. Kuri builds one query for every locality.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ChoiceSelect
            ariaLabel="Sweep term"
            value={sweepTerm}
            onValueChange={setSweepTerm}
            options={allTerms.map((term) => ({ value: term, label: term }))}
            triggerClassName="max-w-sm"
          />
          {areas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add areas above to enable sweeps.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {areas.map((area) => (
                <SearchRow
                  key={area}
                  query={`${sweepTerm} in ${area} ${activeCity}`}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Google operators</CardTitle>
          <CardDescription>
            Open these in Google Search, not Maps, to find social-only
            businesses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2">
            {googleOps.map((query) => (
              <SearchRow key={query} query={query} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
