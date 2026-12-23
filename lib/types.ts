import type { Unit } from "./catalog";

export interface Item {
  id: string;
  variantId: string;
  product: string;
  series: string;
  subSeries: string;
  applicationName: string;
  applicationArea: string;
  unit: Unit;
  quantity: string;
  /** Copied from the catalog when the variant is picked. Can be overridden per quotation (Edit); the catalog is not changed. */
  rate: number;
  warrantyNote: string;
  descriptionHtml: string;
}

export interface Quote {
  id: string;
  number: string;
  clientName: string;
  phone: string;
  email: string;
  clientAddress: string;
  projectLocation: string;
  date: string;
  title: string;
  intro: string;
  items: Item[];
  transport: string;
  discountOn: boolean;
  discount: string;
  showWarranty: boolean;
  termsHtml: string;
  /** Created the first time the Agreement view is opened. */
  agreement?: Agreement;
  createdAt: string;
  updatedAt: string;
}

export type ParaKey =
  | "opening" | "job" | "introduction" | "materials" | "services" | "scope"
  | "payment" | "general" | "changes" | "cancellation" | "validity";

export interface PaymentStage {
  id: string;
  label: string;
  percent: string;
  /** Fixed taka amount instead of a percent (e.g. a BDT 2,00,000 advance). */
  fixed?: boolean;
  amount?: string;
}

export interface BankDetails {
  bank: string;
  accountName: string;
  accountNumber: string;
  branch: string;
}

export interface Agreement {
  title: string;
  date: string;
  /** e.g. "Residence at Mirpur DOHS". Used as {{project}} in the text. */
  projectDescription: string;
  durationDays: string;
  validityMonths: string;
  phases: string;
  vatNote: string;
  payments: PaymentStage[];
  companySignatories: string[];
  clientSignatories: string[];
  clientBank: BankDetails;
  paras: Record<ParaKey, string>;
}

export interface Settings {
  defaultTermsHtml: string;
  defaultIntro: string;
  defaultTitle: string;
  signatoryName: string;
  signatoryTitle: string;
  /** Default agreement paragraph text, copied into each new agreement. */
  agreementParas: Record<ParaKey, string>;
}
