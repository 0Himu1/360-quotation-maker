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
  /** Copied from the catalog when the variant is picked. Not editable. */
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
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  defaultTermsHtml: string;
  defaultIntro: string;
  defaultTitle: string;
  signatoryName: string;
  signatoryTitle: string;
}
