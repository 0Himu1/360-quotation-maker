"use client";

import AppNav from "@/components/AppNav";
import RichTextEditor from "@/components/editor/RichTextEditor";
import { useAppDispatch, useAppSelector } from "@/store";
import { settingsActions } from "@/store/settingsSlice";
import type { Settings } from "@/lib/types";

export default function SettingsPage() {
  const settings = useAppSelector(s => s.settings);
  const dispatch = useAppDispatch();
  const update = (patch: Partial<Settings>) => dispatch(settingsActions.updateSettings(patch));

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
      </main>
    </>
  );
}
