"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import AppNav from "@/components/AppNav";
import RichTextEditor from "@/components/editor/RichTextEditor";
import { useAppDispatch, useAppSelector } from "@/store";
import { settingsActions } from "@/store/settingsSlice";
import { AGREEMENT_PARAS, DEFAULT_AGREEMENT_PARAS, agreementParasFrom, paraHeading } from "@/lib/agreement";
import type { ParaKey, Settings } from "@/lib/types";

export default function SettingsPage() {
  const settings = useAppSelector(s => s.settings);
  const dispatch = useAppDispatch();
  const update = (patch: Partial<Settings>) => dispatch(settingsActions.updateSettings(patch));
  const setPara = (key: ParaKey, html: string) => dispatch(settingsActions.setAgreementPara({ key, html }));
  const paras = agreementParasFrom(settings);
  const [open, setOpen] = useState<ParaKey | null>(null);

  return (
    <>
      <AppNav />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-slate-500">Defaults for new quotations. Existing quotations keep their own text. Saved automatically.</p>
        </div>

        <section className="card space-y-4">
          <h2 className="font-semibold">Letter</h2>
          <label className="block"><span className="field-label">Default title</span>
            <input className="input" value={settings.defaultTitle} onChange={e => update({ defaultTitle: e.target.value })} /></label>
          <label className="block"><span className="field-label">Default intro paragraph</span>
            <textarea className="input min-h-20" value={settings.defaultIntro} onChange={e => update({ defaultIntro: e.target.value })} /></label>
        </section>

        <section className="card space-y-3">
          <div>
            <h2 className="font-semibold">Default terms & conditions</h2>
            <p className="text-xs text-slate-500">Use company-approved wording only. Bullet with a bold label shows as a two-column row (e.g. <b>Payment</b> 50% on order…).</p>
          </div>
          <RichTextEditor specRows label="Default terms" value={settings.defaultTermsHtml} onChange={html => update({ defaultTermsHtml: html })} />
        </section>

        <section className="card grid gap-4 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Signature</h2>
          <label className="block"><span className="field-label">Signatory name</span>
            <input className="input" value={settings.signatoryName} onChange={e => update({ signatoryName: e.target.value })} /></label>
          <label className="block"><span className="field-label">Signatory title</span>
            <input className="input" value={settings.signatoryTitle} onChange={e => update({ signatoryTitle: e.target.value })} /></label>
        </section>

        <section className="card space-y-3">
          <div>
            <h2 className="font-semibold">Default agreement text</h2>
            <p className="text-xs text-slate-500">
              Copied into an agreement the first time it is opened. Agreements already made keep their own text.
              Words like <code className="rounded bg-slate-100 px-1">{"{{client}}"}</code> and <code className="rounded bg-slate-100 px-1">{"{{total}}"}</code> are filled in from the quotation.
            </p>
          </div>
          <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
            {AGREEMENT_PARAS.map(({ key }) => {
              const isOpen = open === key;
              const changed = paras[key] !== DEFAULT_AGREEMENT_PARAS[key];
              const label = paraHeading(key) || "Opening lines";
              return (
                <div key={key}>
                  <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium hover:bg-slate-50" onClick={() => setOpen(isOpen ? null : key)}>
                    {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    {label}
                    {changed && <span className="ml-auto rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700">edited</span>}
                  </button>
                  {isOpen && (
                    <div className="space-y-2 px-3 pb-3">
                      <RichTextEditor label={label} value={paras[key]} onChange={html => setPara(key, html)} />
                      {changed && (
                        <button className="btn text-xs" onClick={() => setPara(key, DEFAULT_AGREEMENT_PARAS[key])}>
                          <RotateCcw size={13} /> Reset to original text
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
