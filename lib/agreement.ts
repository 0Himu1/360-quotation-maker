import { totals } from "./calc";
import { COMPANY } from "./company";
import { amountInWords, longDate, money, toNumber, todayDhaka } from "./format";
import { newId } from "./newQuote";
import type { Agreement, ParaKey, PaymentStage, Quote, Settings } from "./types";

/**
 * Agreement text, cleaned up from the signed client agreements (2026).
 * Meaning kept; spelling, grammar and the duration contradiction fixed.
 * Tokens in {{double braces}} are filled from the quotation when printed.
 * A paragraph that holds only {{summaryTable}} or {{paymentTable}} is replaced by that table.
 */

export interface ParaInfo {
  key: ParaKey;
  /** Printed heading; empty for the opening lines. */
  heading: string;
}

export const AGREEMENT_PARAS: ParaInfo[] = [
  { key: "opening", heading: "" },
  { key: "job", heading: "The Job" },
  { key: "introduction", heading: "Introduction" },
  { key: "materials", heading: "Material Specifications for the Interior Design Work" },
  { key: "services", heading: "Specific Services" },
  { key: "scope", heading: "Scope of the Work" },
  { key: "payment", heading: "Payment" },
  { key: "general", heading: "General Terms and Conditions" },
  { key: "changes", heading: "Changes" },
  { key: "cancellation", heading: "Cancellation" },
  { key: "validity", heading: "Validity of this Agreement" },
];

/** "Para 3. Material Specifications…" — opening has no number. */
export const paraHeading = (key: ParaKey) => {
  const index = AGREEMENT_PARAS.findIndex(p => p.key === key);
  const info = AGREEMENT_PARAS[index];
  return info && info.heading ? `Para ${index}. ${info.heading}` : "";
};

export const AGREEMENT_TOKENS = [
  "client", "clientAddress", "project", "date", "signatory", "company", "total", "totalWords",
  "duration", "validity", "phases", "quoteNumber", "quoteDate", "vatNote",
] as const;
export type AgreementToken = (typeof AGREEMENT_TOKENS)[number];

export const TABLE_TOKENS = ["summaryTable", "paymentTable"] as const;
export type TableToken = (typeof TABLE_TOKENS)[number];

