"use client";

import { useMemo } from "react";
import { newId } from "@/lib/newQuote";
import type { Agreement, Item, ParaKey, Quote } from "@/lib/types";
import { useAppDispatch } from "@/store";
import { quotationActions as A } from "@/store/quotationsSlice";

const now = () => new Date().toISOString();

/** Bound actions for one quotation. */
export function useQuoteActions(quoteId: string) {
  const dispatch = useAppDispatch();
  return useMemo(() => ({
    update: (patch: Partial<Omit<Quote, "id" | "items">>) => dispatch(A.updateQuote({ id: quoteId, patch, now: now() })),
    addItem: (series?: string, area?: string) => {
      const itemId = newId();
      dispatch(A.addItem({ quoteId, itemId, series, area, now: now() }));
      return itemId;
    },
    duplicateItem: (itemId: string) => dispatch(A.duplicateItem({ quoteId, itemId, newId: newId(), now: now() })),
    removeItem: (itemId: string) => dispatch(A.removeItem({ quoteId, itemId, now: now() })),
    moveItem: (from: number, to: number) => dispatch(A.moveItem({ quoteId, from, to, now: now() })),
    select: (itemId: string, part: "product" | "series" | "subSeries", value: string) =>
      dispatch(A.selectVariantPart({ quoteId, itemId, part, value, now: now() })),
    updateItem: (itemId: string, patch: Partial<Pick<Item, "applicationName" | "applicationArea" | "quantity" | "unit" | "rate" | "descriptionHtml">>) =>
      dispatch(A.updateItem({ quoteId, itemId, patch, now: now() })),
    resetDescription: (itemId: string) => dispatch(A.resetItemDescription({ quoteId, itemId, now: now() })),
    applySeriesToAll: (series: string) => dispatch(A.applySeriesToAll({ quoteId, series, now: now() })),
    initAgreement: (agreement: Agreement) => dispatch(A.initAgreement({ quoteId, agreement, now: now() })),
    updateAgreement: (patch: Partial<Omit<Agreement, "paras">>) => dispatch(A.updateAgreement({ quoteId, patch, now: now() })),
    setAgreementPara: (key: ParaKey, html: string) => dispatch(A.setAgreementPara({ quoteId, key, html, now: now() })),
  }), [dispatch, quoteId]);
}

export type QuoteActions = ReturnType<typeof useQuoteActions>;
