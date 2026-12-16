"use client";

import { type PaymentRow } from "@/lib/agreement";
import { COMPANY } from "@/lib/company";
import { amountInWords, money } from "@/lib/format";
import { sanitizeHtml } from "@/lib/richtext";
import type { BankDetails } from "@/lib/types";

/** One printable piece of an agreement paragraph. Pages break only between pieces. */
export type Piece =
  | { kind: "p"; html: string }
  | { kind: "li"; html: string; marker: string; label?: string }
  | { kind: "table"; token: "summaryTable" | "paymentTable" };

const TABLE_RE = /^\{\{\s*(summaryTable|paymentTable)\s*\}\}$/;

/** Split filled, editor HTML into pieces: one per paragraph and one per list item. Browser only. */
export function splitPieces(html: string): Piece[] {
  const clean = sanitizeHtml(html);
  if (!clean) return [];
  const root = document.createElement("div");
  root.innerHTML = clean;
  const pieces: Piece[] = [];
  for (const node of [...root.childNodes]) {
    if (node instanceof Element && (node.tagName === "UL" || node.tagName === "OL")) {
      const ordered = node.tagName === "OL";
      let n = 0;
      for (const li of [...node.children]) {
        if (li.tagName !== "LI") continue;
        n += 1;
        pieces.push(listPiece(li, ordered ? `${n}.` : "•"));
      }
      continue;
    }
    const text = (node.textContent ?? "").trim();
    const table = text.match(TABLE_RE);
    if (table) {
      pieces.push({ kind: "table", token: table[1] as "summaryTable" | "paymentTable" });
      continue;
    }
    const inner = node instanceof Element ? node.innerHTML : (node.textContent ?? "");
    if (!inner.replace(/<br\s*\/?>/g, "").replace(/&nbsp;/g, " ").trim()) continue;
    pieces.push({ kind: "p", html: inner });
  }
  return pieces;
}

/** A bullet that starts with bold text becomes a label/value row (material specs). */
function listPiece(li: Element, marker: string): Piece {
  const holder = li.cloneNode(true) as Element;
  if (holder.children.length === 1 && holder.firstElementChild?.tagName === "P") {
    holder.innerHTML = holder.firstElementChild.innerHTML;
  }
  const lead = holder.firstChild;
  if (marker === "•" && lead instanceof Element && (lead.tagName === "STRONG" || lead.tagName === "B")) {
    const label = (lead.textContent ?? "").trim().replace(/[:\-–]\s*$/, "");
    lead.remove();
    const next = holder.firstChild;
    if (next?.nodeType === Node.TEXT_NODE) next.textContent = (next.textContent ?? "").replace(/^\s*[:\-–]?\s*/, "");
    return { kind: "li", html: holder.innerHTML.trim(), marker, label };
  }
  return { kind: "li", html: holder.innerHTML.trim(), marker };
}

export function AgreementTitle({ title }: { title: string }) {
  return <div className="a-title">{title}</div>;
}

export function ParaHeading({ text }: { text: string }) {
  return <div className="a-heading">{text}</div>;
}

export function PieceBlock({ piece, tables }: { piece: Piece; tables: Record<"summaryTable" | "paymentTable", React.ReactNode> }) {
  if (piece.kind === "table") return <div className="a-table">{tables[piece.token]}</div>;
  if (piece.kind === "p") return <p className="a-p" dangerouslySetInnerHTML={{ __html: piece.html }} />;
  if (piece.label !== undefined) {
    return (
      <div className="a-spec">
        <span>{piece.label}</span>
        <span dangerouslySetInnerHTML={{ __html: piece.html }} />
      </div>
    );
  }
  return (
    <div className="a-li">
      <span className="a-marker">{piece.marker}</span>
      <div dangerouslySetInnerHTML={{ __html: piece.html }} />
    </div>
  );
}

export function PaymentTable({ rows, total }: { rows: PaymentRow[]; total: number }) {
  const anyFixed = rows.some(r => r.fixed);
  return (
    <div>
      <table className="q-table a-pay">
        <thead>
          <tr>
            <th style={{ width: "12mm" }}>SL</th>
            <th>Payment stage</th>
            <th className="ctr" style={{ width: anyFixed ? "30mm" : "18mm" }}>Share</th>
            <th className="num" style={{ width: "36mm" }}>Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td><b>{i + 1}</b></td>
              <td>{r.label}</td>
              <td className="ctr">{r.fixed ? "Fixed amount" : `${money(r.percent)}%${anyFixed ? " of balance" : ""}`}</td>
              <td className="num">{money(r.amount)}</td>
            </tr>
          ))}
          <tr className="q-final-row"><td colSpan={3}>TOTAL CONTRACT VALUE</td><td className="num">{money(total)}</td></tr>
        </tbody>
      </table>
      <div className="q-words">In words: {amountInWords(total)}</div>
    </div>
  );
}

export function PartiesSignBlock({ signatory, clientName, clientAddress }: { signatory: string; clientName: string; clientAddress: string }) {
  return (
    <div className="a-parties">
      <div>
        <b>{signatory || " "}</b>
        <span>{COMPANY.name}</span>
        <span>{COMPANY.address}</span>
        <div className="a-sign-space" />
        <div className="a-signline">Signature</div>
      </div>
      <div>
        <b>{clientName || " "}</b>
        <span>{clientAddress || " "}</span>
        <div className="a-sign-space" />
        <div className="a-signline">Signature</div>
      </div>
    </div>
  );
}

export function SignatoriesBlock({ title, names }: { title: string; names: string[] }) {
  return (
    <div>
      <div className="q-band">{title}</div>
      <table className="q-table a-signtable">
        <thead><tr><th style={{ width: "10mm" }} /><th>Full name</th><th style={{ width: "60mm" }}>Signature</th></tr></thead>
        <tbody>
          {names.map((n, i) => (
            <tr key={i}><td><b>{String.fromCharCode(97 + i)}.</b></td><td>{n}</td><td /></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BankCard({ title, bank, routing }: { title: string; bank: BankDetails; routing?: string }) {
  const rows: [string, string][] = [
    ["Name of the bank", bank.bank],
    ["Account name", bank.accountName],
    ["Account number", bank.accountNumber],
    ...(routing ? [["Routing number", routing] as [string, string]] : []),
    ["Branch", bank.branch],
  ];
  return (
    <div className="a-bank">
      <div className="a-bank-title">{title}</div>
      <table>
        <tbody>
          {rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v || <span className="a-blank" />}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function BankBlock({ clientBank }: { clientBank: BankDetails }) {
  return (
    <div>
      <div className="q-band">BANK ACCOUNT DETAILS</div>
      <div className="a-banks">
        {COMPANY.bankAccounts.map(b => (
          <BankCard key={b.accountNumber} title="Company account" bank={b} routing={b.routing} />
        ))}
        <BankCard title="Client account" bank={clientBank} />
      </div>
    </div>
  );
}
