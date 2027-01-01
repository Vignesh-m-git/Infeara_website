/**
 * Photographic library used by the `Figure` and `Schematic` components.
 *
 * Both components used to render placeholder SVG drawings. They now render real
 * photography from `public/site/`, keyed semantically so the picture beside a
 * section is about the same subject as the section.
 *
 * Adding or replacing an image:
 *   1. drop the file in `public/site/` (16:9, 1200x675 or larger, JPG or WebP),
 *   2. add an entry to `siteImages` with descriptive alt text,
 *   3. point the relevant `seed` (figures) or `label` (schematics) at it.
 *
 * No page needs to change: call sites still pass `seed` / `label` / `caption`
 * exactly as they always did.
 */

export type SiteImageKey =
  | "ai-automations"
  | "application-development"
  | "banking-office"
  | "campus-lab"
  | "client-meeting"
  | "cloud-ai-data"
  | "managed-cloud-support"
  | "cloud-cost-optimization"
  | "cloud-disaster-recovery"
  | "cloud-monitoring-management"
  | "cloud-application-hosting"
  | "cloud-devops-automation"
  | "ai-chatbot-development"
  | "ai-callers-development"
  | "llm-development"
  | "it-infrastructure-ai-automations"
  | "web-application-development"
  | "website-development"
  | "mobile-application-development"
  | "cybersecurity-hub"
  | "penetration-testing"
  | "threat-analysis"
  | "threat-modeling"
  | "vulnerability-assessment"
  | "homepage-hero"
  | "healthcare-it"
  | "logistics-warehouse"
  | "network-cabinet"
  | "operations-centre"
  | "retail-store"
  | "runbook-desk"
  | "server-room";

export type SiteImage = { src: string; alt: string };

export const coreServiceImages = {
  "it-infrastructure": {
    src: "/site/service-it-infrastructure.webp",
    alt: "Infrastructure engineer's hands patching fiber-optic cables into an organized network rack.",
  },
  cybersecurity: {
    src: "/site/service-cybersecurity.webp",
    alt: "Security analyst reviewing monitoring displays at a workstation.",
  },
  "cloud-datacenter": {
    src: "/site/service-cloud-datacenter.webp",
    alt: "Symmetrical aisle of server racks in a modern data center.",
  },
  "turnkey-projects": {
    src: "/site/service-turnkey-projects.webp",
    alt: "Engineers planning an office network installation over a printed floor plan.",
  },
  "ai-automations": {
    src: "/site/service-ai-automations.webp",
    alt: "Operations specialist mapping a workflow beside a laptop.",
  },
  "application-development": {
    src: "/site/service-application-development.webp",
    alt: "Software developers reviewing an application prototype together.",
  },
} satisfies Record<string, SiteImage>;

