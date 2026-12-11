import rows from "./catalog.json";

export type Unit = "SQFT" | "NOS";

export interface Variant {
  id: string;
  product: string;
  series: string;
  subSeries: string;
  materials: string;
  warrantyNote: string;
  rate: number;
  unit: Unit;
}

export const catalog = rows as Variant[];

const unique = <T,>(items: T[]) => [...new Set(items)];

export const SERIES_ORDER = ["Regular", "Economy", "Standard", "Premium", "Special"];
const bySeriesOrder = (a: string, b: string) =>
  (SERIES_ORDER.indexOf(a) + 1 || 99) - (SERIES_ORDER.indexOf(b) + 1 || 99);

export const products = (): string[] => unique(catalog.map(v => v.product));

export const allSeries = (): string[] => unique(catalog.map(v => v.series)).sort(bySeriesOrder);

export const seriesFor = (product: string): string[] =>
  unique(catalog.filter(v => v.product === product).map(v => v.series)).sort(bySeriesOrder);

export const subSeriesFor = (product: string, series: string): string[] =>
  unique(catalog.filter(v => v.product === product && v.series === series).map(v => v.subSeries));

export const findVariant = (product: string, series: string, subSeries: string): Variant | undefined =>
  catalog.find(v => v.product === product && v.series === series && v.subSeries === subSeries);

export const variantById = (id: string): Variant | undefined => catalog.find(v => v.id === id);

export const AREA_SUGGESTIONS = [
  "Kitchen",
  "Living Room",
  "Dining Room",
  "Master Bedroom",
  "Child Bedroom",
  "Parents Bedroom",
  "Guest Bedroom",
  "Drawing Room",
  "Family Living",
  "Other Interior Work",
];
