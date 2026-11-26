import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "../hooks/useToast";
import type { Lead } from "../types";

interface TemplateDef {
  id: string;
  title: string;
  subject?: string;
  body: string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "wa-weak-digital",
    title: "WhatsApp: weak or no digital presence",
    body: `Hi [Owner name], I noticed [Business name] in [area], [city]. [X] reviews and a strong local reputation, but limited digital presence online.

I partner with Tamil Nadu businesses as a digital growth partner: websites, apps, internal and external software, SEO and AEO, digital marketing, and practical AI integration, so the business can get found, convert more leads, and run smoother.

Would a short 15-min call this week help to map what would move [Business name] to the next level? Happy to share a free digital snapshot (no obligation).

[Your name], [Company]
[number]`,
  },
  {
    id: "wa-social-only",
    title: "WhatsApp: Facebook / Instagram only",
    body: `Hi [Owner name], I came across [Business name] on social media. Solid presence in [area], [city], with [X] reviews.

Social is great for trust, but most buyers still search Google or ask AI tools before they call. We help businesses like yours with a proper website plus SEO/AEO, lead systems, and AI-assisted follow-ups, not just a pretty page.

Open to a free digital growth snapshot for [Business name]?

[Your name], [Company]
[number]`,
  },
  {
    id: "wa-b2b-industry",
    title: "WhatsApp: manufacturing / B2B / industry",
    body: `Hi [Owner name], I was reviewing [category] companies around [city] and noticed [Business name].

Many industrial and trading firms still rely on calls and WhatsApp only. We work as a growth partner for operations like yours: company website and catalogues, CRM / internal tools, customer portals, digital marketing for B2B, and AI for enquiry handling and reporting.

If useful, I can send a short note on where digital and AI usually pay off fastest for [category] in [city]. Practical options only, no pitch-deck spam.

[Your name], [Company]
[number]`,
  },
  {
    id: "call",
    title: "Call opener (20 sec)",
    body: `Hi, is this [Owner name]? I'm [Your name] from [Company]. I help [category] businesses in [city] grow digitally: websites, apps, software, SEO/AEO, marketing, and AI tools. I saw [Business name] in [area] has [X] reviews and room to level up online. Can I send a free digital snapshot for you to glance at? No cost, no pressure.`,
  },
  {
    id: "email-growth",
    title: "Email: growth partner intro",
    subject: `Digital and AI growth ideas for [Business name] ([city])`,
    body: `Hi [Owner name],

I was looking at [category] businesses in [city] and noticed [Business name] in [area]. [X] reviews is a strong signal that customers already trust you.

We act as a digital growth partner for Tamil Nadu companies: websites and web apps, mobile/desktop applications, internal and customer-facing software, digital marketing, SEO and AEO (so you show up in Google and AI answers), and practical AI integration (chat, lead routing, automation).

If you're open to it, I can prepare a free digital snapshot for [Business name]: quick gaps plus 2-3 high-ROI next steps, before any commercial discussion.

Happy to send it on WhatsApp or email.

Best,
[Your name]
[Company]
[number]`,
  },
  {
    id: "email-saas-tech",
    title: "Email: SaaS / IT / startups",
    subject: `Partnership note for [Business name]: product, growth and AI`,
    body: `Hi [Owner name],

Reaching out from [Company]. I help SaaS, IT, and product teams in [city] ship faster and grow: product websites, customer portals, internal tools, SEO/AEO for acquisition, and AI features that users actually feel.

Saw [Business name] ([category]) and thought a short conversation on roadmap vs marketing vs AI leverage could be useful.

Open to a 15-min call, or shall I send a concise capability note first?

Best,
[Your name]
[Company]
[number]`,
  },
  {
    id: "followup",
    title: "Follow-up (3-4 days later)",
    body: `Hi [Owner name], quick follow-up on [Business name] in [area].

I offered a free digital snapshot earlier (website/apps/software, SEO/AEO, marketing, AI). Still happy to put one together if useful. Short, practical, no commitment.

[Your name], [Company]
[number]`,
  },
  {
    id: "wa-ai-angle",
    title: "WhatsApp: AI / next-level angle",
    body: `Hi [Owner name], quick thought for [Business name] ([city]).

A lot of [category] teams want "AI" but don't know where to start. We help with the full stack around it: clean digital presence, apps/software that hold your data, then AI on top (enquiry bots, content/SEO/AEO, reporting, internal copilots).

If [Business name] is exploring that path, I can share 3 AI use-cases that usually fit businesses like yours in [area].

[Your name], [Company]
[number]`,
  },
];

interface PersonalizeFields {
  ownerName: string;
  businessName: string;
  area: string;
  city: string;
  reviews: string;
  category: string;
  yourName: string;
  company: string;
  number: string;
}

