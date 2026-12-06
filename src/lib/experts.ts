import { DEFAULT_EXPERT, type Expert } from "./expert";

/** A verified expert as clients see them in the directory and on public pages. */
export type PublicExpert = Expert & {
  slug: string;
  location: string;
  languages: string[];
  rating: number;
  reviews: number;
  engagements: number;
  responseHours: number;
  bio: string;
  topics: string[];
  credentials: { name: string; issuer: string; verified: string }[];
  quotes: { text: string; who: string; kind: string }[];
};

export const EXPERTS: PublicExpert[] = [
  {
    ...DEFAULT_EXPERT,
    slug: "ada-okafor",
    location: "Lagos · London",
    languages: ["English", "Yoruba"],
    rating: 4.92,
    reviews: 38,
    engagements: 41,
    responseHours: 2,
    bio: "Interventional cardiologist, 12 years in practice. Reviews clinical model outputs against current guidelines and writes rubrics that clinicians actually agree with.",
    topics: ["Cardiology", "Heart failure", "ECG", "Clinical AI safety"],
    credentials: [
      { name: "Board certification · Cardiology", issuer: "Medical board", verified: "Nov 2026" },
      { name: "Medical licence", issuer: "State licensing body", verified: "Feb 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Mar 2026" },
    ],
    quotes: [
      { text: "Caught three guideline errors our internal team missed, and explained each one in plain language.", who: "Clinical AI lab", kind: "Evaluation" },
      { text: "Fast, precise, and the rubric is still in use six months later.", who: "Health research group", kind: "Rubric design" },
    ],
  },
  {
    name: "Rohan Mehta", email: "", field: "Law", specialty: "Contract law", years: 9, rate: 210, hoursPerWeek: 10,
    id: "TX-1187-0453", since: "14.03.26", tier: "Senior",
    slug: "rohan-mehta", location: "Mumbai", languages: ["English", "Hindi", "Marathi"],
    rating: 4.88, reviews: 26, engagements: 30, responseHours: 3,
    bio: "Commercial contracts lawyer. Red-teams legal assistants on clause extraction, indemnity and jurisdiction questions across Indian and UK law.",
    topics: ["Contracts", "Indemnity", "Cross-border", "Legal AI"],
    credentials: [
      { name: "Bar enrolment", issuer: "State bar council", verified: "Mar 2026" },
      { name: "LLM · Commercial law", issuer: "University registry", verified: "Mar 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Mar 2026" },
    ],
    quotes: [{ text: "Turned a vague brief into 120 graded test cases in a week.", who: "Legal tech team", kind: "Red-teaming" }],
  },
  {
    name: "Mei Lin Zhao", email: "", field: "Biology", specialty: "Structural biology", years: 14, rate: 280, hoursPerWeek: 6,
    id: "TX-3302-8817", since: "02.01.26", tier: "Principal",
    slug: "mei-lin-zhao", location: "Singapore", languages: ["English", "Mandarin"],
    rating: 4.97, reviews: 19, engagements: 22, responseHours: 5,
    bio: "Protein structure researcher. Grades model answers on folding, binding and assay design, and builds question sets that hold up to expert review.",
    topics: ["Protein folding", "Cryo-EM", "Assay design", "Bio evals"],
    credentials: [
      { name: "PhD · Biochemistry", issuer: "University registry", verified: "Jan 2026" },
      { name: "Research appointment", issuer: "National lab", verified: "Jan 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Jan 2026" },
    ],
    quotes: [{ text: "The most careful reviewer we have worked with.", who: "Frontier AI lab", kind: "Evaluation" }],
  },
  {
    name: "Daniel Okoye", email: "", field: "Finance", specialty: "Credit risk", years: 7, rate: 190, hoursPerWeek: 12,
    id: "TX-5521-0096", since: "21.05.26", tier: "Senior",
    slug: "daniel-okoye", location: "Nairobi", languages: ["English", "Swahili"],
    rating: 4.81, reviews: 17, engagements: 19, responseHours: 4,
    bio: "Credit risk analyst at a commercial bank. Checks model reasoning on loan books, covenants and stress scenarios.",
    topics: ["Credit risk", "Stress testing", "Banking", "Fin evals"],
    credentials: [
      { name: "CFA charter", issuer: "Professional body", verified: "May 2026" },
      { name: "Employment check", issuer: "Employer letter", verified: "May 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "May 2026" },
    ],
    quotes: [{ text: "Clear, numerate and quick to flag what the model cannot know.", who: "Fintech research team", kind: "Review" }],
  },
  {
    name: "Sofia Alvarez", email: "", field: "Software", specialty: "Distributed systems", years: 11, rate: 230, hoursPerWeek: 8,
    id: "TX-7740-2215", since: "09.02.26", tier: "Principal",
    slug: "sofia-alvarez", location: "Madrid", languages: ["English", "Spanish"],
    rating: 4.9, reviews: 44, engagements: 51, responseHours: 1,
    bio: "Staff engineer on storage and consensus. Writes and grades agentic coding tasks with hidden tests and realistic repos.",
    topics: ["Consensus", "Databases", "Coding evals", "Go"],
    credentials: [
      { name: "Employment check", issuer: "Employer letter", verified: "Feb 2026" },
      { name: "Open-source record", issuer: "Code history review", verified: "Feb 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Feb 2026" },
    ],
    quotes: [{ text: "Her tasks found failure modes no benchmark had.", who: "AI coding startup", kind: "Task authoring" }],
  },
  {
    name: "Priya Raman", email: "", field: "Medicine", specialty: "Paediatrics", years: 6, rate: 170, hoursPerWeek: 14,
    id: "TX-2209-6634", since: "30.06.26", tier: "Senior",
    slug: "priya-raman", location: "Bengaluru", languages: ["English", "Tamil", "Kannada"],
    rating: 4.86, reviews: 12, engagements: 14, responseHours: 3,
    bio: "Paediatrician in a teaching hospital. Reviews symptom-checker flows and dosing answers for children.",
    topics: ["Paediatrics", "Dosing", "Triage", "Clinical AI safety"],
    credentials: [
      { name: "MD · Paediatrics", issuer: "University registry", verified: "Jun 2026" },
      { name: "Medical licence", issuer: "State medical council", verified: "Jun 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Jun 2026" },
    ],
    quotes: [{ text: "Practical and kind feedback that our clinicians trusted.", who: "Digital health team", kind: "Review" }],
  },
  {
    name: "Tomás Herrera", email: "", field: "Physics", specialty: "Condensed matter", years: 4, rate: 140, hoursPerWeek: 20,
    id: "TX-9015-3378", since: "18.08.26", tier: "Associate",
    slug: "tomas-herrera", location: "Buenos Aires", languages: ["English", "Spanish"],
    rating: 4.79, reviews: 9, engagements: 10, responseHours: 6,
    bio: "Postdoc in condensed matter theory. Writes graduate-level problem sets with worked solutions for reasoning evals.",
    topics: ["Many-body", "Problem sets", "Reasoning evals", "Python"],
    credentials: [
      { name: "PhD · Physics", issuer: "University registry", verified: "Aug 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Aug 2026" },
    ],
    quotes: [{ text: "Hard problems, clean solutions, zero ambiguity.", who: "Reasoning evals team", kind: "Task authoring" }],
  },
  {
    name: "Hana Sato", email: "", field: "Policy", specialty: "AI governance", years: 8, rate: 200, hoursPerWeek: 6,
    id: "TX-4468-1120", since: "11.04.26", tier: "Senior",
    slug: "hana-sato", location: "Tokyo", languages: ["English", "Japanese"],
    rating: 4.84, reviews: 15, engagements: 16, responseHours: 8,
    bio: "Former regulator. Reviews model policies and refusal behaviour against public-sector guidance in Asia and the EU.",
    topics: ["Regulation", "Model policy", "EU AI Act", "Public sector"],
    credentials: [
      { name: "Public service record", issuer: "Government registry", verified: "Apr 2026" },
      { name: "MPP · Public policy", issuer: "University registry", verified: "Apr 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Apr 2026" },
    ],
    quotes: [{ text: "Sharp on nuance, and never hand-wavy.", who: "Policy research lab", kind: "Review" }],
  },
  {
    name: "Kwame Asante", email: "", field: "Design", specialty: "Accessibility", years: 10, rate: 180, hoursPerWeek: 8,
    id: "TX-6603-5549", since: "05.07.26", tier: "Principal",
    slug: "kwame-asante", location: "Accra · Berlin", languages: ["English", "German", "Twi"],
    rating: 4.93, reviews: 21, engagements: 23, responseHours: 2,
    bio: "Accessibility lead. Audits generated interfaces and grades UI agents against WCAG and real assistive-tech use.",
    topics: ["WCAG", "Screen readers", "UI agents", "Design systems"],
    credentials: [
      { name: "CPACC certification", issuer: "Professional body", verified: "Jul 2026" },
      { name: "Employment check", issuer: "Employer letter", verified: "Jul 2026" },
      { name: "Government ID", issuer: "Identity check", verified: "Jul 2026" },
    ],
    quotes: [{ text: "Every finding came with a fix and a reason.", who: "Product design team", kind: "Audit" }],
  },
];

export const findExpert = (key: string) =>
  EXPERTS.find((e) => e.slug === key || e.id.toLowerCase() === key.toLowerCase());

export const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