export const siteImages: Record<SiteImageKey, SiteImage> = {
  "ai-automations": {
    src: "/site/core-ai-automations.jpg",
    alt: "Business operations and automation specialists reviewing an AI-assisted workflow.",
  },
  "application-development": {
    src: "/site/core-application-development.jpg",
    alt: "Software developers collaborating on a custom web application.",
  },
  "cloud-ai-data": {
    src: "/site/cloud-ai-data.webp",
    alt: "Data engineer explaining a data-flow sketch beside a laptop.",
  },
  "managed-cloud-support": {
    src: "/site/cloud-managed-support.webp",
    alt: "Cloud operations engineer reviewing service-health dashboards in an operations room.",
  },
  "cloud-cost-optimization": {
    src: "/site/cloud-cost-optimization.webp",
    alt: "Notebook, calculator and laptop with abstract resource charts for cloud cost planning.",
  },
  "cloud-disaster-recovery": {
    src: "/site/cloud-disaster-recovery.webp",
    alt: "Technician verifying a backup storage appliance in a secondary server room.",
  },
  "cloud-monitoring-management": {
    src: "/site/cloud-monitoring.webp",
    alt: "Operations engineer reviewing cloud service-health screens at a standing desk.",
  },
  "cloud-application-hosting": {
    src: "/site/cloud-app-hosting.webp",
    alt: "Platform engineer connecting a network appliance on a clean equipment bench.",
  },
  "cloud-devops-automation": {
    src: "/site/cloud-devops-automation.jpg",
    alt: "Software engineers reviewing a cloud build and release pipeline together.",
  },
  "ai-chatbot-development": {
    src: "/site/subservice-ai-chatbot.webp",
    alt: "Product designer testing a chatbot interface on a laptop during AI chatbot development.",
  },
  "ai-callers-development": {
    src: "/site/subservice-ai-voice-callers.webp",
    alt: "Quality specialist wearing a headset while testing a supervised AI voice-caller workflow.",
  },
  "llm-development": {
    src: "/site/subservice-llm-engineering.webp",
    alt: "Researcher annotating language-model evaluation charts beside a laptop.",
  },
  "it-infrastructure-ai-automations": {
    src: "/site/subservice-infrastructure-automation.webp",
    alt: "Infrastructure engineer checking a tablet maintenance checklist beside a server rack.",
  },
  "web-application-development": {
    src: "/site/subservice-web-application.webp",
    alt: "Product team reviewing web application wireframes and a workflow on a laptop.",
  },
  "website-development": {
    src: "/site/subservice-website.webp",
    alt: "Designer comparing responsive website layouts on a tablet and laptop.",
  },
  "mobile-application-development": {
    src: "/site/subservice-mobile-app.webp",
    alt: "Hands testing a mobile application prototype on an unbranded smartphone.",
  },
  "operations-centre": {
    src: "/site/noc-monitoring.jpg",
    alt: "Engineers at a curved desk in a dark network operations centre, watching monitoring dashboards on a wall of screens.",
  },
  "server-room": {
    src: "/site/server-room.jpg",
    alt: "A clean data centre aisle with rows of server racks lit by blue status LEDs and an engineer checking a cabinet.",
  },
  "network-cabinet": {
    src: "/site/plant-network.jpg",
    alt: "An engineer inspecting a wall-mounted industrial network cabinet with bundled cabling on a factory floor.",
  },
  "runbook-desk": {
    src: "/site/runbook-desk.jpg",
    alt: "An engineer writing notes beside two monitors showing terminals and a document, with printed runbooks on the desk.",
  },
  "client-meeting": {
    src: "/site/client-meeting.jpg",
    alt: "A small working meeting around a table with a hand-drawn network diagram on the whiteboard.",
  },
  "homepage-hero": {
    src: "/site/homepage-hero.jpg",
    alt: "Two IT engineers working together to maintain a business server environment.",
  },
  "cybersecurity-hub": {
    src: "/site/cybersecurity-hub.jpg",
    alt: "A cybersecurity engineer reviews a tablet beside a secure glass entrance to a blue-lit server room.",
  },
  "vulnerability-assessment": {
    src: "/site/vulnerability-assessment.jpg",
    alt: "A security analyst reviews risk findings on a display while inspecting enterprise network equipment.",
  },
  "penetration-testing": {
    src: "/site/penetration-testing.jpg",
    alt: "An authorized security tester studies application flows and test output at a controlled workstation.",
  },
  "threat-modeling": {
    src: "/site/threat-modeling.jpg",
    alt: "A security and engineering team discusses system architecture and trust boundaries on a glass board.",
  },
  "threat-analysis": {
    src: "/site/threat-analysis.jpg",
    alt: "A threat analyst correlates incident timelines and network activity across security operations displays.",
  },
  "healthcare-it": {
    src: "/site/hospital-it.jpg",
    alt: "An IT engineer supporting clinical staff at a workstation on a bright hospital corridor.",
  },
  "logistics-warehouse": {
    src: "/site/warehouse-it.jpg",
    alt: "A warehouse supervisor scanning with a handheld terminal while an engineer checks a network cabinet between racks.",
  },
  "campus-lab": {
    src: "/site/campus-lab.jpg",
    alt: "Rows of desktop workstations in a college computer laboratory with a technician connecting a network cable.",
  },
  "retail-store": {
    src: "/site/store-pos.jpg",
    alt: "A technician testing a point-of-sale terminal and card reader at a retail checkout.",
  },
  "banking-office": {
    src: "/site/bank-branch.jpg",
    alt: "A modern back-office floor with rows of dual-monitor workstations and staff reviewing documents.",
  },
};

