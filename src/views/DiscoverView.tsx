import { useMemo, useState, type FormEvent } from "react";
import { ExternalLink, Eye, EyeOff, MapPinned, Search } from "lucide-react";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import { PageHeader } from "@/components/PageHeader";
import { TierBadge } from "@/components/TierBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SEARCH_CATEGORIES, MAPS_DEMO_KEY_URL } from "../constants";
import { useToast } from "../hooks/useToast";
import type { AreasByCity, Lead, PlaceResult } from "../types";
import {
  buildSearchQuery,
  guessAreaFromAddress,
  isProspectPresence,
  searchPlacesPage,
} from "../utils/places";
import { computePriorityScore, formatScore, getTier } from "../utils/scoring";

interface DiscoverViewProps {
  activeCity: string;
  areasByCity: AreasByCity;
  leads: Lead[];
  placesApiKey: string;
  onPlacesApiKeyChange: (key: string) => void;
  onAddLead: (lead: Lead) => void;
}

export function DiscoverView({
  activeCity,
  areasByCity,
  leads,
  placesApiKey,
  onPlacesApiKeyChange,
  onAddLead,
}: DiscoverViewProps) {
  const { toast } = useToast();
  const categories = Object.keys(SEARCH_CATEGORIES);
  const [category, setCategory] = useState(categories[0] ?? "Food & Catering");
  const terms = SEARCH_CATEGORIES[category] ?? [];
  const [term, setTerm] = useState(terms[0] ?? "restaurants");
  const areas = areasByCity[activeCity] ?? [];
  const [area, setArea] = useState("all");
  const [keyDraft, setKeyDraft] = useState(placesApiKey);
  const [showKey, setShowKey] = useState(false);
  const [prospectsOnly, setProspectsOnly] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<PlaceResult[][]>([]);
  const [tokensAfter, setTokensAfter] = useState<(string | null)[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastQuery, setLastQuery] = useState("");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [activeKey, setActiveKey] = useState("");

  const existingNames = useMemo(
    () =>
      new Set(
        leads
          .filter((l) => l.city === activeCity)
          .map((l) => l.name.trim().toLowerCase()),
      ),
    [leads, activeCity],
  );

  const [prevCategory, setPrevCategory] = useState(category);
  if (prevCategory !== category) {
    setPrevCategory(category);
    const nextTerms = SEARCH_CATEGORIES[category] ?? [];
    setTerm(nextTerms[0] ?? "");
  }

  const [prevKey, setPrevKey] = useState(placesApiKey);
  if (prevKey !== placesApiKey) {
    setPrevKey(placesApiKey);
    setKeyDraft(placesApiKey);
  }

  const selectedArea = area === "all" ? "" : area;
  const hasNextToken = pages.length > 0 && Boolean(tokensAfter[pages.length - 1]);
  const totalPagesKnown = pages.length + (hasNextToken ? 1 : 0);

  const visible = useMemo(() => {
    const pageResults = pages[currentPage - 1] ?? [];
    if (!prospectsOnly) return pageResults;
    return pageResults.filter((r) => isProspectPresence(r.presence));
  }, [pages, currentPage, prospectsOnly]);

  function persistKey() {
    const trimmed = keyDraft.trim();
    onPlacesApiKeyChange(trimmed);
    toast(trimmed ? "API key saved" : "API key cleared");
  }

  async function runSearch(e?: FormEvent) {
    e?.preventDefault();
    const key = placesApiKey || keyDraft.trim();
    if (!key) {
      setError("Add a Google Places API key below to search in-app.");
      return;
    }
    if (key !== placesApiKey) {
      onPlacesApiKeyChange(key);
    }

    const query = buildSearchQuery(term, activeCity, selectedArea || undefined);
    setLoading(true);
    setError(null);
    setLastQuery(query);
    setActiveKey(key);
    setPages([]);
    setTokensAfter([]);
    setCurrentPage(1);
    try {
      const page = await searchPlacesPage(key, query);
      setPages([page.places]);
      setTokensAfter([page.nextPageToken]);
      setCurrentPage(1);
      if (page.places.length === 0) {
        toast("No places found");
      }
    } catch (err) {
      setPages([]);
      setTokensAfter([]);
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  async function goToPage(pageNum: number) {
    if (pageNum < 1 || pageLoading || loading) return;
    if (pageNum <= pages.length) {
      setCurrentPage(pageNum);
      return;
    }
    if (pageNum !== pages.length + 1) return;
    const token = tokensAfter[pages.length - 1];
    if (!token || !activeKey || !lastQuery) return;

    setPageLoading(true);
    setError(null);
    try {
      const page = await searchPlacesPage(activeKey, lastQuery, token);
      setPages((prev) => [...prev, page.places]);
      setTokensAfter((prev) => [...prev, page.nextPageToken]);
      setCurrentPage(pageNum);
      if (page.places.length === 0) {
        toast("No results on this page");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load page");
    } finally {
      setPageLoading(false);
    }
  }

  function addPlace(place: PlaceResult) {
    const lead: Lead = {
      id: crypto.randomUUID(),
      city: activeCity,
      name: place.name,
      category,
      area: guessAreaFromAddress(place.address, areas),
      phone: place.phone,
      presence: place.presence,
      reviews: place.reviews,
      rating: place.rating,
      status: "Not contacted",
      channel: "",
      dateContacted: "",
      nextFollowUp: "",
      notes: [
        place.address && `Address: ${place.address}`,
        place.website && `Website: ${place.website}`,
        place.mapsUrl && `Maps: ${place.mapsUrl}`,
      ]
        .filter(Boolean)
        .join("\n"),
    };
    onAddLead(lead);
    setAddedIds((prev) => new Set(prev).add(place.placeId));
    toast(`Added ${place.name}`);
  }

  function openMapsFallback() {
    const q = encodeURIComponent(
      buildSearchQuery(term, activeCity, selectedArea || undefined),
    );
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${q}`,
      "_blank",
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        title="Discover leads"
        description={
          <>
            Search Google Places for{" "}
            <span className="font-medium text-foreground">{activeCity}</span>,
            spot weak digital presence, and add growth-ready leads.
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Google Places API key</CardTitle>
          <CardDescription>
            Saved with your account. Use a demo key for a trial, or your own
            key with Places API (New) and referrer restrictions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              type={showKey ? "text" : "password"}
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="AIza…"
              autoComplete="off"
              aria-label="Google Places API key"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowKey((s) => !s)}
            >
              {showKey ? (
                <EyeOff data-icon="inline-start" />
              ) : (
                <Eye data-icon="inline-start" />
              )}
              {showKey ? "Hide" : "Show"}
            </Button>
            <Button type="button" onClick={persistKey}>
              Save key
            </Button>
          </div>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-muted-foreground">
            <li>
              Get a free{" "}
              <a
                href={MAPS_DEMO_KEY_URL}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Google Maps demo API key
              </a>
              .
            </li>
            <li>Paste it above, save it, then search local businesses.</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
          <CardDescription>
            No key yet? Open Google Maps, then add the useful businesses in
            Leads.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={runSearch} className="flex flex-col gap-4">
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel>Category</FieldLabel>
                  <ChoiceSelect
                    ariaLabel="Category"
                    value={category}
                    onValueChange={setCategory}
                    options={categories.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                  />
                </Field>
                <Field>
                  <FieldLabel>Search term</FieldLabel>
                  <ChoiceSelect
                    ariaLabel="Search term"
                    value={term}
                    onValueChange={setTerm}
                    options={terms.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                  />
                </Field>
                <Field>
                  <FieldLabel>Area</FieldLabel>
                  <ChoiceSelect
                    ariaLabel="Area"
                    value={area}
                    onValueChange={setArea}
                    options={[
                      { value: "all", label: "Whole city" },
                      ...areas.map((item) => ({ value: item, label: item })),
                    ]}
                  />
                </Field>
              </div>
            </FieldGroup>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Search data-icon="inline-start" />
                )}
                {loading ? "Searching" : "Search Places"}
              </Button>
              <Button type="button" variant="outline" onClick={openMapsFallback}>
                <ExternalLink data-icon="inline-start" />
                Open in Google Maps
              </Button>
              <Field orientation="horizontal" className="w-auto">
                <Checkbox
                  id="prospects-only"
                  checked={prospectsOnly}
                  onCheckedChange={(checked) =>
                    setProspectsOnly(checked === true)
                  }
                />
                <FieldLabel htmlFor="prospects-only">
                  Prospects only
                </FieldLabel>
              </Field>
            </div>

            {lastQuery && (
              <p className="text-xs text-muted-foreground">
                Query: <span className="font-medium text-foreground">{lastQuery}</span>
              </p>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Search failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {pages.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Page {currentPage}
              {totalPagesKnown > 1
                ? ` of ${hasNextToken ? `${pages.length}+` : pages.length}`
                : ""}
              {" · "}
              {visible.length}
              {prospectsOnly ? " prospects" : " results"}
              {" · 20 per page"}
            </p>
            {pageLoading && (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner />
                Loading page
              </span>
            )}
          </div>
        )}

        {visible.length === 0 && (pages[currentPage - 1]?.length ?? 0) > 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MapPinned />
              </EmptyMedia>
              <EmptyTitle>No prospects on this page</EmptyTitle>
              <EmptyDescription>
                Every result already has a website. Turn off Prospects only, or
                try another page.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {pages.length === 0 && !loading && !error && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search />
              </EmptyMedia>
              <EmptyTitle>Search to fill the pipeline</EmptyTitle>
              <EmptyDescription>
                Pick a category and term, then add the businesses with a weak
                digital presence.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {visible.map((place) => {
          const score = computePriorityScore(place.reviews, place.presence);
          const tier = getTier(score);
          const already =
            addedIds.has(place.placeId) ||
            existingNames.has(place.name.trim().toLowerCase());
          return (
            <Card key={place.placeId} size="sm">
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                  {place.name}
                  <TierBadge tier={tier} />
                  <Badge variant="outline">{place.presence}</Badge>
                </CardTitle>
                <CardDescription>
                  {place.address ? `${place.address} · ` : ""}
                  {place.rating != null ? `${place.rating} stars · ` : ""}
                  {place.reviews != null ? `${place.reviews} reviews · ` : ""}
                  Score {formatScore(score)}
                  {place.phone ? ` · ${place.phone}` : ""}
                </CardDescription>
                <div className="flex flex-wrap gap-2">
                  {place.website && (
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary underline-offset-4 hover:underline"
                    >
                      {place.website}
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {place.mapsUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={place.mapsUrl} target="_blank" rel="noreferrer">
                        <MapPinned data-icon="inline-start" />
                        Maps
                      </a>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    disabled={already}
                    onClick={() => addPlace(place)}
                  >
                    {already ? "Added" : "Add lead"}
                  </Button>
                </div>
              </CardHeader>
            </Card>
          );
        })}

        {totalPagesKnown > 1 && (
          <nav
            className="flex flex-wrap items-center justify-center gap-2 pt-2"
            aria-label="Results pages"
          >
            <Button
              type="button"
              variant="outline"
              disabled={currentPage <= 1 || pageLoading}
              onClick={() => goToPage(currentPage - 1)}
            >
              Prev
            </Button>
            {Array.from({ length: totalPagesKnown }, (_, i) => i + 1).map(
              (n) => (
                <Button
                  key={n}
                  type="button"
                  variant={n === currentPage ? "default" : "outline"}
                  disabled={pageLoading}
                  onClick={() => goToPage(n)}
                  aria-current={n === currentPage ? "page" : undefined}
                >
                  {n}
                </Button>
              ),
            )}
            <Button
              type="button"
              variant="outline"
              disabled={
                pageLoading ||
                currentPage >= totalPagesKnown ||
                (currentPage >= pages.length && !hasNextToken)
              }
              onClick={() => goToPage(currentPage + 1)}
            >
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
