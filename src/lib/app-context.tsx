"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEMO_ACCOUNT_ID } from "./deadlock-api";

export type Lang = "ru" | "en";

export interface UserSession {
  steamId64: string;
  accountId: number;
  personaName?: string;
  avatar?: string;
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (ru: string, en: string) => string;
  session: UserSession | null;
  activeAccountId: number;
  setActiveAccountId: (id: number) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ru");
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeAccountId, setActiveAccountIdState] =
    useState<number>(DEMO_ACCOUNT_ID);

  useEffect(() => {
    const savedLang = localStorage.getItem("openlock_lang");
    if (savedLang === "ru" || savedLang === "en") setLangState(savedLang);

    const savedAccount = localStorage.getItem("openlock_account_id");
    if (savedAccount && /^\d+$/.test(savedAccount)) {
      setActiveAccountIdState(Number(savedAccount));
    }

    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d?.session?.accountId) {
          setSession(d.session);
          setActiveAccountIdState(d.session.accountId);
        }
      })
      .catch(() => {});
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("openlock_lang", l);
  };

  const setActiveAccountId = (id: number) => {
    setActiveAccountIdState(id);
    localStorage.setItem("openlock_account_id", String(id));
  };

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setSession(null);
  };

  const t = (ru: string, en: string) => (lang === "ru" ? ru : en);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        session,
        activeAccountId,
        setActiveAccountId,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
