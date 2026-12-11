"use client";

import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Layers, Plus } from "lucide-react";
import { useId, useState } from "react";
import { AREA_SUGGESTIONS, allSeries } from "@/lib/catalog";
import type { Quote } from "@/lib/types";
import ItemCard from "./ItemCard";
import type { QuoteActions } from "./useQuote";

export default function ItemsSection({ quote, actions }: { quote: Quote; actions: QuoteActions }) {
  const [globalSeries, setGlobalSeries] = useState("");
  const areaListId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const areas = [...new Set([...quote.items.map(i => i.applicationArea.trim()).filter(Boolean), ...AREA_SUGGESTIONS])];

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = quote.items.findIndex(i => i.id === active.id);
    const to = quote.items.findIndex(i => i.id === over.id);
    if (from >= 0 && to >= 0) actions.moveItem(from, to);
  }

  function add() {
    const last = quote.items[quote.items.length - 1];
    actions.addItem(globalSeries || undefined, last?.applicationArea || undefined);
  }

  function changeGlobal(series: string) {
    setGlobalSeries(series);
    if (series && quote.items.length) actions.applySeriesToAll(series);
  }

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Products & services</h2>
        <div className="flex items-end gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
          <label className="block">
            <span className="field-label font-semibold">Global series</span>
            <span className="relative block">
              <Layers size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />
              <select className="input w-44 bg-white pl-9" value={globalSeries} onChange={e => changeGlobal(e.target.value)}
                title="Sets this series on every item that offers it, and on new items">
                <option value="">Select series…</option>
                {allSeries().map(s => <option key={s}>{s}</option>)}
              </select>
            </span>
          </label>
          <button type="button" className="btn" onClick={add}><Plus size={15} /> Add item</button>
        </div>
      </div>

      <datalist id={areaListId}>{areas.map(a => <option key={a} value={a} />)}</datalist>

      {!quote.items.length ? (
        <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
          No items added yet. Click &quot;Add item&quot; to begin.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={quote.items.map(i => i.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {quote.items.map((item, i) => <ItemCard key={item.id} item={item} index={i} actions={actions} areaListId={areaListId} />)}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <button type="button" onClick={add}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-sm font-medium text-brand-dark hover:bg-peach">
        <Plus size={15} /> Add item
      </button>
    </section>
  );
}
