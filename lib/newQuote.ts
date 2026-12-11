import { todayDhaka } from "./format";
import type { Quote, Settings } from "./types";

export const newId = () => crypto.randomUUID();

/** QT-YYYYMMDD-### : next free number for that date. */
export function nextQuoteNumber(existing: Quote[], date = todayDhaka()): string {
  const prefix = `QT-${date.replaceAll("-", "")}-`;
  const used = existing
    .map(q => q.number)
    .filter(n => n.startsWith(prefix))
    .map(n => Number(n.slice(prefix.length)))
    .filter(Number.isFinite);
  const next = (used.length ? Math.max(...used) : 0) + 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}

export function newQuote(existing: Quote[], settings: Settings, client: Partial<Quote> = {}): Quote {
  const now = new Date().toISOString();
  const date = todayDhaka();
  return {
    id: newId(),
    number: nextQuoteNumber(existing, date),
    clientName: "",
    phone: "",
    email: "",
    clientAddress: "",
    projectLocation: "",
    date,
    title: settings.defaultTitle,
    intro: settings.defaultIntro,
    items: [],
    transport: "0",
    discountOn: false,
    discount: "",
    showWarranty: false,
    termsHtml: settings.defaultTermsHtml,
    createdAt: now,
    updatedAt: now,
    ...client,
  };
}