/**
 * Figures are addressed by the numeric `seed` each page already passes.
 *
 * Service page seeds are defined by each service record, 11-18 are the eight
 * sector pages, and the remaining values are fixed marketing pages.
 */
const figureSeeds: Record<number, SiteImageKey> = {
  // practice pages (lib/content/services.ts)
  1: "operations-centre", // Managed IT
  2: "cybersecurity-hub", // Cybersecurity
  3: "server-room", // IT Infrastructure
  4: "client-meeting", // Outsourcing & Remote Support
  5: "server-room", // Cloud & Datacenter
  6: "network-cabinet", // Network Engineering
  7: "runbook-desk", // IT Facility Management
  8: "client-meeting", // Turnkey Projects
  19: "ai-automations", // AI Automations
  20: "application-development", // Application Development
  301: "cloud-ai-data",
  302: "managed-cloud-support",
  303: "cloud-cost-optimization",
  304: "cloud-disaster-recovery",
  305: "cloud-monitoring-management",
  306: "cloud-application-hosting",
  307: "cloud-devops-automation",
  401: "ai-chatbot-development",
  402: "ai-callers-development",
  403: "llm-development",
  404: "it-infrastructure-ai-automations",
  405: "web-application-development",
  406: "website-development",
  407: "mobile-application-development",
  10: "homepage-hero", // Homepage hero
  201: "vulnerability-assessment", // Vulnerability Assessment
  202: "penetration-testing", // Penetration Testing
  203: "threat-modeling", // Threat Modeling
  204: "threat-analysis", // Threat Analysis

  // sector pages (lib/content/industries.ts)
  11: "banking-office", // Banking & Financial Services
  12: "healthcare-it", // Healthcare
  13: "network-cabinet", // Manufacturing
  14: "retail-store", // Retail & E-commerce
  15: "campus-lab", // Education
  16: "logistics-warehouse", // Logistics & Transportation
  17: "client-meeting", // Professional Services
  18: "banking-office", // Enterprise & Corporate Offices

  // fixed pages
  21: "operations-centre", // /services — service coverage
  31: "client-meeting", // /industries — sector pressure
  41: "operations-centre", // /technical resources — IT operations guide
  // /insights/[slug] passes 51 + readingMinutes (articles run 5-7 minutes)
  56: "operations-centre",
  57: "server-room",
  58: "network-cabinet",
  61: "runbook-desk", // /about — operating discipline
  71: "client-meeting", // /approach — improvement loop
  81: "operations-centre", // /why-infeara — accountability
  91: "client-meeting", // /case-studies — measured change
  101: "server-room", // /partners — vendor landscape
  111: "operations-centre", // /sla — service evidence
  121: "runbook-desk", // /faq — questions
  131: "runbook-desk", // /careers — engineering culture
  137: "banking-office", // /careers/opportunities — open roles
  139: "runbook-desk", // /careers/opportunities — application review
  141: "client-meeting", // /contact — first conversation
  151: "runbook-desk", // /legal/[slug] — review cycle
  161: "runbook-desk", // /blogs — notes from the desk (each post passes its own seed)
  171: "banking-office", // /white-papers — document review
};

/**
 * Schematics are addressed by the `label` each page already passes. Practice
 * labels are chosen to differ from the figure on the same page, so a
 * service page never shows the same photograph twice.
 */
const schematicLabels: Record<string, SiteImageKey> = {
  // practice pages
  "Managed operations": "runbook-desk",
  "Exposure review": "server-room",
  "Compute and storage": "network-cabinet",
  "Support tiers": "operations-centre",
  "Migration path": "client-meeting",
  "Network path": "server-room",
  "Asset lifecycle": "banking-office",
  "Project build": "network-cabinet",
  "Automation flow": "runbook-desk",
  "Application workflow": "client-meeting",

  // fixed pages
  // "Company structure" and "Hiring process" used to be client-meeting, which is also the hero
  // picture on /about and /careers — those two pages showed the same photograph twice.
  "Company structure": "operations-centre",
  "Delivery sequence": "runbook-desk",
  "Engagement sequence": "client-meeting",
  "Enquiry routing": "operations-centre",
  "Evidence loop": "operations-centre",
  "Evidence stack": "server-room",
  "Hiring process": "banking-office",
  "Incident flow": "runbook-desk",
  "Operating loop": "operations-centre",
  "Platform stack": "network-cabinet",
  "Policy hierarchy": "banking-office",
  "Question to answer": "client-meeting",
  "Sector matrix": "logistics-warehouse",
};

