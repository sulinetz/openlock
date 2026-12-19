"use client";

import { Download, ShieldCheck, Terminal } from "lucide-react";
import { useApp } from "@/lib/app-context";

export default function UploaderPage() {
  const { t } = useApp();

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Download className="h-3.5 w-3.5" />
          {t("Бесплатная замена платного Steam-бота", "Free Alternative to Paid Steam Bots")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t("Локальный аплоадер матчей (Open Source)", "Local Match Uploader (Open Source)")}
        </h1>
        <p className="text-sm text-stone-400 mt-2 leading-relaxed">
          {t(
            "Обычно матчи попадают в публичную базу с задержкой. Вместо платной подписки с ботом в друзьях Steam, OpenLock включает открытый скрипт scripts/uploader.mjs — он только читает локальный HTTP-кэш Steam (read-only), достаёт свежие match_id + salt и отправляет их в deadlock-api.com сразу после окончания игры.",
            "Public match history can lag behind live games. Instead of charging for a Steam friend bot, OpenLock ships an open-source script (scripts/uploader.mjs) that safely reads Steam's local HTTP cache (read-only) and submits fresh match salts to deadlock-api.com right after your match ends."
          )}
        </p>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-stone-100 text-sm">
          <Terminal className="h-4 w-4 text-amber-400" />
          {t("Запуск одной командой (Windows / Linux / macOS)", "Run with one command")}
        </div>
        <pre className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4 text-xs text-amber-300 overflow-x-auto font-mono">
          {`node scripts/uploader.mjs`}
        </pre>
        <div className="flex items-start gap-2.5 text-xs text-stone-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            {t(
              "100% безопасно: скрипт НЕ читает пароли, НЕ инжектится в игру и НЕ нарушает VAC. Весь исходный код открыт в репозитории.",
              "100% safe: never touches passwords, never injects into Deadlock, and is VAC-safe. Full source code is auditable in the repo."
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
