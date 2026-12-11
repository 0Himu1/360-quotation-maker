import { pad2, toNumber } from "./format";
import type { Item, Quote } from "./types";

export const lineTotal = (item: Item) => Math.round(Math.max(0, toNumber(item.quantity)) * item.rate);

export interface NumberedItem {
  item: Item;
  /** 1-based number across the whole quotation, after grouping by area. */
  number: number;
  area: string;
}

export interface AreaGroup {
  key: string;
  label: string;
  letter: string;
  items: NumberedItem[];
  total: number;
  range: string;
}

const normalizeArea = (area: string) => area.trim().replace(/\s+/g, " ");

/** Group items by application area (case-insensitive), keeping first-seen area order. */
export function groupByArea(quote: Quote): AreaGroup[] {
  const groups = new Map<string, { label: string; items: Item[] }>();
  for (const item of quote.items) {
    if (!item.variantId) continue;
    const label = normalizeArea(item.applicationArea) || "Other Interior Work";
    const key = label.toLowerCase();
    const group = groups.get(key) ?? { label, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  let n = 0;
  return [...groups.entries()].map(([key, g], index) => {
    const items = g.items.map(item => ({ item, number: ++n, area: g.label }));
    const first = items[0].number;
    const last = items[items.length - 1].number;
    return {
      key,
      label: g.label,
      letter: letterFor(index),
      items,
      total: items.reduce((sum, x) => sum + lineTotal(x.item), 0),
      range: first === last ? pad2(first) : `${pad2(first)}–${pad2(last)}`,
    };
  });
}

function letterFor(index: number): string {
  let s = "";
  let i = index;
  do {
    s = String.fromCharCode(65 + (i % 26)) + s;
    i = Math.floor(i / 26) - 1;
  } while (i >= 0);
  return s;
}

export function totals(quote: Quote) {
  const areas = groupByArea(quote);
  const subtotal = areas.reduce((sum, a) => sum + a.total, 0);
  const transport = Math.max(0, Math.round(toNumber(quote.transport)));
  const requested = quote.discountOn ? Math.max(0, Math.round(toNumber(quote.discount))) : 0;
  const discount = Math.min(requested, subtotal + transport);
  return { areas, subtotal, transport, discount, total: subtotal + transport - discount };
}

/** Problems that make the quotation incomplete. Shown as warnings, never block typing. */
export function warnings(quote: Quote): string[] {
  const list: string[] = [];
  if (!quote.clientName.trim()) list.push("Client name is empty.");
  if (!quote.items.length) list.push("No items added yet.");
  quote.items.forEach((item, i) => {
    const n = i + 1;
    if (!item.variantId) list.push(`Item ${n}: choose product, series and sub series.`);
    else {
      if (toNumber(item.quantity) <= 0) list.push(`Item ${n}: enter a quantity.`);
      if (item.unit === "NOS" && !Number.isInteger(toNumber(item.quantity))) list.push(`Item ${n}: NOS quantity must be a whole number.`);
      if (!item.applicationArea.trim()) list.push(`Item ${n}: enter the application area.`);
    }
  });
  if (quote.discountOn) {
    const { subtotal, transport } = totals(quote);
    if (toNumber(quote.discount) > subtotal + transport) list.push("Discount is larger than the total.");
  }
  return list;
}
