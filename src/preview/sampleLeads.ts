import type { Lead } from "../types";
import { createExampleLead } from "../constants";
import { todayIsoDate } from "../utils/followUps";

function shiftDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return todayIsoDate(date);
}

/** Sample pipeline so the workspace can be reviewed without Firebase. */
export function createPreviewLeads(): Lead[] {
  const yesterday = shiftDate(-1);
  const today = shiftDate(0);
  return [
    createExampleLead(),
    {
      id: "preview-aarogya-clinic",
      city: "Trichy",
      name: "Aarogya Family Clinic",
      category: "Health & Clinics",
      area: "Thillai Nagar",
      phone: "0431 400 1100",
      presence: "Maps listing only",
      reviews: 86,
      rating: 4.3,
      status: "Contacted",
      channel: "WhatsApp",
      dateContacted: yesterday,
      nextFollowUp: yesterday,
      notes: "Owner asked for a website plus appointment reminders.",
    },
    {
      id: "preview-kaveri-textiles",
      city: "Trichy",
      name: "Kaveri Textiles",
      category: "Manufacturing & Industry",
      area: "Ariyamangalam",
      phone: "98400 22011",
      presence: "Outdated site",
      reviews: 41,
      rating: 4.1,
      status: "Replied",
      channel: "Call",
      dateContacted: yesterday,
      nextFollowUp: today,
      notes: "Catalogue site is from 2016. Interested in a B2B portal.",
    },
    {
      id: "preview-delta-logistics",
      city: "Trichy",
      name: "Delta Roadlines",
      category: "Transport & Logistics",
      area: "Cantonment",
      phone: "",
      presence: "None",
      reviews: 120,
      rating: 4.6,
      status: "Not contacted",
      channel: "",
      dateContacted: "",
      nextFollowUp: "",
      notes: "Strong reviews, no website. Hot first-contact candidate.",
    },
    {
      id: "preview-namma-salon",
      city: "Madurai",
      name: "Namma Glow Studio",
      category: "Personal Care & Fitness",
      area: "KK Nagar",
      phone: "98421 77880",
      presence: "Instagram only",
      reviews: 64,
      rating: 4.7,
      status: "Meeting set",
      channel: "Instagram DM",
      dateContacted: yesterday,
      nextFollowUp: shiftDate(2),
      notes: "Wants booking plus Instagram-to-WhatsApp follow up.",
    },
    {
      id: "preview-won-software",
      city: "Chennai",
      name: "Harbour Stack",
      category: "Tech SaaS & IT",
      area: "T. Nagar",
      phone: "044 4000 2211",
      presence: "Has modern site",
      reviews: 18,
      rating: 4.8,
      status: "Won",
      channel: "Email",
      dateContacted: shiftDate(-12),
      nextFollowUp: "",
      notes: "Signed for a customer portal. Keep as a reference win.",
    },
  ];
}
