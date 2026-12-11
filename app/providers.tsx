"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { makeStore } from "@/store";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [{ store, persistor }] = useState(makeStore);
  return (
    <Provider store={store}>
      <PersistGate
        persistor={persistor}
        loading={<div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading saved quotations…</div>}
      >
        {children}
      </PersistGate>
    </Provider>
  );
}
