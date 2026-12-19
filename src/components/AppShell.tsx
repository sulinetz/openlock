"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  Crosshair,
  Download,
  Film,
  Flame,
  LogIn,
  LogOut,
  Menu,
  MessageSquarePlus,
  Search,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { normalizeSteamAccountId } from "@/lib/deadlock-api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t, session, activeAccountId, setActiveAccountId, logout } =
    useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickId, setQuickId] = useState("");

  const navItems = [
    { href: "/", label: t("Главная", "Home"), icon: Flame },
    { href: "/profile", label: t("Мои матчи", "Matches"), icon: Activity },
    { href: "/coach", label: t("Тренер", "Coach"), icon: Sparkles },
    { href: "/drills", label: t("Тренировка", "Drills"), icon: Crosshair },
    { href: "/style", label: t("Стиль игры", "Play Style"), icon: Compass },
    { href: "/builds", label: t("Билды героев", "Hero Builds"), icon: BookOpen },
    { href: "/tier-list", label: t("Тир-лист", "Tier List"), icon: BarChart3 },
    { href: "/highlights", label: t("Хайлайты", "Highlights"), icon: Film },
    { href: "/friends", label: t("Друзья", "Friends"), icon: Users },
    { href: "/teammates", label: t("Тиммейты (LFG)", "Teammates"), icon: UserCheck },
    { href: "/uploader", label: t("Аплоадер (0 ₽)", "Free Uploader"), icon: Download },
    { href: "/feedback", label: t("Обращения", "Feedback"), icon: MessageSquarePlus },
  ];

  const handleQuickLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const id = normalizeSteamAccountId(quickId);
    if (!id) return;
    setActiveAccountId(id);
    setQuickId("");
    setMobileOpen(false);
    router.push(`/profile?account=${id}`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 py-1"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-stone-950 font-black text-lg shadow-lg shadow-amber-500/20">
            OL
          </div>
          <div>
            <div className="font-bold tracking-tight text-stone-100 leading-none">
              OpenLock
            </div>
            <div className="text-[11px] text-amber-400 font-medium mt-0.5">
              100% FREE · OPEN SOURCE
            </div>
          </div>
        </Link>

        {/* Quick Steam ID Lookup */}
        <form onSubmit={handleQuickLookup} className="relative">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={quickId}
            onChange={(e) => setQuickId(e.target.value)}
            placeholder={t("Steam ID / Account ID...", "Steam ID / Account ID...")}
            className="w-full rounded-lg bg-[#12100e] border border-[#322c23] pl-8 pr-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500/70"
          />
        </form>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    : "text-stone-300 hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Auth + Language + Free Badge */}
      <div className="space-y-3 pt-4 border-t border-[#322c23]">
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <Award className="h-4 w-4 shrink-0" />
          <span>
            {t("Без подписок и лимитов", "No paywalls or daily limits")}
          </span>
        </div>

        {session ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#12100e] border border-[#322c23] px-3 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {session.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.avatar}
                  alt={session.personaName || "Steam"}
                  className="h-7 w-7 rounded-md object-cover border border-amber-500/40 shrink-0"
                />
              ) : null}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-100 truncate">
                  {session.personaName || `Steam #${session.accountId}`}
                </div>
                <div className="text-[11px] text-stone-400">
                  ID: {session.accountId}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              title={t("Выйти", "Sign out")}
              className="p-1.5 rounded hover:bg-white/10 text-stone-400 hover:text-white shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <a
            href="/api/auth/steam"
            className="flex items-center justify-center gap-2 w-full rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs py-2.5 px-3 transition-colors"
          >
            <LogIn className="h-4 w-4" />
            {t("Войти через Steam", "Sign in with Steam")}
          </a>
        )}

        <div className="flex items-center justify-between text-xs text-stone-400 px-1">
          <span>ID: {activeAccountId}</span>
          <div className="flex rounded-md border border-[#322c23] overflow-hidden">
            <button
              onClick={() => setLang("ru")}
              className={`px-2 py-0.5 font-medium ${
                lang === "ru"
                  ? "bg-amber-500 text-stone-950"
                  : "hover:bg-white/5 text-stone-300"
              }`}
            >
              RU
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 font-medium ${
                lang === "en"
                  ? "bg-amber-500 text-stone-950"
                  : "hover:bg-white/5 text-stone-300"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#322c23] bg-[#161310] sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2 font-bold text-stone-100">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-amber-500 text-stone-950 font-black text-xs">
            OL
          </span>
          OpenLock
        </Link>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg border border-[#322c23] text-stone-200"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/70">
          <aside className="w-72 max-w-[85vw] h-full bg-[#171411] border-r border-[#322c23]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#322c23] bg-[#161310]/90 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 lg:px-10 max-w-6xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