const li = (items: string[], ordered = false) => {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map(i => `<li><p>${i}</p></li>`).join("")}</${tag}>`;
};

export const DEFAULT_AGREEMENT_PARAS: Record<ParaKey, string> = {
  opening:
    "<p>This agreement is made on <strong>{{date}}</strong> between <strong>{{signatory}}</strong>, {{company}} (the Company or the Designer), and <strong>{{client}}</strong>, {{clientAddress}} (the Client), for the interior design work of the {{project}}.</p>" +
    "<p>The Client and the Designer agree to the following provisions:</p>",
  job:
    "<p>The Client is hiring the Designer ({{company}}) to perform the interior design and installation works at the {{project}}, as discussed between both parties.</p>",
  introduction:
    "<p>The total cost is Taka {{total}}/- ({{totalWords}}), including material cost, labour cost, overhead charges, transportation cost, loading and unloading charges, miscellaneous charges, company service charge and supervision charges. If the cost turns out higher, the owner of the building / the Client has no responsibility. It is the sole responsibility of the Company ({{company}}) to finish the work.</p>" +
    "<p>The total estimated cost of the interior works, when completed, will be Taka {{total}}/- ({{totalWords}}). This includes all raw materials as per the specifications in this agreement, for the full qualities and quantities, and all interior work expenses of the property, including supervision charges, consultancy charges, interior design charges and any other services given by the Company to the Client.</p>" +
    "<p>The interior design must conform to the requirements stated by the Client. Any fluctuation in the rates of material cost, labour cost, overhead charges or any other incidental charges will not be borne by the Client. No cost escalation will be accepted during or after the completion of the work, and any such expense shall be the sole responsibility of the Company or the interior designer.</p>" +
    "<p>If any defect or damage is found in the interior design work or installation due to inferior raw materials, an improper combination of raw materials or wrong installation, it will be rectified by the Company or the interior designer. The Client has the right to demolish or reconstruct the affected work to rectify such damage, after informing the Company, and the Company or the interior designer will meet all such expenses during the contract period.</p>" +
    "<p>The Company / interior designer will use only the best quality and the full quantity of materials specified in this agreement, and will take the architect's concurrence at every stage, informing the Client at each phase of the interior works. The Client and the Client's appointed architect reserve the right to reject, replace or change the combination of materials if found inferior to the quality specified by the Company during the work. Such replacements must be done immediately at the Client's request.</p>",
  materials: li([
    "<strong>Plywood</strong> BWP 550 grade",
    "<strong>Finish</strong> Glossy, matt",
    "<strong>Material pressing</strong> Hot press",
    "<strong>Core ply</strong> Gorjon ply",
    "<strong>Accessories</strong> SS 304 grade",
    "<strong>Hinges and hardware</strong> SS 304 grade",
    "<strong>Edge banding machine</strong> SCM (Italy)",
    "<strong>Adhesives</strong> Jotun / Henkel (German glue)",
  ]),
  services:
    "<p>The Designer will perform the following services as part of this job:</p>" +
    li([
      "Interior design and interior consultancy work.",
      "Installation works as per the discussions between both parties.",
      "Details of the interior design work and project, as summarised below.",
    ], true) +
    "<p>{{summaryTable}}</p>" +
    "<p>Net price agreed by {{company}} for the above project: <strong>Taka {{total}}/-</strong> ({{totalWords}}). {{vatNote}}. Materials, quantities and rates for each item are given in Quotation {{quoteNumber}} dated {{quoteDate}}.</p>",
  scope:
    li([
      "All the works mentioned in Para 4 under Specific Services.",
      "Interior design works.",
      "Interior consultancy works.",
      "All drawings related to the interior design works.",
      "Construction and installation of the interior works as per the agreed interior design drawings.",
    ], true) +
    "<p>Work will begin on receipt of the advance payment and is estimated to take {{duration}} days to complete. Work will happen in the following phases: {{phases}}.</p>",
  payment:
    "<p>Payment shall be made by the Client to the Company at the stages below, after confirmation from the authorised signatory. Payments may be made by bank transfer or in cash. For bank payments, the amount must be transferred from the Client's bank account to the Company's official bank account given at the end of this agreement. (Amount mentioned below or the actual amount, whichever is lower.)</p>" +
    "<p>{{paymentTable}}</p>" +
    "<p>The Client will pay the Company Taka {{total}}/- ({{totalWords}}) for the services above. Non-payment as per the agreed payment terms will result in stoppage of work or termination of the agreement.</p>",
  general: li([
    "We will inform the Client of the starting date, from which they may bring drawings, materials or any other work to the work site.",
    "The complete scope of work (scope of work, interior design drawings, etc.) is attached with this agreement.",
    "A time chart showing the different steps of work with time intervals will be provided.",
    "The different stages of work will be specified clearly.",
    "Any damage to the Client's property caused by the interior design company's workers or employees during work at the site will be borne by the Company.",
    "If there is any delay during installation, the Client and the site engineer will be informed and the reason will be explained.",
    "During the work, care will be taken not to disrupt or damage surrounding property or work done by the main contractor or other subcontractors.",
    "If the Company ({{company}}) discontinues the work for any reason, it shall refund the full amount received from the Client and provide compensation to the Client. The Company shall supply and install products of the same quality as specified in Para 3 (Material Specifications).",
    "This agreement will be signed on paper by all parties (the Client and {{company}}).",
    "If the start of work is delayed and material prices change after the agreement date, the change may be reflected in the cost when work starts. Quotations are normally valid for a maximum of 3 months.",
    "If the work is delayed because of the Client, the effect on the work and the rates shall be compensated by the Client.",
  ], true),
  changes:
    "<p>Any change to this plan must be discussed with the Client and approved in writing before it is carried out.</p>",
  cancellation:
    "<p>The Company has the right to terminate this agreement if any payment issue occurs.</p>",
  validity:
    "<p>This agreement is valid for {{validity}} months, and the work will be finished within {{duration}} days from receipt of the first instalment. This agreement is subject to the laws and regulations of Bangladesh.</p>",
};

export const DEFAULT_PAYMENTS: Omit<PaymentStage, "id">[] = [
  { label: "At the time of signing the agreement", percent: "60" },
  { label: "Second instalment, on arrival at the factory", percent: "30" },
  { label: "At key handover, after successful finishing and handover of the interior works", percent: "10" },
];

export const agreementParasFrom = (settings: Settings): Record<ParaKey, string> => ({
  ...DEFAULT_AGREEMENT_PARAS,
  ...(settings.agreementParas ?? {}),
});

export function newAgreement(quote: Quote, settings: Settings): Agreement {
  const where = quote.projectLocation.trim() || quote.clientAddress.trim();
  return {
    title: "Agreement for Residence Interior Design Works",
    date: todayDhaka(),
    projectDescription: where ? `residence at ${where}` : "residence",
    durationDays: "30",
    validityMonths: "3",
    phases: "site measurement, material purchase, case making, installation at site",
    vatNote: "This is a VAT-excluded estimate",
    payments: DEFAULT_PAYMENTS.map(p => ({ ...p, id: newId() })),
    companySignatories: ["", "", "", ""],
    clientSignatories: ["", ""],
    clientBank: { bank: "", accountName: "", accountNumber: "", branch: "" },
    paras: agreementParasFrom(settings),
  };
}

export interface PaymentRow {
  id: string;
  label: string;
  fixed: boolean;
  percent: number;
  amount: number;
}

const fixedAmount = (p: PaymentStage) => Math.max(0, Math.round(toNumber(p.amount)));

/** Sum of the fixed-amount stages. */
export const fixedSum = (agreement: Agreement) =>
  agreement.payments.reduce((s, p) => s + (p.fixed ? fixedAmount(p) : 0), 0);

/** Sum of the percent stages only. */
export const percentSum = (agreement: Agreement) =>
  agreement.payments.reduce((s, p) => s + (p.fixed ? 0 : Math.max(0, toNumber(p.percent))), 0);

export const hasPercentStages = (agreement: Agreement) => agreement.payments.some(p => !p.fixed);

/**
 * Stage amounts. Fixed-amount stages are taken first; percent stages share the balance
 * (total minus fixed amounts). With no fixed stage the balance is the whole total.
 * When the percent stages add up to 100%, the last one takes the rounding remainder.
 */
export function paymentRows(agreement: Agreement, total: number): PaymentRow[] {
  const balance = Math.max(0, total - fixedSum(agreement));
  const rows: PaymentRow[] = agreement.payments.map(p => {
    if (p.fixed) return { id: p.id, label: p.label, fixed: true, percent: 0, amount: fixedAmount(p) };
    const percent = Math.max(0, toNumber(p.percent));
    return { id: p.id, label: p.label, fixed: false, percent, amount: Math.round((balance * percent) / 100) };
  });
  const percentRows = rows.filter(r => !r.fixed);
  if (percentRows.length && Math.abs(percentSum(agreement) - 100) < 1e-9) {
    const others = percentRows.slice(0, -1).reduce((s, r) => s + r.amount, 0);
    percentRows[percentRows.length - 1].amount = balance - others;
  }
  return rows;
}

export function agreementWarnings(quote: Quote, agreement: Agreement): string[] {
  const list: string[] = [];
  const total = totals(quote).total;
  const sum = percentSum(agreement);
  const fixed = fixedSum(agreement);
  if (hasPercentStages(agreement) && Math.abs(sum - 100) > 1e-9) list.push(`Percent stages add up to ${money(sum)}%, not 100%.`);
  if (fixed > total) list.push(`Fixed payments (BDT ${money(fixed)}) are more than the total (BDT ${money(total)}).`);
  if (!hasPercentStages(agreement) && agreement.payments.length && fixed !== total) {
    list.push(`Fixed payments add up to BDT ${money(fixed)}, not the total BDT ${money(total)}.`);
  }
  if (!quote.clientName.trim()) list.push("Client name is empty.");
  if (!quote.clientAddress.trim()) list.push("Client address is empty.");
  if (!agreement.projectDescription.trim()) list.push("Project description is empty.");
  if (totals(quote).total <= 0) list.push("Quotation total is 0. Add items first.");
  return list;
}

const BLANK = "____________";

export function tokenValues(quote: Quote, agreement: Agreement, settings: Settings): Record<AgreementToken, string> {
  const total = totals(quote).total;
  const v = (s: string) => s.trim() || BLANK;
  return {
    client: v(quote.clientName),
    clientAddress: v(quote.clientAddress),
    project: v(agreement.projectDescription),
    date: v(longDate(agreement.date)),
    signatory: v(settings.signatoryName),
    company: COMPANY.name,
    total: money(total),
    totalWords: amountInWords(total),
    duration: v(agreement.durationDays),
    validity: v(agreement.validityMonths),
    phases: v(agreement.phases),
    quoteNumber: v(quote.number),
    quoteDate: v(longDate(quote.date)),
    vatNote: agreement.vatNote.trim().replace(/\.$/, ""),
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Client name and money amounts are printed bold everywhere in the agreement. */
const BOLD_TOKENS = new Set<AgreementToken>(["client", "total", "totalWords"]);

/** Replace {{token}} with escaped values. Table tokens and unknown tokens are left as they are. */
export function fillTokens(html: string, values: Record<AgreementToken, string>): string {
  return html.replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (match, name: string) => {
    if (!(name in values)) return match;
    const value = escapeHtml(values[name as AgreementToken]);
    return BOLD_TOKENS.has(name as AgreementToken) ? `<strong>${value}</strong>` : value;
  });
}
