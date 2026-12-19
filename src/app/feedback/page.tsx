"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MessageSquarePlus } from "lucide-react";
import { useApp } from "@/lib/app-context";

interface FeedbackTicket {
  id: string;
  kind: "bug" | "idea";
  title: string;
  body: string;
  createdAt: string;
}

export default function FeedbackPage() {
  const { t } = useApp();
  const [kind, setKind] = useState<"bug" | "idea">("idea");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tickets, setTickets] = useState<FeedbackTicket[]>([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("openlock_feedback") || "[]");
      if (Array.isArray(saved)) setTickets(saved);
    } catch {}
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next: FeedbackTicket[] = [
      {
        id: String(Date.now()),
        kind,
        title: title.trim(),
        body: body.trim(),
        createdAt: new Date().toLocaleDateString(),
      },
      ...tickets,
    ];
    setTickets(next);
    localStorage.setItem("openlock_feedback", JSON.stringify(next));
    setTitle("");
    setBody("");
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-8 pb-12 max-w-2xl">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <MessageSquarePlus className="h-3.5 w-3.5" />
          {t("Обратная связь", "Feedback & Bug Reports")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Предложить идею или сообщить о баге", "Submit an Idea or Bug Report")}
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          {t(
            "OpenLock развивается открыто — сохраняйте заметки здесь или открывайте GitHub Issues в вашем репозитории.",
            "OpenLock is open source — track ideas locally here or open a GitHub Issue in your repository."
          )}
        </p>
      </div>

      <form onSubmit={submit} className="card p-6 space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setKind("idea")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              kind === "idea"
                ? "bg-amber-500 text-stone-950 border-amber-500"
                : "bg-[#12100e] text-stone-300 border-[#322c23]"
            }`}
          >
            {t("Идея / Фича", "Feature Idea")}
          </button>
          <button
            type="button"
            onClick={() => setKind("bug")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              kind === "bug"
                ? "bg-red-500 text-white border-red-500"
                : "bg-[#12100e] text-stone-300 border-[#322c23]"
            }`}
          >
            {t("Баг", "Bug Report")}
          </button>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("Короткий заголовок...", "Short title...")}
          className="w-full rounded-lg bg-[#12100e] border border-[#322c23] px-3.5 py-2.5 text-sm text-stone-100"
          required
        />

        <textarea
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("Подробности...", "Details...")}
          className="w-full rounded-lg bg-[#12100e] border border-[#322c23] px-3.5 py-2.5 text-sm text-stone-100"
        />

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-sm"
          >
            {t("Сохранить обращение", "Submit")}
          </button>
          {sent && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {t("Сохранено!", "Saved!")}
            </span>
          )}
        </div>
      </form>

      {tickets.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-bold text-sm text-stone-300">
            {t("Твои обращения", "Your Submissions")}
          </h2>
          {tickets.map((tk) => (
            <div key={tk.id} className="card p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-stone-100">
                  {tk.title}
                </span>
                <span className="text-[11px] text-stone-500">
                  {tk.kind.toUpperCase()} · {tk.createdAt}
                </span>
              </div>
              {tk.body && <p className="text-xs text-stone-400">{tk.body}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
