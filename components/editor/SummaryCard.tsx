"use client";

import { AlertTriangle } from "lucide-react";
import { totals, warnings } from "@/lib/calc";
import { money } from "@/lib/format";
import type { Quote } from "@/lib/types";
import RichTextEditor from "./RichTextEditor";
import type { QuoteActions } from "./useQuote";

const amount = (e: React.ChangeEvent<HTMLInputElement>) => e.target.value.replace(/[^0-9.]/g, "");

export default function SummaryCard({ quote, actions }: { quote: Quote; actions: QuoteActions }) {
  const t = totals(quote);
  const problems = warnings(quote);

  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Summary</h2>

      <label className="block"><span className="field-label">Transportation cost (৳)</span>
        <input className="input" inputMode="decimal" value={quote.transport} onChange={e => actions.update({ transport: amount(e) })} />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[#e05f00]" checked={quote.discountOn}
          onChange={e => actions.update({ discountOn: e.target.checked })} />
        Apply discount
      </label>
      {quote.discountOn && (
        <label className="block"><span className="field-label">Discount amount (৳)</span>
          <input className="input" inputMode="decimal" placeholder="Enter discount amount" autoFocus value={quote.discount}
            onChange={e => actions.update({ discount: amount(e) })} />
        </label>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[#e05f00]" checked={quote.showWarranty}
          onChange={e => actions.update({ showWarranty: e.target.checked })} />
        Show guarantee &amp; warranty rows on item pages
      </label>

      <dl className="space-y-1 border-t border-slate-100 pt-3 text-sm">
        <div className="flex justify-between text-slate-600"><dt>Subtotal</dt><dd>৳{money(t.subtotal)}</dd></div>
        <div className="flex justify-between text-slate-600"><dt>Transportation</dt><dd>৳{money(t.transport)}</dd></div>
        <div className="flex justify-between text-red-600"><dt>Discount</dt><dd>-৳{money(t.discount)}</dd></div>
        <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold"><dt>Total</dt><dd>৳{money(t.total)}</dd></div>
      </dl>

      {problems.length > 0 && (
        <ul className="space-y-1 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          {problems.map(p => <li key={p} className="flex gap-1.5"><AlertTriangle size={13} className="mt-0.5 shrink-0" /> {p}</li>)}
        </ul>
      )}

      <hr className="border-slate-100" />
      <h3 className="text-sm font-semibold text-slate-700">Letter</h3>
      <label className="block"><span className="field-label">Title</span>
        <input className="input" value={quote.title} onChange={e => actions.update({ title: e.target.value })} />
      </label>
      <label className="block"><span className="field-label">Intro paragraph</span>
        <textarea className="input min-h-20" value={quote.intro} onChange={e => actions.update({ intro: e.target.value })} />
      </label>
      <div>
        <span className="field-label">Terms &amp; conditions</span>
        <RichTextEditor specRows label="Terms and conditions" value={quote.termsHtml} onChange={html => actions.update({ termsHtml: html })} />
      </div>
    </section>
  );
}
