"use client";

import { useMemo, useState } from "react";
import AppNav from "@/components/AppNav";
import { allSeries, catalog, products } from "@/lib/catalog";
import { scopeLine, specRows } from "@/lib/catalog/specs";
import { money } from "@/lib/format";

export default function CatalogPage() {
  const [product, setProduct] = useState("");
  const [series, setSeries] = useState("");
  const rows = useMemo(
    () => catalog.filter(v => (!product || v.product === product) && (!series || v.series === series)),
    [product, series],
  );
  const grouped = useMemo(() => {
    const map = new Map<string, typeof rows>();
    rows.forEach(v => map.set(v.product, [...(map.get(v.product) ?? []), v]));
    return [...map.entries()];
  }, [rows]);

  return (
    <>
      <AppNav />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Product catalog</h1>
            <p className="text-sm text-slate-500">
              Read only. {catalog.length} priced options from the 360 price sheet. Rates in BDT per unit.
            </p>
          </div>
          <div className="flex gap-2">
            <select className="input w-56" value={product} onChange={e => setProduct(e.target.value)} aria-label="Product">
              <option value="">All products</option>
              {products().map(p => <option key={p}>{p}</option>)}
            </select>
            <select className="input w-40" value={series} onChange={e => setSeries(e.target.value)} aria-label="Series">
              <option value="">All series</option>
              {allSeries().map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-6">
          {grouped.map(([name, variants]) => (
            <section key={name} className="card p-0">
              <h2 className="border-b border-slate-100 px-5 py-3 text-base font-bold text-brand-dark">{name}</h2>
              <div className="divide-y divide-slate-100">
                {variants.map(v => (
                  <div key={v.id} className="grid gap-4 px-5 py-4 md:grid-cols-[180px_1fr_140px]">
                    <div>
                      <div className="font-semibold">{v.series}</div>
                      <div className="text-sm text-slate-500">{v.subSeries}</div>
                    </div>
                    <div className="text-sm">
                      <p className="mb-1 italic text-slate-500">{scopeLine(v)}</p>
                      <dl className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-0.5">
                        {specRows(v).map(r => (
                          <div key={r.label} className="contents">
                            <dt className="font-medium text-slate-700">{r.label}</dt>
                            <dd className="text-slate-600">{r.value}</dd>
                          </div>
                        ))}
                        {v.warrantyNote && (
                          <div className="contents">
                            <dt className="font-medium text-slate-400">Guarantee & warranty</dt>
                            <dd className="text-slate-400">{v.warrantyNote} <span className="text-xs">(hidden on quotations unless turned on)</span></dd>
                          </div>
                        )}
                      </dl>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{money(v.rate)}</div>
                      <div className="text-xs text-slate-500">BDT / {v.unit === "SQFT" ? "sft" : "nos"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
