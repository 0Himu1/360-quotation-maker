"use client";

import { Calendar, Hash, Mail, MapPin, Phone, User } from "lucide-react";
import type { Quote } from "@/lib/types";
import type { QuoteActions } from "./useQuote";

function Field({ label, icon: Icon, children }: { label: string; icon?: React.ComponentType<{ size?: number; className?: string }>; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <span className="relative block">
        {Icon && <Icon size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />}
        {children}
      </span>
    </label>
  );
}

export default function ClientInfoCard({ quote, actions }: { quote: Quote; actions: QuoteActions }) {
  const text = (key: "clientName" | "phone" | "email" | "clientAddress" | "projectLocation" | "number" | "date") =>
    (e: React.ChangeEvent<HTMLInputElement>) => actions.update({ [key]: e.target.value });

  return (
    <section className="card space-y-4">
      <h2 className="flex items-center gap-2 font-semibold"><User size={17} /> Client information</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Client name" icon={User}><input className="input pl-9" value={quote.clientName} onChange={text("clientName")} /></Field>
        <Field label="Phone number" icon={Phone}><input className="input pl-9" inputMode="tel" value={quote.phone} onChange={text("phone")} /></Field>
        <Field label="Email" icon={Mail}><input className="input pl-9" type="email" placeholder="Optional" value={quote.email} onChange={text("email")} /></Field>
        <Field label="Client address" icon={MapPin}><input className="input pl-9" value={quote.clientAddress} onChange={text("clientAddress")} /></Field>
        <div className="sm:col-span-2">
          <Field label="Project location" icon={MapPin}><input className="input pl-9" value={quote.projectLocation} onChange={text("projectLocation")} /></Field>
        </div>
      </div>
      <hr className="border-slate-100" />
      <h3 className="text-sm font-semibold text-slate-700">Quotation details</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quotation number" icon={Hash}><input className="input pl-9" value={quote.number} onChange={text("number")} /></Field>
        <Field label="Date" icon={Calendar}><input className="input pl-9" type="date" value={quote.date} onChange={text("date")} /></Field>
      </div>
    </section>
  );
}
