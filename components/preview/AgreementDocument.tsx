"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AGREEMENT_PARAS, fillTokens, paraHeading, paymentRows, tokenValues } from "@/lib/agreement";
import { totals } from "@/lib/calc";
import type { Agreement, Quote, Settings } from "@/lib/types";
import {
  AgreementTitle, BankBlock, ParaHeading, PartiesSignBlock, PaymentTable, PieceBlock, SignatoriesBlock, splitPieces, type Piece,
} from "./agreementBlocks";
import { PageFrame, SummaryTableBlock } from "./blocks";

/** One unit the paginator places. A heading stays on the page of the block after it. */
interface Block {
  id: string;
  keepWithNext: boolean;
  node: React.ReactNode;
}

/** Height in CSS px at 100% zoom. The preview pane applies CSS zoom, which scales getBoundingClientRect. */
const outerHeight = (el: Element | null | undefined, scale = 1) => {
  if (!el) return 0;
  const style = getComputedStyle(el);
  return el.getBoundingClientRect().height / scale + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
};

/** Current zoom of the measuring page: rendered height / layout height. */
const zoomScale = (root: HTMLElement) => {
  const page = root.querySelector<HTMLElement>(".q-page");
  if (!page || !page.offsetHeight) return 1;
  return page.getBoundingClientRect().height / page.offsetHeight || 1;
};

/** Greedy packing of measured blocks into A4 pages. */
function paginate(blocks: Block[], heights: Record<string, number>, avail: number): Block[][] {
  const pages: Block[][] = [];
  let page: Block[] = [];
  let used = 0;
  blocks.forEach((b, i) => {
    let need = heights[b.id] ?? 0;
    if (b.keepWithNext && blocks[i + 1]) need += heights[blocks[i + 1].id] ?? 0;
    if (page.length && used + need > avail) {
      pages.push(page);
      page = [];
      used = 0;
    }
    page.push(b);
    used += heights[b.id] ?? 0;
  });
  if (page.length) pages.push(page);
  return pages;
}

export default function AgreementDocument({ quote, agreement, settings, onPageCount }: {
  quote: Quote; agreement: Agreement; settings: Settings; onPageCount?: (n: number) => void;
}) {
  const t = useMemo(() => totals(quote), [quote]);

  const blocks = useMemo<Block[]>(() => {
    const values = tokenValues(quote, agreement, settings);
    const tables = {
      summaryTable: <SummaryTableBlock {...t} />,
      paymentTable: <PaymentTable rows={paymentRows(agreement, t.total)} total={t.total} />,
    };
    const list: Block[] = [{ id: "title", keepWithNext: true, node: <AgreementTitle title={agreement.title} /> }];
    for (const { key } of AGREEMENT_PARAS) {
      const pieces: Piece[] = splitPieces(fillTokens(agreement.paras[key] ?? "", values));
      const heading = paraHeading(key);
      if (heading) list.push({ id: `${key}-h`, keepWithNext: true, node: <ParaHeading text={heading} /> });
      pieces.forEach((piece, i) => list.push({ id: `${key}-${i}`, keepWithNext: false, node: <PieceBlock piece={piece} tables={tables} /> }));
    }
    list.push({
      id: "parties", keepWithNext: false,
      node: <PartiesSignBlock signatory={settings.signatoryName} clientName={quote.clientName} clientAddress={quote.clientAddress} />,
    });
    list.push({ id: "sig-company", keepWithNext: false, node: <SignatoriesBlock title="AUTHORISED SIGNATORIES FROM THE COMPANY" names={agreement.companySignatories} /> });
    list.push({ id: "sig-client", keepWithNext: false, node: <SignatoriesBlock title="AUTHORISED SIGNATORIES FROM THE CLIENT" names={agreement.clientSignatories} /> });
    list.push({ id: "bank", keepWithNext: false, node: <BankBlock clientBank={agreement.clientBank} /> });
    return list;
  }, [quote, agreement, settings, t]);

  const measureRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<{ avail: number; heights: Record<string, number> } | null>(null);
  const [fontsTick, setFontsTick] = useState(0);

  useLayoutEffect(() => {
    document.fonts?.ready.then(() => setFontsTick(n => n + 1));
  }, []);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const scale = zoomScale(root);
    const heights: Record<string, number> = {};
    root.querySelectorAll<HTMLElement>("[data-block]").forEach(el => { heights[el.dataset.block!] = outerHeight(el, scale); });
    const avail = ((root.querySelector(".q-body") as HTMLElement | null)?.clientHeight ?? 0) - 2;
    const next = { avail, heights };
    setMeasured(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [blocks, fontsTick]);

  const pages = useMemo(() => (measured ? paginate(blocks, measured.heights, measured.avail) : []), [blocks, measured]);
  const count = pages.length;
  useLayoutEffect(() => { onPageCount?.(count); }, [count, onPageCount]);

  return (
    <>
      {/* Hidden copy used only to measure block heights at true A4 size. */}
      <div ref={measureRef} className="q-measure" aria-hidden>
        <PageFrame page={1} pageCount={1}>
          <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
            {blocks.map(b => <div key={b.id} data-block={b.id} className="a-block">{b.node}</div>)}
          </div>
        </PageFrame>
      </div>

      <div className="q-pages flex flex-col items-center gap-6 py-6">
        {pages.map((p, i) => (
          <PageFrame key={i} page={i + 1} pageCount={count}>
            {p.map(b => <div key={b.id} className="a-block">{b.node}</div>)}
          </PageFrame>
        ))}
      </div>
    </>
  );
}
