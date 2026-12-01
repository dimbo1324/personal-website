export interface SectionEntry {
  readonly id: string;
  readonly index: string;
  readonly key: string;
  readonly label: string;
  readonly leadKey: string;
  readonly lead: string;
}

/** Every page section in reading order, as the dock and the section map present them. */
export const SECTIONS: readonly SectionEntry[] = [
  {
    id: "overview",
    index: "00",
    key: "nav.overview",
    label: "Overview",
    leadKey: "overview.open-to-work-collaboration",
    lead: "Open to work & collaboration",
  },
  {
    id: "telemetry",
    index: "01",
    key: "nav.telemetry",
    label: "Telemetry",
    leadKey: "telemetry.live-models-of-what-i",
    lead: "Live models of what I build — click any panel to drive it.",
  },
  {
    id: "cases",
    index: "02",
    key: "nav.cases",
    label: "Cases",
    leadKey: "cases.three-projects-each-as-problem",
    lead: "Three projects, each as problem → approach → result.",
  },
  {
    id: "gallery",
    index: "03",
    key: "nav.gallery",
    label: "Gallery",
    leadKey: "gallery.on-site-on-stage-and",
    lead: "On site, on stage and on the bench.",
  },
  {
    id: "dossier",
    index: "04",
    key: "nav.dossier",
    label: "Dossier",
    leadKey: "dossier.bridging-ot-and-it-across",
    lead: "Bridging OT and IT across oil & gas, nuclear and thermal power — from live refinery PLC/DCS/SIS commissioning to C++/Python digital twins.",
  },
  {
    id: "contact",
    index: "05",
    key: "nav.contact",
    label: "Contact",
    leadKey: "contact.on-site-hybrid-or-remote",
    lead: "On-site, hybrid or remote. Happy to talk commissioning, IIoT architecture or backend work.",
  },
  {
    id: "request",
    index: "06",
    key: "map.request",
    label: "Request",
    leadKey: "request.hiring-a-commissioning-job-or",
    lead: "Hiring, a commissioning job or an IIoT question? Leave your details and I will get back to you within one business day.",
  },
];