/**
 * The eight sector pages all use the label "Service map"; their caption names
 * the sector, so the sector is matched here. Each entry differs from the
 * figure on the same page.
 */
const serviceMapBySector: [match: string, key: SiteImageKey][] = [
  ["banking & financial services", "runbook-desk"],
  ["healthcare", "operations-centre"],
  ["manufacturing", "server-room"],
  ["retail & e-commerce", "banking-office"],
  ["education", "client-meeting"],
  ["logistics & transportation", "runbook-desk"],
  ["professional services", "banking-office"],
  ["enterprise & corporate offices", "client-meeting"],
];

const pool = Object.keys(siteImages) as SiteImageKey[];

/** Stable hash, so an unmapped seed or label always resolves to the same photo. */
function pick(text: string): SiteImageKey {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 100003;
  }
  return pool[hash % pool.length];
}

export function figureImage(seed: number): SiteImage {
  return siteImages[figureSeeds[seed] ?? pick(`figure-${seed}`)];
}

/**
 * Sector pages all share the label "Service map", so those are resolved from
 * the caption, which names the sector. Anything unmapped falls back to a stable
 * hash over the label and variant.
 */
export function schematicImage(label: string, caption: string, variant: string): SiteImage {
  const mapped = schematicLabels[label];
  if (mapped) return siteImages[mapped];

  if (label === "Service map") {
    const sector = serviceMapBySector.find(([match]) => caption.includes(match));
    if (sector) return siteImages[sector[1]];
    return siteImages[pick(`${caption} ${variant}`)];
  }

  return siteImages[pick(`${label} ${variant}`)];
}

/**
 * Mid-content pictures: a landscape photograph that sits *between* blocks of
 * content at the full width of the page shell, instead of beside the text.
 *
 * The key is the place the picture belongs to — a page path for a section page,
 * a slug for an article. One key, one picture, one place: nothing here is
 * shared, so a picture made for one guide cannot turn up on another.
 * `tests/image-placement.test.mjs` enforces that, including that every file
 * exists and is wider than it is tall.
 *
 * A page or article with no entry here renders no picture, exactly as a white
 * paper with no entry in `white-paper-presentation.ts` is laid out without one.
 * There is deliberately no hashed fallback: falling back to a hash over the
 * seed is what put the same six photographs on half the site.
 */
