import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import {
  FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE,
  persistReducer, persistStore, type PersistedState,
} from "redux-persist";
import quotations from "./quotationsSlice";
import settings, { initialSettings } from "./settingsSlice";

/** localStorage adapter that is safe during server rendering. */
const storage = {
  getItem: async (key: string) => (typeof window === "undefined" ? null : window.localStorage.getItem(key)),
  setItem: async (key: string, value: string) => {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(key);
  },
};

const rootReducer = combineReducers({ quotations, settings });
export type RootState = ReturnType<typeof rootReducer>;

const persistConfig = {
  key: "360-quotation-app",
  version: 3,
  storage,
  migrate: async (state: PersistedState) => {
    // Version 1 was the old draft app with a different data shape: start fresh.
    if (state && state._persist && state._persist.version < 2) return undefined as unknown as PersistedState;
    // Version 3 added agreement settings. The saved settings object replaces the default one on load,
    // so fill in any settings key that is missing.
    const saved = state as (PersistedState & { settings?: Partial<RootState["settings"]> }) | undefined;
    if (saved?.settings) {
      return {
        ...saved,
        settings: {
          ...initialSettings,
          ...saved.settings,
          agreementParas: { ...initialSettings.agreementParas, ...(saved.settings.agreementParas ?? {}) },
        },
      } as PersistedState;
    }
    return state;
  },
};

export function makeStore() {
  const store = configureStore({
    reducer: persistReducer(persistConfig, rootReducer),
    middleware: getDefault => getDefault({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
  });
  const persistor = persistStore(store);
  return { store, persistor };
}

export type AppStore = ReturnType<typeof makeStore>["store"];
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
