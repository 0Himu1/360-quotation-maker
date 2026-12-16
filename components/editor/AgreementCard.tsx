"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronRight, FileSignature, Landmark, Plus, RotateCcw, Trash2, Users, Wallet } from "lucide-react";
import { AGREEMENT_PARAS, AGREEMENT_TOKENS, agreementParasFrom, agreementWarnings, paraHeading, fixedSum, hasPercentStages, paymentRows, percentSum } from "@/lib/agreement";
import { totals } from "@/lib/calc";
import { money } from "@/lib/format";
import { newId } from "@/lib/newQuote";
import type { Agreement, BankDetails, ParaKey, Quote, Settings } from "@/lib/types";
import RichTextEditor from "./RichTextEditor";
import type { QuoteActions } from "./useQuote";

const percentInput = (value: string) => value.replace(/[^0-9.]/g, "");

export default function AgreementCard({ quote, agreement, settings, actions }: {
  quote: Quote; agreement: Agreement; settings: Settings; actions: QuoteActions;
}) {
  const total = totals(quote).total;
  const rows = paymentRows(agreement, total);
  const sum = percentSum(agreement);
  const fixed = fixedSum(agreement);
  const anyPercent = hasPercentStages(agreement);
  const problems = agreementWarnings(quote, agreement);
  const defaults = agreementParasFrom(settings);
  const [open, setOpen] = useState<ParaKey | null>(null);

  const set = (patch: Partial<Omit<Agreement, "paras">>) => actions.updateAgreement(patch);
  const text = (key: "title" | "date" | "projectDescription" | "durationDays" | "validityMonths" | "phases" | "vatNote") =>
    (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value });

  const setPayment = (id: string, patch: { label?: string; percent?: string; fixed?: boolean; amount?: string }) =>
    set({ payments: agreement.payments.map(p => (p.id === id ? { ...p, ...patch } : p)) });
  const setName = (key: "companySignatories" | "clientSignatories", index: number, value: string) =>
    set({ [key]: agreement[key].map((n, i) => (i === index ? value : n)) });
  // The project text follows the location while it still holds the automatic "residence at …" wording.
  const setLocation = (value: string) => {
    const auto = (where: string) => (where.trim() ? `residence at ${where.trim()}` : "residence");
    const oldWhere = quote.projectLocation.trim() || quote.clientAddress.trim();
    actions.update({ projectLocation: value });
    if (agreement.projectDescription === auto(oldWhere)) set({ projectDescription: auto(value.trim() || quote.clientAddress) });
  };
  const setBank = (key: keyof BankDetails, value: string) => set({ clientBank: { ...agreement.clientBank, [key]: value } });

  return (
    <>
      <section className="card space-y-4">
        <h2 className="flex items-center gap-2 font-semibold"><FileSignature size={17} /> Agreement details</h2>
        <p className="text-xs text-slate-500">Client address and project location are shared with the quotation: a change here also changes the quotation. Client name and the total come from the Quotation view.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2"><span className="field-label">Client address</span>
            <input className="input" value={quote.clientAddress} onChange={e => actions.update({ clientAddress: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="field-label">Project location</span>
            <input className="input" value={quote.projectLocation} onChange={e => setLocation(e.target.value)} /></label>
          <label className="block sm:col-span-2"><span className="field-label">Title</span>
            <input className="input" value={agreement.title} onChange={text("title")} /></label>
          <label className="block"><span className="field-label">Agreement date</span>
            <input className="input" type="date" value={agreement.date} onChange={text("date")} /></label>
          <label className="block"><span className="field-label">Project (fills &ldquo;the &hellip;&rdquo; in the text)</span>
            <input className="input" placeholder="residence at Mirpur DOHS" value={agreement.projectDescription} onChange={text("projectDescription")} /></label>
          <label className="block"><span className="field-label">Work duration (days)</span>
            <input className="input" inputMode="numeric" value={agreement.durationDays} onChange={text("durationDays")} /></label>
          <label className="block"><span className="field-label">Agreement validity (months)</span>
            <input className="input" inputMode="numeric" value={agreement.validityMonths} onChange={text("validityMonths")} /></label>
          <label className="block sm:col-span-2"><span className="field-label">Work phases</span>
            <input className="input" value={agreement.phases} onChange={text("phases")} /></label>
          <label className="block sm:col-span-2"><span className="field-label">VAT note</span>
            <input className="input" value={agreement.vatNote} onChange={text("vatNote")} /></label>
        </div>
        <div className="flex justify-between rounded-md bg-peach px-3 py-2 text-sm font-semibold">
          <span>Contract value (from quotation)</span><span>৳{money(total)}</span>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="flex items-center gap-2 font-semibold"><Wallet size={17} /> Payment stages</h2>
        <div className="space-y-2">
          {agreement.payments.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2">
              <span className="w-5 text-right text-xs font-semibold text-slate-500">{i + 1}</span>
              <input className="input flex-1" value={p.label} aria-label={`Stage ${i + 1} label`} onChange={e => setPayment(p.id, { label: e.target.value })} />
              <select className="input w-16 shrink-0 px-1.5" value={p.fixed ? "amount" : "percent"} aria-label={`Stage ${i + 1} type`}
                title="Percent of the balance, or a fixed taka amount"
                onChange={e => setPayment(p.id, e.target.value === "amount"
                  ? { fixed: true, amount: p.amount || String(rows[i]?.amount ?? "") }
                  : { fixed: false })}>
                <option value="percent">%</option>
                <option value="amount">৳</option>
              </select>
              {p.fixed ? (
                <input className="input w-28 shrink-0 text-right" inputMode="numeric" placeholder="200000" value={p.amount ?? ""} aria-label={`Stage ${i + 1} amount`}
                  onChange={e => setPayment(p.id, { amount: percentInput(e.target.value) })} />
              ) : (
                <span className="relative w-28 shrink-0">
                  <input className="input pr-6 text-right" inputMode="decimal" value={p.percent} aria-label={`Stage ${i + 1} percent`}
                    onChange={e => setPayment(p.id, { percent: percentInput(e.target.value) })} />
                  <span className="pointer-events-none absolute right-2 top-2 text-sm text-slate-400">%</span>
                </span>
              )}
              <span className="w-24 shrink-0 text-right text-sm font-medium">৳{money(rows[i]?.amount ?? 0)}</span>
              <button className="btn btn-danger px-2" title="Remove stage" onClick={() => set({ payments: agreement.payments.filter(x => x.id !== p.id) })}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <button className="btn" onClick={() => set({ payments: [...agreement.payments, { id: newId(), label: "", percent: "" }] })}>
            <Plus size={14} /> Add stage
          </button>
          <span className="text-right text-sm font-semibold">
            {fixed > 0 && <span className="mr-3 text-slate-600">Fixed ৳{money(fixed)}</span>}
            {anyPercent && <span className={Math.abs(sum - 100) > 1e-9 ? "text-red-600" : "text-emerald-700"}>{money(sum)}%{fixed > 0 ? " of balance" : ""}</span>}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Choose ৳ for a fixed amount, such as a ৳2,00,000 advance. The % stages then share the balance (total minus fixed amounts) and should add up to 100%.
        </p>
      </section>

      <section className="card space-y-4">
        <h2 className="flex items-center gap-2 font-semibold"><Users size={17} /> Authorised signatories</h2>
        <p className="text-xs text-slate-500">Optional. Leave blank to write by hand. The main signature uses the signatory name from Settings ({settings.signatoryName}).</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="field-label">From the company</span>
            {agreement.companySignatories.map((n, i) => (
              <input key={i} className="input" placeholder={`${String.fromCharCode(97 + i)}. Full name`} value={n} onChange={e => setName("companySignatories", i, e.target.value)} />
            ))}
          </div>
          <div className="space-y-2">
            <span className="field-label">From the client</span>
            {agreement.clientSignatories.map((n, i) => (
              <input key={i} className="input" placeholder={`${String.fromCharCode(97 + i)}. Full name`} value={n} onChange={e => setName("clientSignatories", i, e.target.value)} />
            ))}
          </div>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="flex items-center gap-2 font-semibold"><Landmark size={17} /> Client bank account</h2>
        <p className="text-xs text-slate-500">Optional. Blank fields print as lines to fill by hand. Company accounts are printed automatically.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="field-label">Bank name</span>
            <input className="input" value={agreement.clientBank.bank} onChange={e => setBank("bank", e.target.value)} /></label>
          <label className="block"><span className="field-label">Account name</span>
            <input className="input" value={agreement.clientBank.accountName} onChange={e => setBank("accountName", e.target.value)} /></label>
          <label className="block"><span className="field-label">Account number</span>
            <input className="input" value={agreement.clientBank.accountNumber} onChange={e => setBank("accountNumber", e.target.value)} /></label>
          <label className="block"><span className="field-label">Branch</span>
            <input className="input" value={agreement.clientBank.branch} onChange={e => setBank("branch", e.target.value)} /></label>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Agreement text</h2>
        <p className="text-xs text-slate-500">
          Words in double braces are filled in automatically:{" "}
          {AGREEMENT_TOKENS.map(t => <code key={t} className="mr-1 rounded bg-slate-100 px-1 text-[11px]">{`{{${t}}}`}</code>)}
          A paragraph holding only <code className="rounded bg-slate-100 px-1 text-[11px]">{"{{summaryTable}}"}</code> or{" "}
          <code className="rounded bg-slate-100 px-1 text-[11px]">{"{{paymentTable}}"}</code> shows that table.
        </p>
        <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
          {AGREEMENT_PARAS.map(({ key }) => {
            const isOpen = open === key;
            const changed = (agreement.paras[key] ?? "") !== defaults[key];
            return (
              <div key={key}>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium hover:bg-slate-50" onClick={() => setOpen(isOpen ? null : key)}>
                  {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  {paraHeading(key) || "Opening lines"}
                  {changed && <span className="ml-auto rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700">edited</span>}
                </button>
                {isOpen && (
                  <div className="space-y-2 px-3 pb-3">
                    <RichTextEditor label={paraHeading(key) || "Opening lines"} value={agreement.paras[key] ?? ""} onChange={html => actions.setAgreementPara(key, html)} />
                    {changed && (
                      <button className="btn text-xs" onClick={() => actions.setAgreementPara(key, defaults[key])}>
                        <RotateCcw size={13} /> Reset to default text
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {problems.length > 0 && (
          <ul className="space-y-1 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
            {problems.map(p => <li key={p} className="flex gap-1.5"><AlertTriangle size={13} className="mt-0.5 shrink-0" /> {p}</li>)}
          </ul>
        )}
      </section>
    </>
  );
}
