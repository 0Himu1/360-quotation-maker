import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_AGREEMENT_PARAS } from "@/lib/agreement";
import type { ParaKey, Settings } from "@/lib/types";

export const initialSettings: Settings = {
  defaultTermsHtml: "",
  defaultTitle: "Quotation for residential interior work",
  defaultIntro: "We are pleased to submit our estimate for your project. The following pages give the materials, quantities and rates for each item.",
  signatoryName: "MD. Tabia Islam",
  signatoryTitle: "CEO, 360 Engineering & Consultancy",
  agreementParas: { ...DEFAULT_AGREEMENT_PARAS },
};

const slice = createSlice({
  name: "settings",
  initialState: initialSettings,
  reducers: {
    updateSettings(state, { payload }: PayloadAction<Partial<Settings>>) {
      Object.assign(state, payload);
    },
    setAgreementPara(state, { payload }: PayloadAction<{ key: ParaKey; html: string }>) {
      state.agreementParas = { ...DEFAULT_AGREEMENT_PARAS, ...state.agreementParas, [payload.key]: payload.html };
    },
  },
});

export const settingsActions = slice.actions;
export default slice.reducer;
