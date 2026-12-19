"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { useApp } from "@/lib/app-context";
import {
  normalizeSteamAccountId,
  type SteamProfileInfo,
} from "@/lib/deadlock-api";

export function PlayerSearchBox({
  compact = false,
  onSelect,
}: {
  compact?: boolean;
  onSelect?: (accountId: number) => void;
}) {
  const { t, setActiveAccountId } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SteamProfileInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => {
          setResults(Array.isArray(d.results) ? d.results : []);
          setOpen(true);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const choose = (accountId: number) => {
    setOpen(false);
    setQuery("");
    if (onSelect) {
      onSelect(accountId);
      return;
    }
    setActiveAccountId(accountId);
    router.push(`/profile?account=${accountId}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = normalizeSteamAccountId(query);
    if (num) {
      choose(num);
      return;
    }
    if (results.length > 0) {
      choose(results[0].account_id);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className={`${
              compact ? "w-3.5 h-3.5 left-3" : "w-4 h-4 left-3.5"
            } text-stone-400 absolute top-1/2 -translate-y-1/2`}
          />
          <input
            type="text"
            value={query}
            onFocus={() => results.length > 0 && setOpen(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              compact
                ? t("Ник или Steam ID...", "Name or Steam ID...")
                : t(
                    "Поиск по нику (напр. ЧВК Амням) или Steam ID...",
                    "Search by nickname or Steam ID..."
                  )
            }
            className={`w-full rounded-xl bg-[#12100e] border border-[#322c23] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 ${
              compact
                ? "pl-8 pr-7 py-2 text-xs rounded-lg"
                : "pl-10 pr-9 py-2.5 text-sm"
            }`}
          />
          {loading && (
            <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
          )}
        </div>
        {!compact && (
          <button
            type="submit"
            className="rounded-xl bg-stone-100 hover:bg-white text-stone-950 font-semibold px-4 py-2.5 text-sm transition-colors"
          >
            {t("Найти", "Search")}
          </button>
        )}
      </form>

      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl bg-[#1b1814] border border-[#3a3328] shadow-2xl overflow-hidden divide-y divide-[#2a241d]">
          {results.map((p) => (
            <button
              key={p.account_id}
              type="button"
              onClick={() => choose(p.account_id)}
              className="w-full text-left px-3 py-2.5 hover:bg-amber-500/15 flex items-center gap-2.5 transition-colors"
            >
              {p.avatarmedium || p.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.avatarmedium || p.avatar}
                  alt={p.personaname}
                  className="h-7 w-7 rounded-md object-cover border border-white/10 shrink-0"
                />
              ) : (
                <div className="h-7 w-7 rounded-md bg-stone-800 text-[10px] font-bold flex items-center justify-center text-stone-300 shrink-0">
                  ID
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-stone-100 truncate">
                  {p.personaname}
                </div>
                <div className="text-[10px] font-mono text-stone-400">
                  #{p.account_id}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
