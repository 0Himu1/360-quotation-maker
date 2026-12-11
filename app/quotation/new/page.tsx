"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AppNav from "@/components/AppNav";
import { newQuote } from "@/lib/newQuote";
import { useAppDispatch, useAppSelector } from "@/store";
import { quotationActions } from "@/store/quotationsSlice";

export default function NewQuotationPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const quotes = useAppSelector(s => s.quotations.quotes);
  const settings = useAppSelector(s => s.settings);
  const [form, setForm] = useState({ clientName: "", phone: "", clientAddress: "", projectLocation: "" });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const quote = newQuote(quotes, settings, {
      clientName: form.clientName.trim(),
      phone: form.phone.trim(),
      clientAddress: form.clientAddress.trim(),
      projectLocation: form.projectLocation.trim(),
    });
    dispatch(quotationActions.createQuote(quote));
    router.push(`/quotation/${quote.id}`);
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto max-w-xl px-4 py-10">
        <form onSubmit={submit} className="card space-y-4">
          <div>
            <h1 className="text-xl font-bold">New quotation</h1>
            <p className="text-sm text-slate-500">Enter the client. You add items on the next screen.</p>
          </div>
          <label className="block"><span className="field-label">Client name *</span>
            <input className="input" required autoFocus value={form.clientName} onChange={set("clientName")} /></label>
          <label className="block"><span className="field-label">Phone number</span>
            <input className="input" inputMode="tel" value={form.phone} onChange={set("phone")} /></label>
          <label className="block"><span className="field-label">Client address</span>
            <input className="input" value={form.clientAddress} onChange={set("clientAddress")} /></label>
          <label className="block"><span className="field-label">Project location</span>
            <input className="input" placeholder="e.g. House 113, Road 15, Block C, Bashundhara" value={form.projectLocation} onChange={set("projectLocation")} /></label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn" onClick={() => router.back()}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create and add items</button>
          </div>
        </form>
      </main>
    </>
  );
}
