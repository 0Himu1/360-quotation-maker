"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, GripVertical, Layers, LayoutGrid, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { products, seriesFor, subSeriesFor, variantById } from "@/lib/catalog";
import { lineTotal } from "@/lib/calc";
import { money, toNumber } from "@/lib/format";
import type { Item } from "@/lib/types";
import RichTextEditor from "./RichTextEditor";
import type { QuoteActions } from "./useQuote";

interface Props {
  item: Item;
  index: number;
  actions: QuoteActions;
  areaListId: string;
}

export default function ItemCard({ item, index, actions, areaListId }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const [editing, setEditing] = useState(false);
  /** Text typed in the rate box while it has focus; null shows the stored rate. */
  const [rateDraft, setRateDraft] = useState<string | null>(null);
  const seriesOptions = item.product ? seriesFor(item.product) : [];
  const subOptions = item.product && item.series ? subSeriesFor(item.product, item.series) : [];
  const ready = Boolean(item.variantId);
  const set = (patch: Parameters<QuoteActions["updateItem"]>[1]) => actions.updateItem(item.id, patch);
  const catalogRate = variantById(item.variantId)?.rate;
  const rateChanged = ready && catalogRate !== undefined && item.rate !== catalogRate;
  const onRateChange = (raw: string) => {
    // Digits and one decimal point only.
    const clean = raw.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
    setRateDraft(clean);
    set({ rate: toNumber(clean) });
  };

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-lg border p-4 ${ready ? "border-orange-200 bg-orange-50/40" : "border-slate-200 bg-slate-50"} ${isDragging ? "relative z-10 shadow-lg" : ""}`}>
      <div className="mb-3 flex items-center gap-2">
        <button ref={setActivatorNodeRef} {...attributes} {...listeners} type="button" title="Drag to reorder"
          className="cursor-grab rounded p-1 text-slate-400 hover:bg-slate-200 active:cursor-grabbing">
          <GripVertical size={16} />
        </button>
        <span className="text-sm font-semibold">Item {index + 1}</span>
        {item.series && <span className="rounded-full bg-peach px-2 py-0.5 text-xs font-medium text-brand-dark">{item.series}</span>}
        <div className="ml-auto flex gap-1">
          <button type="button" className={`btn px-2 py-1 text-xs ${editing ? "border-brand text-brand-dark" : ""}`} onClick={() => setEditing(v => !v)} disabled={!ready}
            title={ready ? "Edit rate and description" : "Choose a product first"}>
            <Pencil size={13} /> {editing ? "Close" : "Edit"}
          </button>
          <button type="button" className="btn px-2 py-1" title="Duplicate item" onClick={() => actions.duplicateItem(item.id)}><Copy size={13} /></button>
          <button type="button" className="btn btn-danger px-2 py-1" title="Delete item" onClick={() => actions.removeItem(item.id)}><Trash2 size={13} /></button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="field-label">Product</span>
          <span className="relative block">
            <LayoutGrid size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />
            <select className="input pl-9" value={item.product} onChange={e => actions.select(item.id, "product", e.target.value)}>
              <option value="">Select product…</option>
              {products().map(p => <option key={p}>{p}</option>)}
            </select>
          </span>
        </label>
        <label className="block"><span className="field-label">Series</span>
          <span className="relative block">
            <Layers size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />
            <select className="input pl-9" value={seriesOptions.includes(item.series) ? item.series : ""} disabled={!item.product}
              onChange={e => actions.select(item.id, "series", e.target.value)}>
              <option value="">Select series…</option>
              {seriesOptions.map(s => <option key={s}>{s}</option>)}
            </select>
          </span>
        </label>
        <label className="block"><span className="field-label">Sub series</span>
          <select className="input" value={item.subSeries} disabled={!subOptions.length}
            onChange={e => actions.select(item.id, "subSeries", e.target.value)}>
            <option value="">Select sub series…</option>
            {subOptions.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block"><span className="field-label">Application name</span>
          <input className="input" value={item.applicationName} placeholder="e.g. TV Cabinet" onChange={e => set({ applicationName: e.target.value })} />
        </label>
        <label className="block"><span className="field-label">Application area</span>
          <input className="input" list={areaListId} value={item.applicationArea} placeholder="e.g. Living Room" onChange={e => set({ applicationArea: e.target.value })} />
        </label>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="block"><span className="field-label font-semibold">Unit type</span>
          <select className="input" value={item.unit} onChange={e => set({ unit: e.target.value as Item["unit"] })}>
            <option value="SQFT">SQFT</option>
            <option value="NOS">NOS</option>
          </select>
        </label>
        <label className="block"><span className="field-label">{item.unit === "NOS" ? "Quantity (nos)" : "Area / SQFT"}</span>
          <input className="input" inputMode="decimal" placeholder={item.unit === "NOS" ? "Nos" : "Sqft"} value={item.quantity}
            onChange={e => set({ quantity: e.target.value.replace(/[^0-9.]/g, "") })} />
        </label>
        <label className="block"><span className="field-label">Rate (BDT){rateChanged && <span className="ml-1 text-brand-dark">· edited</span>}</span>
          {editing && ready ? (
            <input className="input border-brand" inputMode="decimal" placeholder="Rate" title="Rate for this quotation only. The catalog does not change."
              value={rateDraft ?? String(item.rate)}
              onFocus={() => setRateDraft(String(item.rate))}
              onBlur={() => setRateDraft(null)}
              onChange={e => onRateChange(e.target.value)} />
          ) : (
            <input className="input" readOnly tabIndex={-1} value={ready ? `৳${money(item.rate)}` : ""} placeholder="From catalog"
              title={rateChanged ? `Edited for this quotation. Catalog rate: ৳${money(catalogRate!)}` : "Rate comes from the product catalog. Click Edit to change it for this quotation."} />
          )}
          {editing && rateChanged && (
            <button type="button" className="mt-1 flex items-center gap-1 whitespace-nowrap text-xs text-slate-500 hover:text-brand-dark" title="Go back to the catalog rate"
              onClick={() => { setRateDraft(null); set({ rate: catalogRate! }); }}>
              <RotateCcw size={11} /> Catalog ৳{money(catalogRate!)}
            </button>
          )}
        </label>
        <label className="block"><span className="field-label">Total price</span>
          <input className="input font-semibold !text-brand-dark" readOnly tabIndex={-1} value={`৳${money(lineTotal(item))}`} />
        </label>
      </div>

      {editing && ready && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="field-label mb-0">Description (prints on the item page)</span>
            <button type="button" className="flex items-center gap-1 text-xs text-slate-500 hover:text-brand-dark"
              onClick={() => window.confirm("Replace this description with the catalog text?") && actions.resetDescription(item.id)}>
              <RotateCcw size={12} /> Reset to catalog text
            </button>
          </div>
          <RichTextEditor specRows label={`Description for item ${index + 1}`} value={item.descriptionHtml} onChange={html => set({ descriptionHtml: html })} />
        </div>
      )}
    </div>
  );
}
