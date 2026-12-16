"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { lineTotal, totals, type NumberedItem } from "@/lib/calc";
import { money } from "@/lib/format";
import type { Quote, Settings } from "@/lib/types";
import { IntroBlock, ItemBlock, PageFrame, SignBlock, SummaryTableBlock, TermsBlock } from "./blocks";

const MAX_ITEMS_PER_PAGE = 3;

type SummaryKey = "intro" | "summary" | "terms";
type Page =
  | { kind: "summary"; blocks: SummaryKey[]; sign: boolean }
  | { kind: "items"; items: NumberedItem[] };

interface Heights {
  body: number;
  intro: number;
  summary: number;
  terms: number;
  sign: number;
  title: number;
  pageTotal: number;
  items: Record<string, number>;
}

/** Pack measured blocks into A4 pages. */
function paginate(h: Heights, entries: NumberedItem[], hasTerms: boolean): Page[] {
  const pages: Page[] = [];
  const avail = h.body - 2;

  // Summary pages: intro, summary table, terms; signature at the bottom of the last one.
  const order: SummaryKey[] = ["intro", "summary", ...(hasTerms ? ["terms" as const] : [])];
  let current: SummaryKey[] = [];
  let used = 0;
  for (const key of order) {
    const height = h[key];
    if (current.length && used + height > avail) {
      pages.push({ kind: "summary", blocks: current, sign: false });
      current = [];
      used = 0;
    }
    current.push(key);
    used += height;
  }
  if (used + h.sign > avail) {
    pages.push({ kind: "summary", blocks: current, sign: false });
    current = [];
  }
  pages.push({ kind: "summary", blocks: current, sign: true });

  // Item pages: up to 3 items, fewer when they do not fit.
  const itemAvail = avail - h.title - h.pageTotal;
  let page: NumberedItem[] = [];
  used = 0;
  for (const entry of entries) {
    const height = h.items[entry.item.id] ?? 0;
    if (page.length && (page.length >= MAX_ITEMS_PER_PAGE || used + height > itemAvail)) {
      pages.push({ kind: "items", items: page });
      page = [];
      used = 0;
    }
    page.push(entry);
    used += height;
  }
  if (page.length) pages.push({ kind: "items", items: page });
  return pages;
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

export default function QuotationDocument({ quote, settings, onPageCount }: {
  quote: Quote; settings: Settings; onPageCount?: (n: number) => void;
}) {
  const t = useMemo(() => totals(quote), [quote]);
  const entries = useMemo(() => t.areas.flatMap(a => a.items), [t]);
  const hasTerms = Boolean(quote.termsHtml.trim());
  const measureRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Heights | null>(null);
  const [fontsTick, setFontsTick] = useState(0);

  useLayoutEffect(() => {
    document.fonts?.ready.then(() => setFontsTick(n => n + 1));
  }, []);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const q = (sel: string) => root.querySelector(sel);
    const scale = zoomScale(root);
    const items: Record<string, number> = {};
    root.querySelectorAll<HTMLElement>("[data-item]").forEach(el => { items[el.dataset.item!] = outerHeight(el, scale); });
    const next: Heights = {
      body: (q(".q-body") as HTMLElement | null)?.clientHeight ?? 0,
      intro: outerHeight(q("[data-m=intro]"), scale),
      summary: outerHeight(q("[data-m=summary]"), scale),
      terms: outerHeight(q("[data-m=terms]"), scale),
      sign: outerHeight(q("[data-m=sign]"), scale) + 8,
      title: outerHeight(q("[data-m=title]"), scale),
      pageTotal: outerHeight(q("[data-m=pagetotal]"), scale),
      items,
    };
    setHeights(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [quote, settings, fontsTick]);

  const pages = useMemo(() => (heights ? paginate(heights, entries, hasTerms) : []), [heights, entries, hasTerms]);
  const count = pages.length;
  useLayoutEffect(() => { onPageCount?.(count); }, [count, onPageCount]);

  const summaryBlock = (key: SummaryKey) => {
    if (key === "intro") return <IntroBlock key={key} quote={quote} />;
    if (key === "summary") return <SummaryTableBlock key={key} {...t} />;
    return <TermsBlock key={key} html={quote.termsHtml} />;
  };

  return (
    <>
      {/* Hidden copy used only to measure block heights at true A4 size. */}
      <div ref={measureRef} className="q-measure" aria-hidden>
        <PageFrame page={1} pageCount={1}>
          <div style={{ width: "100%" }}>
            <div data-m="intro"><IntroBlock quote={quote} /></div>
            <div data-m="summary"><SummaryTableBlock {...t} /></div>
            <div data-m="terms"><TermsBlock html={quote.termsHtml} /></div>
            <div data-m="sign"><SignBlock settings={settings} /></div>
            <div data-m="title" className="q-section-title">Material specifications</div>
            <div data-m="pagetotal" className="q-page-total">Page total: BDT 0</div>
            {entries.map(e => <div key={e.item.id} data-item={e.item.id}><ItemBlock entry={e} showWarranty={quote.showWarranty} /></div>)}
          </div>
        </PageFrame>
      </div>

      <div className="q-pages flex flex-col items-center gap-6 py-6">
        {pages.map((p, i) => (
          <PageFrame key={i} page={i + 1} pageCount={count}>
            {p.kind === "summary" ? (
              <>
                {p.blocks.map(summaryBlock)}
                {p.sign && <SignBlock settings={settings} />}
              </>
            ) : (
              <>
                <div className="q-section-title">Material specifications</div>
                {p.items.map(e => <ItemBlock key={e.item.id} entry={e} showWarranty={quote.showWarranty} />)}
                <div className="q-page-total">Page total: BDT {money(p.items.reduce((s, e) => s + lineTotal(e.item), 0))}</div>
              </>
            )}
          </PageFrame>
        ))}
      </div>
    </>
  );
}