export const contentBands: Record<string, SiteImage> = {
  // The four section pages of the Technical resources menu.
  "/insights": {
    src: "/site/bands/resources-guides.jpg",
    alt: "Three IT engineers around a table in a Chennai office reviewing a printed network diagram, one pointing at the part under discussion.",
  },
  "/blogs": {
    src: "/site/bands/resources-notes.jpg",
    alt: "An engineer at a desk writing up an incident timeline, sticky notes and a printed log beside two dark monitors.",
  },
  "/case-studies": {
    src: "/site/bands/resources-case-evidence.jpg",
    alt: "A technician holding a tablet in front of a newly labelled server rack, an older unlabelled rack at the edge of the frame.",
  },
  "/white-papers": {
    src: "/site/bands/resources-paper-review.jpg",
    alt: "Two colleagues at a conference table reading a long printed report, pages spread out beside a laptop and a notebook.",
  },

  // Guides (Admin -> Technical resources -> Insights), keyed by slug.
  "cve-records-2026-what-the-numbers-mean": {
    src: "/site/bands/guide-cve-records.jpg",
    alt: "A security analyst comparing vulnerability volumes across two monitors, printed bar charts of the rising totals spread on the desk.",
  },
  "ifsca-cert-in-advisory-compliance-requirements-2026": {
    src: "/site/bands/guide-ifsca-compliance.jpg",
    alt: "A compliance officer in a bank back office reviewing a binder of audit evidence beside a laptop and a ticked checklist.",
  },
  "ai-driven-agentic-attacks-business-payment-security": {
    src: "/site/bands/guide-agentic-attacks.jpg",
    alt: "A security analyst in a dim operations room watching payment transaction flows and alert timelines on a wall of screens.",
  },
  "what-managed-it-actually-covers": {
    src: "/site/bands/guide-managed-it-cover.jpg",
    alt: "A support engineer wearing a headset at a service desk, a printed response-time schedule open beside the keyboard.",
  },
  "three-questions-before-a-cloud-migration": {
    src: "/site/bands/guide-cloud-migration.jpg",
    alt: "Two engineers planning a migration at a glass board, drawing the path from an on-premises rack to a cloud environment.",
  },
  "a-backup-is-not-a-recovery-plan": {
    src: "/site/bands/guide-recovery-test.jpg",
    alt: "An engineer in a server room verifying a completed restore on a laptop beside a backup appliance, a ticked checklist on the shelf.",
  },

  // Blog posts (Admin -> Technical resources -> Blogs), keyed by slug.
  "top-10-managed-it-services-companies-in-chennai": {
    src: "/site/bands/post-chennai-it-companies.jpg",
    alt: "A procurement manager in a Chennai office working through a printed shortlist of provider entries, an empty tick box against each one.",
  },
  "vulnerability-scan-or-penetration-test": {
    src: "/site/bands/post-scan-versus-test.jpg",
    alt: "A security tester working between two screens, an automated scan summary on one and a manual test terminal on the other.",
  },
  "before-you-automate-with-ai-choose-the-process": {
    src: "/site/bands/post-process-before-ai.jpg",
    alt: "Two colleagues mapping a process on a glass board with sticky notes, an arrow drawn towards a stick figure where people take over.",
  },
  "website-web-app-or-mobile-app-scoping-checklist": {
    src: "/site/bands/post-app-scoping.jpg",
    alt: "Wireframe sketches on paper beside a tablet showing a page layout and an unbranded phone showing an app screen.",
  },

  // Case studies (Admin -> Technical resources -> Case studies), keyed by slug.
  "taking-over-an-undocumented-server-estate": {
    src: "/site/bands/case-undocumented-estate.jpg",
    alt: "An engineer inspecting an unlabelled rack of tangled, unmarked cables with a torch in one hand and a label maker in the other.",
  },
  "separating-plant-and-office-networks": {
    src: "/site/bands/case-plant-segmentation.jpg",
    alt: "A network engineer fitting labelled patch leads and a small managed switch in a wall cabinet on a factory floor.",
  },
  "making-recovery-a-tested-capability": {
    src: "/site/bands/case-tested-recovery.jpg",
    alt: "Two engineers running a timed restore drill in a hospital server room while one notes the elapsed time on a checklist.",
  },

  // White papers (Admin -> Technical resources -> White papers), keyed by slug.
  "it-outsourcing-strategic-guide-2027": {
    src: "/site/bands/paper-outsourcing-handover.jpg",
    alt: "A manager and an engineer at a table with a long printed outsourcing transition plan spread between them, one hand resting on it in agreement.",
  },

  // Two more places on /case-studies. A page that carries more than one band gives each its own
  // key, so the second picture on a page is never the first one again.
  "/case-studies#policy": {
    src: "/site/bands/resources-evidence-loop.jpg",
    alt: "Four printed documents laid out in sequence on a desk — baseline, change, measured result and the signed approval — with a laptop beside them.",
  },
  "/case-studies#baseline": {
    src: "/site/bands/resources-baseline-audit.jpg",
    alt: "An engineer auditing a server rack with a tablet and a printed asset inventory, checking the label on each unit.",
  },
};

/** The mid-content picture for a page path or article slug, or null for none. */
export function bandImage(key: string): SiteImage | null {
  return Object.hasOwn(contentBands, key) ? contentBands[key] : null;
}

/**
 * Where a mid-content band falls in an article: how many of its sections come above the picture.
 *
 * The middle, but never the first section and never after the last one, so the picture lands in the
 * middle of the read instead of at either end. One rule for guides, posts, case studies and papers,
 * so the Technical resources pages place their pictures in the same place relative to the text.
 */
export function bandSplit(sectionCount: number): number {
  return Math.min(Math.max(2, Math.ceil(sectionCount / 2)), Math.max(1, sectionCount - 1));
}
