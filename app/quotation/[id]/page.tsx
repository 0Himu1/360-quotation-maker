"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, FileSignature, FileText, Minus, Plus, Printer } from "lucide-react";
import AgreementCard from "@/components/editor/AgreementCard";
import ClientInfoCard from "@/components/editor/ClientInfoCard";
import ItemsSection from "@/components/editor/ItemsSection";
import SummaryCard from "@/components/editor/SummaryCard";
import { useQuoteActions } from "@/components/editor/useQuote";
import AgreementDocument from "@/components/preview/AgreementDocument";
import QuotationDocument from "@/components/preview/QuotationDocument";
import { newAgreement } from "@/lib/agreement";
import { useAppSelector } from "@/store";

const MM = 96 / 25.4;
const PAGE_WIDTH_PX = 210 * MM;

export default function QuotationEditorPage() {
  const { id } = useParams<{ id: string }>();
  const quote = useAppSelector(s => s.quotations.quotes.find(q => q.id === id));
  const settings = useAppSelector(s => s.settings);
  const actions = useQuoteActions(id);
  const paneRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.7);
  const [zoomStep, setZoomStep] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [view, setView] = useState<"quotation" | "agreement">("quotation");
  const agreement = quote?.agreement;
  const showAgreement = view === "agreement" && Boolean(agreement);

  // The agreement is created from the quotation the first time it is opened.
  useEffect(() => {
    if (view === "agreement" && quote && !quote.agreement) actions.initAgreement(newAgreement(quote, settings));
  }, [view, quote, settings, actions]);

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const ro = new ResizeObserver(([entry]) => setFit(Math.min(1, (entry.contentRect.width - 48) / PAGE_WIDTH_PX)));
    ro.observe(pane);
    return () => ro.disconnect();
  }, [quote?.id]);

  useEffect(() => {
    if (quote) document.title = `${view === "agreement" ? "Agreement " : ""}${quote.number} ${quote.clientName}`.trim();
  }, [quote, view]);

  if (!quote) {
    return (
      <main className="grid min-h-screen place-items-center">
        <div className="card text-center">
          <p className="mb-3 font-semibold">Quotation not found in this browser.</p>
          <Link href="/" className="btn btn-primary">Back to quotations</Link>
        </div>
      </main>
    );
  }

  const zoom = Math.max(0.3, Math.min(1.5, fit + zoomStep * 0.1));

  return (
    <div className="editor-shell flex h-screen flex-col lg:flex-row">
      {/* Left: form */}
      <div className="no-print flex min-h-0 flex-col border-r border-slate-200 lg:w-[46%] lg:min-w-[520px]">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
          <Link href="/" className="flex items-center gap-1 text-sm text-slate-600 hover:text-brand-dark"><ArrowLeft size={15} /> Quotations</Link>
          <span className="text-sm font-semibold">{quote.number}</span>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          {showAgreement && agreement ? (
            <AgreementCard quote={quote} agreement={agreement} settings={settings} actions={actions} />
          ) : (
            <>
              <ClientInfoCard quote={quote} actions={actions} />
              <ItemsSection quote={quote} actions={actions} />
              <SummaryCard quote={quote} actions={actions} />
            </>
          )}
        </div>
      </div>

      {/* Right: preview */}
      <div className="print-root flex min-h-0 flex-1 flex-col">
        <div className="no-print flex h-12 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-4">
          <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 size={13} /> Saved
          </span>
          <div className="ml-1 flex rounded-md border border-slate-200 p-0.5" role="tablist" aria-label="Document">
            {([["quotation", "Quotation", FileText], ["agreement", "Agreement", FileSignature]] as const).map(([key, label, Icon]) => (
              <button key={key} role="tab" aria-selected={view === key} onClick={() => setView(key)}
                className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === key ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">{pageCount} page{pageCount === 1 ? "" : "s"} · A4</span>
          <div className="ml-auto flex items-center gap-1">
            <button className="btn px-2 py-1" title="Zoom out" onClick={() => setZoomStep(s => s - 1)}><Minus size={14} /></button>
            <button className="btn px-2 py-1 text-xs" title="Fit to width" onClick={() => setZoomStep(0)}>{Math.round(zoom * 100)}%</button>
            <button className="btn px-2 py-1" title="Zoom in" onClick={() => setZoomStep(s => s + 1)}><Plus size={14} /></button>
            <button className="btn btn-primary ml-2" onClick={() => window.print()}><Printer size={15} /> Print {view === "agreement" ? "agreement" : "quotation"}</button>
          </div>
        </div>
        <div ref={paneRef} className="doc-scroll print-root min-h-0 flex-1 overflow-auto">
          <div className="q-zoom" style={{ zoom }}>
            {showAgreement && agreement
              ? <AgreementDocument quote={quote} agreement={agreement} settings={settings} onPageCount={setPageCount} />
              : <QuotationDocument quote={quote} settings={settings} onPageCount={setPageCount} />}
          </div>
        </div>
      </div>
    </div>
  );
}
