"use client";

import { useEffect, useState } from "react";
import { Plus, UserCheck } from "lucide-react";
import { useApp } from "@/lib/app-context";

interface LfgPost {
  id: string;
  name: string;
  region: string;
  rank: string;
  heroes: string;
  note: string;
  contact: string;
}

const SEED_POSTS: LfgPost[] = [
  {
    id: "1",
    name: "KestrelMain",
    region: "EU",
    rank: "Oracle+",
    heroes: "Haze, Wraith, Infernus",
    note: "Ищу саппорта или танка на дуо-лайн, войс в Discord.",
    contact: "Discord: kestrel#1042",
  },
  {
    id: "2",
    name: "DynamoEnjoyer",
    region: "EU / RU",
    rank: "Archon – Oracle",
    heroes: "Dynamo, Kelvin, Ivy",
    note: "Играю по вечерам (20:00–00:00 МСК), без тильта.",
    contact: "Steam ID: 29436163",
  },
];

export default function TeammatesPage() {
  const { t } = useApp();
  const [posts, setPosts] = useState<LfgPost[]>(SEED_POSTS);
  const [region, setRegion] = useState("All");
  const [form, setForm] = useState({
    name: "",
    region: "EU / RU",
    rank: "Archon+",
    heroes: "",
    note: "",
    contact: "",
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("openlock_lfg") || "null");
      if (Array.isArray(saved) && saved.length > 0) setPosts(saved);
    } catch {}
  }, []);

  const addPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim()) return;
    const next = [{ ...form, id: String(Date.now()) }, ...posts];
    setPosts(next);
    localStorage.setItem("openlock_lfg", JSON.stringify(next));
    setForm({
      name: "",
      region: "EU / RU",
      rank: "Archon+",
      heroes: "",
      note: "",
      contact: "",
    });
  };

  const filtered = posts.filter(
    (p) => region === "All" || p.region.includes(region)
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <UserCheck className="h-3.5 w-3.5" />
          LFG · Teammates
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Поиск тиммейтов в Deadlock", "Find Deadlock Teammates")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "Найди дуо или пати на свой ранг — бесплатно и без подписок.",
            "Find a duo or party for your rank — completely free."
          )}
        </p>
      </div>

      {/* Create Listing */}
      <form onSubmit={addPost} className="card p-5 space-y-3">
        <h2 className="font-bold text-sm text-stone-100">
          {t("Опубликовать заявку", "Post your LFG card")}
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t("Никнейм", "Nickname")}
            className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100"
            required
          />
          <input
            value={form.rank}
            onChange={(e) => setForm({ ...form, rank: e.target.value })}
            placeholder={t("Ранг (напр. Oracle)", "Rank (e.g. Oracle)")}
            className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100"
          />
          <input
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            placeholder={t("Discord / Telegram / Steam ID", "Discord / Steam ID")}
            className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100"
            required
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={form.heroes}
            onChange={(e) => setForm({ ...form, heroes: e.target.value })}
            placeholder={t("Мейн-герои (Haze, Lash...)", "Main heroes (Haze, Lash...)")}
            className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100"
          />
          <input
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder={t("Комментарий (время игры, роль)", "Note (schedule, role)")}
            className="rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2 text-xs text-stone-100"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          {t("Опубликовать", "Publish")}
        </button>
      </form>

      {/* Filter & Cards */}
      <div className="flex gap-2">
        {["All", "EU", "RU", "NA"].map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
              region === r
                ? "bg-amber-500 text-stone-950 border-amber-500"
                : "bg-[#161310] text-stone-300 border-[#322c23]"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <div key={p.id} className="card p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="font-bold text-stone-100">{p.name}</div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                {p.region} · {p.rank}
              </span>
            </div>
            {p.heroes && (
              <div className="text-xs text-stone-300">
                <span className="text-stone-500">{t("Герои: ", "Heroes: ")}</span>
                {p.heroes}
              </div>
            )}
            {p.note && <p className="text-xs text-stone-400">{p.note}</p>}
            <div className="pt-2 border-t border-[#2b251d] text-xs font-mono text-emerald-300">
              {p.contact}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
