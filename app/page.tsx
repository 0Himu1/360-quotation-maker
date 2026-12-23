"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Copy, FileText, Plus, Search, Trash2 } from "lucide-react";
import AppNav from "@/components/AppNav";
import { totals } from "@/lib/calc";
import { bdt, longDate } from "@/lib/format";
import { newId, nextQuoteNumber } from "@/lib/newQuote";
import type { Quote } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store";
import { quotationActions } from "@/store/quotationsSlice";

export default function QuotationsPage() {
  const quotes = useAppSelector(s => s.quotations.quotes);
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? quotes.filter(x => [x.clientName, x.phone, x.number, x.projectLocation].some(v => v.toLowerCase().includes(q))) : quotes;
  }, [quotes, query]);

  function duplicate(id: string) {
    const src = quotes.find(q => q.id === id);
    if (!src) return;
    dispatch(quotationActions.duplicateQuote({
      sourceId: id, id: newId(), number: nextQuoteNumber(quotes), now: new Date().toISOString(),
      itemIds: src.items.map(() => newId()),
    }));
  }

  /** Add quotations from a JSON file (an array of quotes). Existing quotations are never replaced. */
  async function importFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const list: Quote[] = Array.isArray(data) ? data : [data];
      if (!list.every(q => q && typeof q.clientName === "string" && Array.isArray(q.items))) throw new Error("bad shape");
      const used = new Set(quotes.map(q => q.number));
      const taken = [...quotes];
      for (const q of list) {
        const number = used.has(q.number) ? nextQuoteNumber(taken) : q.number;
        const copy: Quote = { ...q, id: newId(), number, items: q.items.map(i => ({ ...i, id: newId() })) };
        used.add(number);
        taken.push(copy);
        dispatch(quotationActions.createQuote(copy));
      }
    } catch {
      window.alert("This file is not a valid quotation JSON.");
    }
  }

  function remove(id: string, label: string) {
    if (window.confirm(`Delete quotation ${label}? This cannot be undone.`)) dispatch(quotationActions.deleteQuote(id));
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Quotations</h1>
            <p className="text-sm text-slate-500">Saved in this browser. {quotes.length} in total.</p>
          </div>
          <label className="btn cursor-pointer">Import JSON
            <input type="file" accept="application/json,.json" className="hidden" onChange={importFile} />
          </label>
          <label className="relative w-full max-w-sm">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input className="input pl-9" placeholder="Search client, phone or number" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
        </div>

        {!quotes.length ? (
          <div className="card flex flex-col items-center gap-3 py-16 text-center">
            <FileText size={36} className="text-brand" />
            <p className="font-semibold">No quotations yet</p>
            <p className="text-sm text-slate-500">Start with the client name and address, then add items from the catalog.</p>
            <Link href="/quotation/new" className="btn btn-primary"><Plus size={15} /> New quotation</Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Number</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Project location</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Items</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {shown.map(q => (
                  <tr key={q.id} className="border-t border-slate-100 hover:bg-orange-50/40">
                    <td className="px-4 py-3 font-medium"><Link className="text-brand-dark hover:underline" href={`/quotation/${q.id}`}>{q.number}</Link>
                      {q.agreement && <span className="ml-2 rounded bg-peach px-1.5 py-0.5 text-[11px] font-semibold text-brand-dark">Agreement</span>}</td>
                    <td className="px-4 py-3"><div className="font-medium">{q.clientName || "—"}</div><div className="text-xs text-slate-500">{q.phone}</div></td>
                    <td className="px-4 py-3 text-slate-600">{q.projectLocation || q.clientAddress}</td>
                    <td className="px-4 py-3 text-slate-600">{longDate(q.date)}</td>
                    <td className="px-4 py-3 text-right">{q.items.length}</td>
                    <td className="px-4 py-3 text-right font-semibold">{bdt(totals(q).total)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link className="btn" href={`/quotation/${q.id}`}>Open</Link>
                        <button className="btn" title="Duplicate" onClick={() => duplicate(q.id)}><Copy size={15} /></button>
                        <button className="btn btn-danger" title="Delete" onClick={() => remove(q.id, q.number)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!shown.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No match.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
