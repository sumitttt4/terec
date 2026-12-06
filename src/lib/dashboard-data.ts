export type InviteStatus = "new" | "accepted" | "declined";

export type Invite = {
  id: string;
  title: string;
  client: string;
  kind: string;
  match: number;
  rate: number;
  hours: number;
  due: string;
  status: InviteStatus;
  brief: string;
  deliverables: string[];
  reasons: [string, number][];
};

export const INVITES: Invite[] = [
  {
    id: "ENG-2291",
    title: "Post-MI care pathway review",
    client: "Clinical AI lab",
    kind: "Evaluation",
    match: 97,
    rate: 260,
    hours: 6,
    due: "Dec 09",
    status: "new",
    brief: "Review 40 model-generated care pathways for patients after myocardial infarction and flag clinically unsafe or outdated recommendations.",
    deliverables: ["Pass/fail on 40 pathways", "Written rationale for each fail", "30-min debrief call"],
    reasons: [["Specialty", 98], ["Guideline familiarity", 95], ["Past ratings", 96]],
  },
  {
    id: "ENG-2288",
    title: "Echo report labeling rubric",
    client: "Imaging startup",
    kind: "Data",
    match: 92,
    rate: 220,
    hours: 10,
    due: "Dec 12",
    status: "new",
    brief: "Help design a labeling rubric for echocardiogram reports, then label a 200-report calibration set.",
    deliverables: ["Rubric v1 (1–2 pages)", "200 labeled reports", "Edge-case notes"],
    reasons: [["Specialty", 94], ["Imaging experience", 88], ["Availability", 93]],
  },
  {
    id: "ENG-2274",
    title: "Anticoagulation guideline interview",
    client: "Research team",
    kind: "Interview",
    match: 88,
    rate: 300,
    hours: 1,
    due: "Dec 08",
    status: "new",
    brief: "A one-hour recorded interview on how practising cardiologists choose anticoagulation therapy in elderly patients.",
    deliverables: ["60-min video interview"],
    reasons: [["Specialty", 90], ["Seniority", 92], ["Availability", 80]],
  },
  {
    id: "ENG-2261",
    title: "Cardiology triage model red-team",
    client: "Frontier AI lab",
    kind: "Red-team",
    match: 84,
    rate: 280,
    hours: 12,
    due: "Dec 18",
    status: "accepted",
    brief: "Probe a triage assistant for dangerous advice in chest-pain scenarios. Write adversarial cases and grade responses.",
    deliverables: ["50 adversarial prompts", "Graded transcripts", "Risk summary"],
    reasons: [["Specialty", 90], ["Red-team history", 76], ["Past ratings", 96]],
  },
  {
    id: "ENG-2240",
    title: "Wearables arrhythmia dataset audit",
    client: "Health device co.",
    kind: "Audit",
    match: 71,
    rate: 200,
    hours: 8,
    due: "Dec 20",
    status: "new",
    brief: "Spot-check 500 ECG strips from a consumer wearable dataset for label errors in AF and flutter classes.",
    deliverables: ["Error-rate estimate", "List of mislabeled strips"],
    reasons: [["Specialty", 82], ["ECG reading", 70], ["Availability", 61]],
  },
];

export type Engagement = {
  id: string;
  title: string;
  client: string;
  rate: number;
  budgetHours: number;
  loggedHours: number;
  due: string;
  milestones: { label: string; done: boolean }[];
};

export const ENGAGEMENTS: Engagement[] = [
  {
    id: "ENG-2261",
    title: "Cardiology triage model red-team",
    client: "Frontier AI lab",
    rate: 280,
    budgetHours: 12,
    loggedHours: 7.5,
    due: "Dec 18",
    milestones: [
      { label: "Kickoff and scope", done: true },
      { label: "50 adversarial prompts", done: true },
      { label: "Graded transcripts", done: false },
      { label: "Risk summary", done: false },
    ],
  },
  {
    id: "ENG-2198",
    title: "Heart-failure discharge notes QA",
    client: "Hospital network",
    rate: 240,
    budgetHours: 16,
    loggedHours: 14,
    due: "Dec 10",
    milestones: [
      { label: "Sample 120 notes", done: true },
      { label: "Score against rubric", done: true },
      { label: "Final report", done: false },
    ],
  },
  {
    id: "ENG-2150",
    title: "Lipid therapy explainer review",
    client: "Patient education co.",
    rate: 200,
    budgetHours: 4,
    loggedHours: 4,
    due: "Nov 28",
    milestones: [
      { label: "Accuracy pass", done: true },
      { label: "Plain-language pass", done: true },
    ],
  },
];

export const EARNINGS = [1820, 2460, 2110, 3080, 2740, 3520, 3190, 4120, 3880, 4460, 4210, 5140];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const BY_KIND: [string, number][] = [
  ["Evaluation", 14820],
  ["Red-team", 9640],
  ["Data", 7310],
  ["Interview", 5400],
  ["Audit", 3560],
];

export type Payout = { id: string; date: string; amount: number; status: "Paid" | "Pending" | "Scheduled"; ref: string };

export const PAYOUTS: Payout[] = [
  { id: "PO-8820", date: "Dec 15", amount: 2860, status: "Scheduled", ref: "ENG-2198, ENG-2261" },
  { id: "PO-8812", date: "Dec 06", amount: 1240, status: "Paid", ref: "ENG-2150" },
  { id: "PO-8790", date: "Nov 30", amount: 3360, status: "Paid", ref: "ENG-2102" },
  { id: "PO-8761", date: "Nov 15", amount: 2180, status: "Paid", ref: "ENG-2087, ENG-2091" },
  { id: "PO-8733", date: "Oct 31", amount: 2930, status: "Paid", ref: "ENG-2044" },
];

export const ACTIVITY = [
  { t: "09:42", e: "Payout of $1,240.00 sent", ref: "PO-8812" },
  { t: "Yesterday", e: "Rated 4.9 on ENG-2261 milestone 2", ref: "ENG-2261" },
  { t: "Dec 04", e: "Credential renewed · Cardiology board", ref: "TX-0412-2291" },
  { t: "Dec 02", e: "Matched to 3 new engagements", ref: "MATCH" },
];

export type Credential = { name: string; issuer: string; status: "Verified" | "Expiring" | "In review"; expires: string };

export const CREDENTIALS: Credential[] = [
  { name: "Board certification · Cardiology", issuer: "Medical board", status: "Verified", expires: "Dec 2031" },
  { name: "Medical licence", issuer: "State licensing body", status: "Expiring", expires: "Feb 2027" },
  { name: "Government ID", issuer: "Identity check", status: "Verified", expires: "Mar 2030" },
  { name: "Fellowship · Interventional", issuer: "Teaching hospital", status: "In review", expires: "—" },
];

export const usd = (n: number, cents = false) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;
