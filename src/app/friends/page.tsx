"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Users } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { normalizeSteamAccountId, type PlayerMatchSummary } from "@/lib/deadlock-api";

interface FriendRow {
  accountId: number;
  personaName?: string | null;
  avatar?: string | null;
  matches: number;
  wr: number;
  avgSpm: number;
  avgDeaths: number;
}

export default function FriendsPage() {
  const { t, activeAccountId } = useApp();
  const [friendIds, setFriendIds] = useState<number[]>([]);
  const [input, setInput] = useState("");
  const [rows, setRows] = useState<FriendRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("openlock_friends") || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        setFriendIds(saved);
      } else {
        setFriendIds([activeAccountId]);
      }
    } catch {
      setFriendIds([activeAccountId]);
    }
  }, [activeAccountId]);

  useEffect(() => {
    if (friendIds.length === 0) {
      setRows([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all(
      friendIds.map(async (id) => {
        try {
          const r = await fetch(`/api/player/${id}`);
          const d = await r.json();
          const matches: PlayerMatchSummary[] = d.matches || [];
          const wins = matches.filter((m) => m.player_team === m.match_result).length;
          const wr = matches.length ? (wins / matches.length) * 100 : 0;
          const avgSpm = matches.length
            ? Math.round(
                matches.reduce(
                  (a, m) => a + m.net_worth / Math.max(m.match_duration_s / 60, 1),
                  0
                ) / matches.length
              )
            : 0;
          const avgDeaths = matches.length
            ? Number(
                (
                  matches.reduce((a, m) => a + m.player_deaths, 0) /
                  matches.length
                ).toFixed(1)
              )
            : 0;
          return {
            accountId: id,
            personaName: d.steamProfile?.personaname || null,
            avatar:
              d.steamProfile?.avatarmedium || d.steamProfile?.avatar || null,
            matches: matches.length,
            wr,
            avgSpm,
            avgDeaths,
          };
        } catch {
          return { accountId: id, matches: 0, wr: 0, avgSpm: 0, avgDeaths: 0 };
        }
      })
    )
      .then((res) => {
        if (!cancelled) setRows(res.sort((a, b) => b.avgSpm - a.avgSpm));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [friendIds]);

  const addFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const id = normalizeSteamAccountId(input);
    if (!id || friendIds.includes(id)) return;
    const next = [...friendIds, id];
    setFriendIds(next);
    localStorage.setItem("openlock_friends", JSON.stringify(next));
    setInput("");
  };

  const removeFriend = (id: number) => {
    const next = friendIds.filter((x) => x !== id);
    setFriendIds(next);
    localStorage.setItem("openlock_friends", JSON.stringify(next));
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Users className="h-3.5 w-3.5" />
          {t("Сравнение с друзьями", "Friends Leaderboard")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Кто тащит в вашей пати?", "Who Carries Your Party?")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Добавь Steam64 ID или Account ID друзей — сравним винрейт, души/мин и выживаемость.",
            "Add friends' Steam64 or Account IDs to compare winrate, souls/min, and survivability."
          )}
        </p>
      </div>

      <form onSubmit={addFriend} className="flex gap-2 max-w-md">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("Steam ID друга...", "Friend Steam ID...")}
          className="flex-1 rounded-lg bg-[#161310] border border-[#322c23] px-3.5 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-sm"
        >
          <Plus className="h-4 w-4" />
          {t("Добавить", "Add")}
        </button>
      </form>

      <div className="card overflow-x-auto">
        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-stone-400 text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
            {t("Сравниваем статистику...", "Comparing stats...")}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#322c23] text-xs uppercase text-stone-400">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Account ID</th>
                <th className="py-3 px-4">{t("Винрейт", "Winrate")}</th>
                <th className="py-3 px-4">{t("Душ/мин", "Souls/min")}</th>
                <th className="py-3 px-4">{t("Смертей/матч", "Deaths/match")}</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28231c]">
              {rows.map((r, i) => (
                <tr key={r.accountId} className="hover:bg-white/[0.03]">
                  <td className="py-3 px-4 font-bold text-amber-400">#{i + 1}</td>
                  <td className="py-3 px-4">
                    <Link
                      href={`/profile?account=${r.accountId}`}
                      className="flex items-center gap-2.5 font-semibold text-stone-100 hover:text-amber-300"
                    >
                      {r.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.avatar}
                          alt={r.personaName || "Avatar"}
                          className="h-7 w-7 rounded-md object-cover border border-white/15"
                        />
                      ) : null}
                      <div>
                        <div>{r.personaName || `Player #${r.accountId}`}</div>
                        <div className="text-[11px] font-mono text-stone-500">
                          #{r.accountId}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="py-3 px-4 font-semibold text-emerald-400">
                    {r.wr.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 font-semibold text-amber-300">
                    {r.avgSpm}
                  </td>
                  <td className="py-3 px-4 text-stone-300">{r.avgDeaths}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => removeFriend(r.accountId)}
                      className="p-1.5 rounded hover:bg-red-500/15 text-stone-500 hover:text-red-400"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
