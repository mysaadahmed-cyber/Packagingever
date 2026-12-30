"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

export type CurrencyCode = "USD" | "CAD";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  cadRate: number;
  formatMoney: (usdAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "USD",
  setCurrency: () => {},
  cadRate: 1.38,
  formatMoney: (n) => `$${n.toFixed(2)} USD`,
});

const STORAGE_KEY = "pe_currency";
const listeners = new Set<() => void>();

function subscribeCurrency(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientCurrencySnapshot(fallback: CurrencyCode): CurrencyCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "USD" || saved === "CAD") return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return fallback;
}

export function CurrencyProvider({
  defaultCurrency = "USD",
  cadRate = 1.38,
  children,
}: {
  defaultCurrency?: CurrencyCode;
  cadRate?: number;
  children: React.ReactNode;
}) {
  const currency = useSyncExternalStore(
    subscribeCurrency,
    () => getClientCurrencySnapshot(defaultCurrency),
    () => defaultCurrency
  );

  const setCurrency = (next: CurrencyCode) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions
    }
    listeners.forEach((cb) => cb());
  };

  const formatMoney = (usdAmount: number) => {
    if (currency === "CAD") {
      return `C$${(usdAmount * cadRate).toFixed(2)} CAD`;
    }
    return `$${usdAmount.toFixed(2)} USD`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, cadRate, formatMoney }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
