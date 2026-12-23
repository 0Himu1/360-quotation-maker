import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { findVariant, seriesFor, subSeriesFor, variantById } from "@/lib/catalog";
import { defaultDescription } from "@/lib/catalog/specs";
import type { Agreement, Item, ParaKey, Quote } from "@/lib/types";

export interface QuotationsState {
  quotes: Quote[];
}

const initialState: QuotationsState = { quotes: [] };

const find = (state: QuotationsState, id: string) => state.quotes.find(q => q.id === id);

const touch = (quote: Quote, now: string) => {
  quote.updatedAt = now;
};

export function emptyItem(id: string): Item {
  return {
    id, variantId: "", product: "", series: "", subSeries: "", applicationName: "", applicationArea: "",
    unit: "SQFT", quantity: "", rate: 0, warrantyNote: "", descriptionHtml: "",
  };
}

/** Apply a catalog variant to an item: rate, unit, warranty note and fresh description. */
function applyVariant(item: Item, variantId: string) {
  const v = variantById(variantId);
  if (!v) {
    item.variantId = "";
    item.rate = 0;
    item.warrantyNote = "";
    return;
  }
  const productChanged = item.variantId === "" || variantById(item.variantId)?.product !== v.product;
  if (!item.applicationName.trim() || productChanged) item.applicationName = v.product;
  item.variantId = v.id;
  item.rate = v.rate;
  item.unit = v.unit;
  item.warrantyNote = v.warrantyNote;
  item.descriptionHtml = defaultDescription(v);
}

/** Resolve product / series / sub series after one of them changed. */
function resolveSelection(item: Item) {
  const options = item.product && item.series ? subSeriesFor(item.product, item.series) : [];
  if (!options.includes(item.subSeries)) item.subSeries = options.length === 1 ? options[0] : "";
  const v = findVariant(item.product, item.series, item.subSeries);
  if (v) {
    if (v.id !== item.variantId) applyVariant(item, v.id);
  } else {
    item.variantId = "";
    item.rate = 0;
    item.warrantyNote = "";
  }
}

const slice = createSlice({
  name: "quotations",
  initialState,
  reducers: {
    createQuote(state, { payload }: PayloadAction<Quote>) {
      state.quotes.unshift(payload);
    },
    updateQuote(state, { payload }: PayloadAction<{ id: string; patch: Partial<Omit<Quote, "id" | "items">>; now: string }>) {
      const q = find(state, payload.id);
      if (!q) return;
      Object.assign(q, payload.patch);
      touch(q, payload.now);
    },
    deleteQuote(state, { payload }: PayloadAction<string>) {
      state.quotes = state.quotes.filter(q => q.id !== payload);
    },
    duplicateQuote(state, { payload }: PayloadAction<{ sourceId: string; id: string; number: string; now: string; itemIds: string[] }>) {
      const src = find(state, payload.sourceId);
      if (!src) return;
      const copy: Quote = JSON.parse(JSON.stringify(src));
      copy.id = payload.id;
      copy.number = payload.number;
      copy.createdAt = payload.now;
      copy.updatedAt = payload.now;
      copy.items = copy.items.map((item, i) => ({ ...item, id: payload.itemIds[i] ?? item.id }));
      state.quotes.unshift(copy);
    },
    addItem(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; series?: string; area?: string; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q) return;
      const item = emptyItem(payload.itemId);
      if (payload.series) item.series = payload.series;
      if (payload.area) item.applicationArea = payload.area;
      q.items.push(item);
      touch(q, payload.now);
    },
    duplicateItem(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; newId: string; now: string }>) {
      const q = find(state, payload.quoteId);
      const index = q?.items.findIndex(i => i.id === payload.itemId) ?? -1;
      if (!q || index < 0) return;
      q.items.splice(index + 1, 0, { ...q.items[index], id: payload.newId });
      touch(q, payload.now);
    },
    removeItem(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q) return;
      q.items = q.items.filter(i => i.id !== payload.itemId);
      touch(q, payload.now);
    },
    moveItem(state, { payload }: PayloadAction<{ quoteId: string; from: number; to: number; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q) return;
      const [moved] = q.items.splice(payload.from, 1);
      if (moved) q.items.splice(payload.to, 0, moved);
      touch(q, payload.now);
    },
    /** Product, series or sub series picked from the cascade. */
    selectVariantPart(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; part: "product" | "series" | "subSeries"; value: string; now: string }>) {
      const item = find(state, payload.quoteId)?.items.find(i => i.id === payload.itemId);
      if (!item) return;
      if (payload.part === "product") {
        item.product = payload.value;
        // keep the series when the new product has it, otherwise pick the only one
        const series = payload.value ? seriesFor(payload.value) : [];
        if (!series.includes(item.series)) item.series = series.length === 1 ? series[0] : "";
      } else if (payload.part === "series") {
        item.series = payload.value;
      } else {
        item.subSeries = payload.value;
      }
      resolveSelection(item);
      touch(find(state, payload.quoteId)!, payload.now);
    },
    updateItem(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; patch: Partial<Pick<Item, "applicationName" | "applicationArea" | "quantity" | "unit" | "rate" | "descriptionHtml">>; now: string }>) {
      const q = find(state, payload.quoteId);
      const item = q?.items.find(i => i.id === payload.itemId);
      if (!q || !item) return;
      const patch = { ...payload.patch };
      // Rate override applies to this quotation only; the catalog is never changed.
      if (patch.rate !== undefined) patch.rate = Number.isFinite(patch.rate) ? Math.max(0, patch.rate) : 0;
      Object.assign(item, patch);
      touch(q, payload.now);
    },
    resetItemDescription(state, { payload }: PayloadAction<{ quoteId: string; itemId: string; now: string }>) {
      const q = find(state, payload.quoteId);
      const item = q?.items.find(i => i.id === payload.itemId);
      const v = item && variantById(item.variantId);
      if (!q || !item || !v) return;
      item.descriptionHtml = defaultDescription(v);
      touch(q, payload.now);
    },
    /** Global series: set the series on every item where the product offers it. */
    applySeriesToAll(state, { payload }: PayloadAction<{ quoteId: string; series: string; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q) return;
      for (const item of q.items) {
        if (!item.product) {
          item.series = payload.series;
          continue;
        }
        if (!subSeriesFor(item.product, payload.series).length) continue;
        item.series = payload.series;
        resolveSelection(item);
      }
      touch(q, payload.now);
    },
    /** First time the Agreement view is opened. Never overwrites an existing agreement. */
    initAgreement(state, { payload }: PayloadAction<{ quoteId: string; agreement: Agreement; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q || q.agreement) return;
      q.agreement = payload.agreement;
      touch(q, payload.now);
    },
    updateAgreement(state, { payload }: PayloadAction<{ quoteId: string; patch: Partial<Omit<Agreement, "paras">>; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q?.agreement) return;
      Object.assign(q.agreement, payload.patch);
      touch(q, payload.now);
    },
    setAgreementPara(state, { payload }: PayloadAction<{ quoteId: string; key: ParaKey; html: string; now: string }>) {
      const q = find(state, payload.quoteId);
      if (!q?.agreement) return;
      q.agreement.paras[payload.key] = payload.html;
      touch(q, payload.now);
    },
  },
});

export const quotationActions = slice.actions;
export default slice.reducer;
