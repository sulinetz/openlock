"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileUp,
  Loader2,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";

interface ReplayEvent {
  timeSec: number;
  victimAccountId: number;
  victimHeroId: number;
  victimTeam: number;
  victimName: string;
  killerHeroId: number | null;
  killerName: string | null;
  x: number;
  y: number;
  kx: number | null;
  ky: number | null;
}

interface ReplayData {
  matchId: number;
  durationSec: number;
  winningTeam: number;
  events: ReplayEvent[];
  teamSouls: Array<{ timeSec: number; team0: number; team1: number }>;
}

const DEFAULT_MATCH_ID = 108621309;

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

function ReplayPlayerContent() {
  const { t } = useApp();
  const searchParams = useSearchParams();
  const initialMatch = Number(searchParams.get("match") || DEFAULT_MATCH_ID);
  const startAtParam = Number(searchParams.get("t") || 0);
  const autoPlayParam = searchParams.get("play") === "1";

  const [matchId, setMatchId] = useState<number>(initialMatch);
  const [inputId, setInputId] = useState<string>(String(initialMatch));
  const [data, setData] = useState<ReplayData | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentTime, setCurrentTime] = useState(startAtParam);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(2);
  const [demInfo, setDemInfo] = useState<string>("");

  useEffect(() => {
    setLoading(true);
    setPlaying(false);
    const targetStart =
      matchId === initialMatch && startAtParam > 0 ? startAtParam : 0;
    setCurrentTime(targetStart);
    fetch(`/api/replay/${matchId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        if (d && matchId === initialMatch && autoPlayParam) {
          setSpeed(1);
          setPlaying(true);
        }
      })
      .finally(() => setLoading(false));
  }, [matchId, initialMatch, startAtParam, autoPlayParam]);

  useEffect(() => {
    if (!playing || !data) return;
    const timer = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + speed * 3;
        if (next >= data.durationSec) {
          setPlaying(false);
          return data.durationSec;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [playing, speed, data]);

  // Client-side .dem file inspection (zero server upload!)
  const handleDemFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const slice = await file.slice(0, 65536).arrayBuffer();
    const bytes = new Uint8Array(slice);
    const headerAscii = new TextDecoder("latin1").decode(bytes);
    const isSource2 = headerAscii.startsWith("PBDEMS2");
    const idFromName = file.name.match(/(\d{7,12})/)?.[1];

    if (idFromName) {
      setDemInfo(
        `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB · ${
          isSource2 ? "Source 2 PBDEMS2" : "Demo"
        }) → Match #${idFromName}`
      );
      setInputId(idFromName);
      setMatchId(Number(idFromName));
    } else {
      setDemInfo(
        `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB · ${
          isSource2
            ? "Source 2 PBDEMS2 header verified in browser!"
            : "Unrecognized header"
        })`
      );
    }
  };

  const mapExtent = 10500;
  const toPct = (v: number) =>
    Math.min(95, Math.max(5, ((v + mapExtent) / (mapExtent * 2)) * 100));

  // Events visible in the rolling 90-second window + cumulative kills
  const activeEvents = (data?.events ?? []).filter(
    (ev) => ev.timeSec <= currentTime && ev.timeSec >= currentTime - 120
  );
  const pastEvents = (data?.events ?? []).filter(
    (ev) => ev.timeSec <= currentTime
  );
  const amberKills = pastEvents.filter((e) => e.victimTeam !== 0).length;
  const sapphireKills = pastEvents.filter((e) => e.victimTeam === 0).length;

  const latestSouls =
    [...(data?.teamSouls ?? [])]
      .reverse()
      .find((s) => s.timeSec <= currentTime) ?? { team0: 0, team1: 0 };
  const totalSouls = Math.max(latestSouls.team0 + latestSouls.team1, 1);
  const amberPct =
    latestSouls.team0 + latestSouls.team1 === 0
      ? 50
      : Math.round((latestSouls.team0 / totalSouls) * 100);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <PlayCircle className="h-3.5 w-3.5" />
            {t("Интерактивный 2D-плеер реплеев", "Interactive 2D Tactical Replay Player")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
            {t("2D-Реплей матча в браузере", "Browser 2D Match Replay")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              "Проигрывай хронологию всех киллов, файтов и перевеса по душам по секундам или открой локальный .dem файл реплея (0 нагрузки на сервер).",
              "Scrub through every kill, teamfight vector, and soul swing second-by-second, or drop a local Source 2 .dem file."
            )}
          </p>
        </div>

        {data && (
          <Link
            href={`/match/${data.matchId}`}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            {t("Полный разбор со светофором →", "Full Coach Breakdown →")}
          </Link>
        )}
      </div>

      {/* Match ID Input + Local .dem Dropzone */}
      <div className="grid md:grid-cols-2 gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (/^\d+$/.test(inputId.trim())) setMatchId(Number(inputId.trim()));
          }}
          className="card p-4 flex gap-2 items-center"
        >
          <Search className="h-4 w-4 text-stone-500 shrink-0" />
          <input
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="Match ID (108621309)"
            className="flex-1 bg-transparent text-sm text-stone-100 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-3.5 py-1.5 text-xs"
          >
            {t("Загрузить", "Load")}
          </button>
        </form>

        <label className="card card-hover p-4 flex items-center gap-3 cursor-pointer">
          <FileUp className="h-5 w-5 text-amber-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-stone-100 truncate">
              {demInfo ||
                t(
                  "Открыть локальный файл реплея (.dem)",
                  "Drop or select local Source 2 replay (.dem)"
                )}
            </div>
            <div className="text-[11px] text-stone-400">
              Steam/steamapps/common/Deadlock/game/citadel/replays/
            </div>
          </div>
          <input
            type="file"
            accept=".dem"
            onChange={handleDemFile}
            className="hidden"
          />
        </label>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-2 text-stone-400 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
          {t("Загружаем координаты событий матча...", "Loading 2D match telemetry...")}
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* Score & Souls Tug-of-War */}
          <div className="card p-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-amber-300">
                Amber Hand: {amberKills} kills ·{" "}
                {Math.round(latestSouls.team0 / 1000)}k souls
              </span>
              <span className="font-mono text-stone-200">
                {formatClock(currentTime)} / {formatClock(data.durationSec)}
              </span>
              <span className="text-sky-300">
                {Math.round(latestSouls.team1 / 1000)}k souls · {sapphireKills}{" "}
                kills :Sapphire Flame
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-sky-500/40 overflow-hidden flex">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${amberPct}%` }}
              />
            </div>
          </div>

          {/* 2D Map + Live Killfeed */}
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 card p-4">
              <div className="relative w-full aspect-[16/10] rounded-xl bg-[#12100e] border border-[#2c261f] overflow-hidden">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* 4 Lanes + River */}
                  {[16, 38, 62, 84].map((lx) => (
                    <line
                      key={lx}
                      x1={lx}
                      y1="8"
                      x2={lx}
                      y2="92"
                      stroke="#2a241d"
                      strokeWidth="1.4"
                    />
                  ))}
                  <line
                    x1="6"
                    y1="50"
                    x2="94"
                    y2="50"
                    stroke="#3a3328"
                    strokeDasharray="2 2"
                    strokeWidth="0.8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="7"
                    fill="none"
                    stroke="#3a3328"
                    strokeWidth="0.8"
                  />

                  {/* Active Fight Vectors & Kill Markers */}
                  {activeEvents.map((ev, idx) => {
                    const vx = toPct(ev.x);
                    const vy = 100 - toPct(ev.y);
                    const kx = ev.kx !== null ? toPct(ev.kx) : null;
                    const ky = ev.ky !== null ? 100 - toPct(ev.ky) : null;
                    const age = Math.max(0.25, 1 - (currentTime - ev.timeSec) / 120);
                    return (
                      <g key={`${ev.timeSec}-${idx}`} opacity={age}>
                        {kx !== null && ky !== null && (
                          <line
                            x1={kx}
                            y1={ky}
                            x2={vx}
                            y2={vy}
                            stroke={ev.victimTeam === 0 ? "#38bdf8" : "#f59e0b"}
                            strokeWidth="0.7"
                            strokeDasharray="1.5 1"
                          />
                        )}
                        <circle
                          cx={vx}
                          cy={vy}
                          r="2.8"
                          fill={ev.victimTeam === 0 ? "#f59e0b" : "#38bdf8"}
                          stroke="#12100e"
                          strokeWidth="0.7"
                        >
                          <title>
                            {formatClock(ev.timeSec)}: {ev.killerName || "Enemy"} →{" "}
                            {ev.victimName}
                          </title>
                        </circle>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Live Killfeed up to currentTime */}
            <div className="card p-4 flex flex-col justify-between max-h-[380px]">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                {t("Лента событий", "Live Event Feed")} ({pastEvents.length})
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {[...pastEvents]
                  .reverse()
                  .slice(0, 14)
                  .map((ev, idx) => (
                    <div
                      key={`${ev.timeSec}-${idx}`}
                      className="rounded-lg bg-[#12100e] border border-[#2a241d] px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {ev.killerHeroId ? (
                          <HeroAvatar heroId={ev.killerHeroId} size="sm" />
                        ) : null}
                        <span className="text-stone-500">→</span>
                        <HeroAvatar heroId={ev.victimHeroId} size="sm" />
                        <span className="truncate text-stone-200 font-medium">
                          {getHero(ev.victimHeroId).name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-amber-300 shrink-0">
                        {formatClock(ev.timeSec)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="card p-4 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (currentTime >= data.durationSec) setCurrentTime(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2 text-xs"
            >
              {playing ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {playing ? t("Пауза", "Pause") : t("Старт", "Play")}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setCurrentTime(0);
              }}
              className="p-2 rounded-lg bg-[#12100e] border border-[#322c23] text-stone-300 hover:text-white"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <input
              type="range"
              min={0}
              max={data.durationSec}
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              className="flex-1 accent-amber-500"
            />

            <div className="flex rounded-lg border border-[#322c23] overflow-hidden text-xs">
              {([1, 2, 4] as const).map((sp) => (
                <button
                  key={sp}
                  onClick={() => setSpeed(sp)}
                  className={`px-2.5 py-1 font-semibold ${
                    speed === sp
                      ? "bg-amber-500 text-stone-950"
                      : "bg-[#12100e] text-stone-300"
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ReplayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24 text-stone-400">
          Loading 2D Replay...
        </div>
      }
    >
      <ReplayPlayerContent />
    </Suspense>
  );
}