const EMPTY_FIELDS: PersonalizeFields = {
  ownerName: "",
  businessName: "",
  area: "",
  city: "",
  reviews: "",
  category: "",
  yourName: "",
  company: "",
  number: "",
};

function fillTemplate(text: string, fields: PersonalizeFields): string {
  return text
    .replaceAll("[Owner name]", fields.ownerName || "[Owner name]")
    .replaceAll("[Business name]", fields.businessName || "[Business name]")
    .replaceAll("[area]", fields.area || "[area]")
    .replaceAll("[city]", fields.city || "[city]")
    .replaceAll("[X]", fields.reviews || "[X]")
    .replaceAll("[category]", fields.category || "[category]")
    .replaceAll("[Your name]", fields.yourName || "[Your name]")
    .replaceAll("[Company]", fields.company || "[Company]")
    .replaceAll("[number]", fields.number || "[number]");
}

interface TemplatesViewProps {
  activeCity: string;
  leads: Lead[];
}

export function TemplatesView({ activeCity, leads }: TemplatesViewProps) {
  const { toast } = useToast();
  const cityLeads = useMemo(
    () => leads.filter((l) => l.city === activeCity && l.name.trim()),
    [leads, activeCity],
  );

  const [selectedLeadId, setSelectedLeadId] = useState("manual");
  const [fields, setFields] = useState<PersonalizeFields>({
    ...EMPTY_FIELDS,
    city: activeCity,
  });

  const [prevCity, setPrevCity] = useState(activeCity);
  if (prevCity !== activeCity) {
    setPrevCity(activeCity);
    setSelectedLeadId("manual");
    setFields((f) => ({ ...f, city: activeCity }));
  }

  function applyLead(id: string) {
    setSelectedLeadId(id);
    const lead = cityLeads.find((l) => l.id === id);
    if (!lead) return;
    setFields((f) => ({
      ...f,
      businessName: lead.name.replace(/\s*\(example\)\s*/i, "").trim(),
      area: lead.area,
      city: lead.city,
      reviews: lead.reviews != null ? String(lead.reviews) : "",
      category: lead.category,
    }));
  }

  function setField<K extends keyof PersonalizeFields>(
    key: K,
    value: PersonalizeFields[K],
  ) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
    toast("Copied");
  }

  const fieldInputs: { key: keyof PersonalizeFields; label: string }[] = [
    { key: "ownerName", label: "Owner name" },
    { key: "businessName", label: "Business name" },
    { key: "area", label: "Area" },
    { key: "city", label: "City" },
    { key: "reviews", label: "Reviews" },
    { key: "category", label: "Category" },
    { key: "yourName", label: "Your name" },
    { key: "company", label: "Company" },
    { key: "number", label: "Your number" },
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader
        title="Templates"
        description={
          <>
            Outreach for{" "}
            <span className="font-medium text-foreground">{activeCity}</span>{" "}
            as a digital growth partner. The ask is a free digital snapshot.
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="lg:sticky lg:top-0">
          <CardHeader>
            <CardTitle>Personalize</CardTitle>
            <CardDescription>
              Fill these once. Every template below updates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel>Pick a lead</FieldLabel>
                <ChoiceSelect
                  ariaLabel="Pick a lead"
                  value={selectedLeadId}
                  onValueChange={applyLead}
                  options={[
                    { value: "manual", label: "Type values manually" },
                    ...cityLeads.map((lead) => ({
                      value: lead.id,
                      label: lead.area ? `${lead.name} · ${lead.area}` : lead.name,
                    })),
                  ]}
                />
              </Field>
              {fieldInputs.map(({ key, label }) => (
                <Field key={key}>
                  <FieldLabel htmlFor={`tpl-${key}`}>{label}</FieldLabel>
                  <Input
                    id={`tpl-${key}`}
                    value={fields[key]}
                    onChange={(e) => setField(key, e.target.value)}
                  />
                </Field>
              ))}
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader>
              <CardTitle>Services you can mention</CardTitle>
              <CardDescription>
                Website and web apps, mobile and desktop applications, internal
                and external software, digital marketing, SEO, AEO, AI
                integration, and lead systems.
              </CardDescription>
            </CardHeader>
          </Card>

          {TEMPLATES.map((tpl) => {
            const subject = tpl.subject
              ? fillTemplate(tpl.subject, fields)
              : undefined;
            const body = fillTemplate(tpl.body, fields);
            const full = subject ? `Subject: ${subject}\n\n${body}` : body;
            return (
              <Card key={tpl.id}>
                <CardHeader>
                  <CardTitle>{tpl.title}</CardTitle>
                  {subject ? (
                    <CardDescription>Subject: {subject}</CardDescription>
                  ) : null}
                  <CardAction>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => copyText(full)}
                    >
                      <Copy data-icon="inline-start" />
                      Copy
                    </Button>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm leading-relaxed">
                    {body}
                  </pre>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
