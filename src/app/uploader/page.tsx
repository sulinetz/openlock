"use client";

import { Bell, Download, Monitor, ShieldCheck, Terminal } from "lucide-react";
import { useApp } from "@/lib/app-context";

export default function UploaderPage() {
  const { t } = useApp();

  return (
    <div className="space-y-8 pb-12 max-w-3xl">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Download className="h-3.5 w-3.5" />
          {t("Бесплатная замена платного Steam-бота", "Free Alternative to Paid Steam Bots")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
          {t(
            "Десктопный Tray-аплоадер матчей для Windows",
            "Windows System Tray Match Uploader"
          )}
        </h1>
        <p className="text-sm text-stone-400 mt-2 leading-relaxed">
          {t(
            "Вместо платной подписки на Steam-бота используй бесплатный локальный аплоадер OpenLock. Он тихо висит в системном трее Windows около часов, читает кэш Steam (read-only) и сразу после матча присылает кликабельное уведомление с разбором!",
            "Instead of paying monthly for a Steam friend bot, run OpenLock's lightweight Windows system tray uploader. It quietly watches Steam's local HTTP cache (read-only) and pops a clickable notification as soon as your match ends!"
          )}
        </p>
      </div>

      {/* Windows System Tray Download Card */}
      <div className="card p-6 space-y-4 border-amber-500/35">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Monitor className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-bold text-stone-100">
                {t("Вариант 1: Windows Tray-приложение (0 МБ зависимостей)", "Option 1: Native Windows System Tray App")}
              </h2>
              <p className="text-xs text-stone-400">
                {t(
                  "Работает на любом ПК с Windows 10/11 без установки Node.js или Python",
                  "Runs out-of-the-box on Windows 10/11 with zero extra installs"
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="/uploader/OpenLock-Tray.ps1"
            download="OpenLock-Tray.ps1"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs sm:text-sm transition-colors"
          >
            <Download className="h-4 w-4" />
            {t("Скачать OpenLock-Tray.ps1", "Download OpenLock-Tray.ps1")}
          </a>
          <a
            href="/uploader/Start-OpenLock-Tray.bat"
            download="Start-OpenLock-Tray.bat"
            className="inline-flex items-center gap-2 rounded-xl bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-100 font-semibold px-4 py-2.5 text-xs sm:text-sm transition-colors"
          >
            <Download className="h-4 w-4 text-amber-400" />
            {t("Скачать Start-OpenLock-Tray.bat (скрытый запуск)", "Download Start-OpenLock-Tray.bat")}
          </a>
        </div>

        <div className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4 space-y-2 text-xs text-stone-300">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <Bell className="h-3.5 w-3.5" />
            {t("Как запустить:", "How to use:")}
          </div>
          <p>
            {t(
              "Положи оба файла в одну папку и запусти Start-OpenLock-Tray.bat (или добавь ярлык на него в автозагрузку Win+R → shell:startup). В трее появится иконка OpenLock с всплывающими уведомлениями после каждого матча.",
              "Save both files in the same folder and double-click Start-OpenLock-Tray.bat (optionally place a shortcut in Win+R → shell:startup)."
            )}
          </p>
        </div>
      </div>

      {/* Cross-Platform CLI Node.js Script */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-stone-100 text-sm">
          <Terminal className="h-4 w-4 text-amber-400" />
          {t(
            "Вариант 2: Кроссплатформенный CLI-скрипт (Windows / Linux / macOS)",
            "Option 2: Cross-Platform Node.js CLI Script"
          )}
        </div>
        <pre className="rounded-xl bg-[#12100e] border border-[#2c261f] p-4 text-xs text-amber-300 overflow-x-auto font-mono">
          {`node scripts/uploader.mjs`}
        </pre>
        <div className="flex items-start gap-2.5 text-xs text-stone-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            {t(
              "100% безопасно для VAC: скрипты НЕ читают пароли и НЕ вмешиваются в процесс игры Deadlock. Весь код полностью открыт и проверяем блокнотом.",
              "100% VAC-safe: never touches credentials or game memory. Every line of source code is plain-text and auditable."
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
