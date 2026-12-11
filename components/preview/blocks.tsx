"use client";

import { lineTotal, type AreaGroup, type NumberedItem } from "@/lib/calc";
import { COMPANY } from "@/lib/company";
import { amountInWords, longDate, money, pad2, toNumber } from "@/lib/format";
import { parseRich } from "@/lib/richtext";
import type { Quote, Settings } from "@/lib/types";

export function PageFrame({ page, pageCount, children }: { page: number; pageCount: number; children: React.ReactNode }) {
  return (
    <div className="q-page">
      <header className="q-header">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={COMPANY.logo} alt="360 Engineering & Consultancy logo" />
        <div>
          <h1><span>360</span> Engineering &amp; Consultancy</h1>
          <p>{COMPANY.tagline}</p>
        </div>
      </header>
      <div className="q-body">{children}</div>
      <footer className="q-footer">
        <div>{COMPANY.address}</div>
        <div className="q-contacts">
          {COMPANY.phones.join(", ")} &nbsp;•&nbsp; {COMPANY.email} &nbsp;•&nbsp; {COMPANY.website}
        </div>
        <span className="q-pageno">{page} / {pageCount}</span>
      </footer>
    </div>
  );
}

const salutation = (name: string) => (name.trim() ? `Dear ${name.trim()},` : "Dear Sir/Madam,");

export function IntroBlock({ quote }: { quote: Quote }) {
  return (
    <div>
      <div className="q-infobar">
        <span>{quote.clientName || "Client name"}{quote.phone ? `  /  ${quote.phone}` : ""}</span>
        <span>Quote {quote.number}</span>
        <span>{longDate(quote.date)}</span>
      </div>
      <div className="q-meta">
        {quote.clientAddress && <><b>Client address</b><b>{quote.clientAddress}</b></>}
        {quote.projectLocation && <><b>Project location</b><b>{quote.projectLocation}</b></>}
        {quote.email && <><b>Email</b><span>{quote.email}</span></>}
      </div>
      <div className="q-title">{quote.title}</div>
      <div className="q-letter">
        <p>{salutation(quote.clientName)}</p>
        {quote.intro && <p>{quote.intro}</p>}
      </div>
    </div>
  );
}

export function SummaryTableBlock({ areas, subtotal, transport, discount, total }: {
  areas: AreaGroup[]; subtotal: number; transport: number; discount: number; total: number;
}) {
  return (
    <div>
      <div className="q-band">SUMMARY</div>
      <table className="q-table">
        <thead>
          <tr>
            <th style={{ width: "12mm" }}>SL</th>
            <th>Application area</th>
            <th className="ctr" style={{ width: "26mm" }}>Items</th>
            <th className="num" style={{ width: "38mm" }}>Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          {areas.length ? areas.map(a => (
            <tr key={a.key}>
              <td><b>{a.letter}</b></td>
              <td>{a.label}</td>
              <td className="ctr">{a.range}</td>
              <td className="num">{money(a.total)}</td>
            </tr>
          )) : (
            <tr><td colSpan={4} style={{ color: "#64748b" }}>No items yet.</td></tr>
          )}
          <tr className="q-total-row"><td colSpan={3}>Subtotal</td><td className="num">{money(subtotal)}</td></tr>
          {transport > 0 && <tr className="q-total-row"><td colSpan={3}>Transportation cost</td><td className="num">{money(transport)}</td></tr>}
          {discount > 0 && <tr className="q-total-row"><td colSpan={3}>Discount</td><td className="num">- {money(discount)}</td></tr>}
          <tr className="q-final-row"><td colSpan={3}>FINAL PAYABLE IN BDT</td><td className="num">{money(total)}</td></tr>
        </tbody>
      </table>
      <div className="q-words">In words: {amountInWords(total)}</div>
    </div>
  );
}

export function TermsBlock({ html }: { html: string }) {
  const { leadHtml, rows } = parseRich(html);
  if (!leadHtml.length && !rows.length) return null;
  return (
    <div>
      <div className="q-band">TERMS &amp; CONDITIONS</div>
      {leadHtml.length > 0 && <div className="q-terms-free">{leadHtml.map((h, i) => <p key={i} dangerouslySetInnerHTML={{ __html: h }} />)}</div>}
      {rows.length > 0 && (
        <table className="q-table q-terms">
          <tbody>
            {rows.map((r, i) => r.label
              ? <tr key={i}><td>{r.label}</td><td dangerouslySetInnerHTML={{ __html: r.valueHtml }} /></tr>
              : <tr key={i}><td colSpan={2} style={{ fontWeight: 400 }} dangerouslySetInnerHTML={{ __html: r.valueHtml }} /></tr>)}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function SignBlock({ settings }: { settings: Settings }) {
  return (
    <div className="q-sign">
      <div>{settings.signatoryName}<span>{settings.signatoryTitle}</span></div>
      <div>Client approval and date<span>&nbsp;</span></div>
    </div>
  );
}

export function ItemBlock({ entry, showWarranty }: { entry: NumberedItem; showWarranty: boolean }) {
  const { item, number, area } = entry;
  const { leadHtml, rows } = parseRich(item.descriptionHtml);
  const unit = item.unit === "SQFT" ? "sft" : "nos";
  return (
    <div className="q-item">
      <div className="q-item-head"><span className="sl">{pad2(number)}</span>{area}&nbsp; / &nbsp;{item.applicationName || item.product}</div>
      <div className="q-series"><b>{item.series}</b><span>{item.subSeries}</span></div>
      {leadHtml.length > 0 && <div className="q-scope">{leadHtml.map((h, i) => <p key={i} dangerouslySetInnerHTML={{ __html: h }} />)}</div>}
      <table className="q-spec">
        <tbody>
          {rows.map((r, i) => r.label
            ? <tr key={i}><td>{r.label}</td><td dangerouslySetInnerHTML={{ __html: r.valueHtml }} /></tr>
            : <tr key={i}><td colSpan={2} style={{ fontWeight: 400 }} dangerouslySetInnerHTML={{ __html: r.valueHtml }} /></tr>)}
          {showWarranty && item.warrantyNote && (
            <tr><td>Guarantee &amp; Warranty</td><td>{item.warrantyNote}</td></tr>
          )}
        </tbody>
      </table>
      <table className="q-qty">
        <thead><tr><th>Quantity</th><th>Unit</th><th>Rate (BDT)</th><th>Amount (BDT)</th></tr></thead>
        <tbody><tr><td>{toNumber(item.quantity) || "—"}</td><td>{unit}</td><td>{money(item.rate)}</td><td>{money(lineTotal(item))}</td></tr></tbody>
      </table>
    </div>
  );
}
