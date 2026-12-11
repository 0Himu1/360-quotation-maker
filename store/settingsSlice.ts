import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Settings } from "@/lib/types";

export const initialSettings: Settings = {
  defaultTermsHtml: "",
  defaultTitle: "Quotation for residential interior work",
  defaultIntro: "We are pleased to submit our estimate for your project. The following pages give the materials, quantities and rates for each item.",
  signatoryName: "MD. Tabia Islam",
  signatoryTitle: "CEO, 360 Engineering & Consultancy",
};

const slice = createSlice({
  name: "settings",
  initialState: initialSettings,
  reducers: {
    updateSettings(state, { payload }: PayloadAction<Partial<Settings>>) {
      Object.assign(state, payload);
    },
  },
});

export const settingsActions = slice.actions;
export default slice.reducer;
