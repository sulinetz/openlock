"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Crosshair,
  Download,
  Film,
  Flame,
  Loader2,
  Square,
  Terminal,
  Upload,
  Video,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import type {
  HighlightKind,
  PersonalHighlightMoment,
  PersonalRecordMatch,
} from "@/app/api/highlights/[accountId]/route";
import { getHero } from "@/lib/heroes";
import { HeroAvatar } from "@/components/HeroAvatar";
import { PlayerSearchBox } from "@/components/PlayerSearchBox";

interface PersonalHighlightsPayload {
  accountId: number;
  playerName: string;
  playerAvatar: string;
  scannedMatches: number;
  moments: PersonalHighlightMoment[];
  records: PersonalRecordMatch[];
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

const KIND_BADGE: Record<HighlightKind, { cls: string; icon: typeof Flame }> = {
  multikill: {
    cls: "bg-red-500/20 text-red-300 border-red-500/40",
    icon: Flame,
  },
  first_blood: {
    cls: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    icon: Award,
  },
  fast_burst: {
    cls: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    icon: Zap,
  },
  long_range: {
    cls: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    icon: Crosshair,
  },
};

export default function PersonalHighlightsStudioPage() {
  const { lang, t, activeAccountId, setActiveAccountId } = useApp();
  const [data, setData] = useState<PersonalHighlightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | HighlightKind>("all");
  const [copiedId, setCopiedId] = useState<string>("");

  // Recorded / attached 3D video clips per highlight card (blob URLs)
  const [clips, setClips] = useState<Record<string, { url: string; filename: string }>>({});
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [recSeconds, setRecSeconds] = useState<number>(0);
  const [recError, setRecError] = useState<string>("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/highlights/${activeAccountId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeAccountId]);

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setRecordingId(null);
    setRecSeconds(0);
  };

  // Built-in 60fps Browser Window Recorder (captures real 3D Deadlock window directly to downloadable video!)
  const startWindowRecord = async (m: PersonalHighlightMoment) => {
    setRecError("");
    if (recordingId) {
      stopRecording();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 60 },
        audio: true,
      });
      streamRef.current = stream;

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 8_000_000,
      });
      recorderRef.current = recorder;

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const filename = `OpenLock_${m.matchId}_${m.kind}_${formatClock(m.timeSec).replace(":", "-")}.webm`;
        setClips((prev) => ({ ...prev, [m.id]: { url, filename } }));
        stopRecording();
      };
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        stopRecording();
      });

      recorder.start(500);
      setRecordingId(m.id);
      setRecSeconds(0);
      timerRef.current = setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setRecError(
        t(
          "Захват окна отменён или не поддерживается браузером.",
          "Window capture was cancelled or is not supported in this browser."
        )
      );
    }
  };

  const attachLocalClip = (
    m: PersonalHighlightMoment,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setClips((prev) => ({ ...prev, [m.id]: { url, filename: file.name } }));
  };

  const copyConsoleCmd = (m: PersonalHighlightMoment) => {
    const cmd = `playdemo replays/${m.matchId}; demo_gototick ${m.sourceTick}`;
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(""), 2000);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
  };

  const moments = (data?.moments ?? []).filter(
    (m) => filter === "all" || m.kind === filter
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          {data?.playerAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.playerAvatar}
              alt={data.playerName}
              className="h-14 w-14 rounded-2xl border border-amber-500/40 object-cover shadow-md shrink-0"
            />
          ) : null}
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Film className="h-3.5 w-3.5" />
              {t("3D Видео-студия твоих хайлайтов", "3D Video Highlight Studio")}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
              {data?.playerName || `Account #${activeAccountId}`}
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
              {t(
                "Находим точные таймкоды твоих мульти-киллов и ваншотов → записывай реальное 3D-видео из Deadlock прямо из браузера или нарезай автоматически через FFmpeg!",
                "Detects exact timestamps of your multi-kills & bursts → capture real 3D Deadlock video right in your browser or auto-cut MP4s locally via FFmpeg!"
              )}
            </p>
          </div>
        </div>

        <div className="w-full lg:w-72">
          <PlayerSearchBox compact onSelect={(id) => setActiveAccountId(id)} />
        </div>
      </div>

      {/* Auto-Clipper Banner (FFmpeg + OBS / ShadowPlay / Valve .dem Downloader) */}
      <section className="card p-5 border-amber-500/35 bg-gradient-to-r from-amber-500/10 via-[#1b1713] to-[#15120f] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amber-400">
              <Video className="h-4 w-4" />
              {t(
                "Авто-нарезка 1080p60 MP4 и 9:16 Shorts (FFmpeg · 0 ₽)",
                "Auto-Cut 1080p60 MP4 & 9:16 Shorts (Local FFmpeg · $0)"
              )}
            </div>
            <p className="text-xs text-stone-300 leading-relaxed max-w-2xl">
              {t(
                "Если у тебя включена запись в OBS / ShadowPlay / Steam, скрипт OpenLock-Clipper.ps1 сам сопоставит время матча, вырежет все твои трипл-киллы и ваншоты в MP4 (есть флаг -VerticalShorts для 9:16) или скачает все .dem.bz2 реплеи с серверов Valve.",
                "If you record with OBS, ShadowPlay, or Steam Game Recording, OpenLock-Clipper.ps1 matches timestamps and slices all your highlights into 1080p60 MP4s (or 9:16 Shorts with -VerticalShorts) locally via FFmpeg."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="/uploader/OpenLock-Clipper.ps1"
              download="OpenLock-Clipper.ps1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 text-xs transition-colors"
            >
              <Download className="h-4 w-4" />
              {t("Скачать OpenLock-Clipper.ps1", "Download OpenLock-Clipper.ps1")}
            </a>
            <a
              href={`/api/highlights/${activeAccountId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#24201a] hover:bg-[#2d271f] border border-[#3a3328] text-stone-200 font-semibold px-3.5 py-2.5 text-xs transition-colors"
            >
              <Terminal className="h-3.5 w-3.5 text-amber-400" />
              {t("JSON-очередь для FFmpeg / FrameShot", "Export JSON Queue")}
            </a>
          </div>
        </div>
        <pre className="rounded-lg bg-[#12100e] border border-[#2c261f] px-3.5 py-2 text-[11px] font-mono text-amber-300 overflow-x-auto">
          {`powershell -ExecutionPolicy Bypass -File .\\OpenLock-Clipper.ps1 -AccountId ${activeAccountId} -DownloadReplays`}
        </pre>
      </section>

      {recError && (
        <div className="card p-3.5 border-red-500/40 text-xs text-red-300">
          {recError}
        </div>
      )}

      {loading ? (
        <div className="card p-12 flex flex-col items-center justify-center gap-3 text-stone-400 text-sm">
          <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
          <span>
            {t(
              "Ищем твои лучшие моменты и ссылки на реплеи Valve (.dem.bz2)...",
              "Scanning your matches for highlights and official Valve replay URLs..."
            )}
          </span>
        </div>
      ) : (
        <>
          {/* Personal Record Games Strip */}
          {data?.records && data.records.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-stone-100">
                {t("Твои рекордные матчи (посл. 40 игр)", "Your Best Record Matches (Last 40 Games)")}
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {data.records.map((rec) => {
                  const hero = getHero(rec.heroId);
                  return (
                    <Link
                      key={`${rec.badgeEn}-${rec.matchId}`}
                      href={`/match/${rec.matchId}?account=${activeAccountId}`}
                      className="card card-hover p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <HeroAvatar heroId={rec.heroId} size="md" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-amber-400 uppercase truncate">
                            {lang === "ru" ? rec.badgeRu : rec.badgeEn}
                          </div>
                          <div className="font-bold text-sm text-stone-100 truncate">
                            {hero.name} · {rec.valueLabel}
                          </div>
                          <div className="text-xs text-stone-400 font-mono">
                            {rec.kills}/{rec.deaths}/{rec.assists} · #{rec.matchId}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", t("Все моменты", "All Moments")],
                  ["multikill", t("Мульти-киллы", "Multi-Kills")],
                  ["fast_burst", t("Быстрый ваншот", "Fast Bursts")],
                  ["first_blood", "First Blood"],
                  ["long_range", t("Дальние фраги", "Long-Range")],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    filter === key
                      ? "bg-amber-500 text-stone-950 border-amber-500"
                      : "bg-[#161310] text-stone-300 border-[#322c23] hover:border-stone-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-stone-400">
              {t(
                `Найдено моментов для записи: ${moments.length}`,
                `Highlight clips ready to record: ${moments.length}`
              )}
            </span>
          </div>

          {/* 3D Video Clip Studio Cards */}
          {moments.length === 0 ? (
            <div className="card p-6 text-sm text-stone-400">
              {t(
                "В выбранной категории пока нет моментов. Попробуй вкладку «Все моменты».",
                "No highlight moments in this category yet. Try 'All Moments'."
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {moments.map((m) => {
                const badge = KIND_BADGE[m.kind];
                const Icon = badge.icon;
                const myHero = getHero(m.myHeroId);
                const clip = clips[m.id];
                const isRec = recordingId === m.id;

                return (
                  <div
                    key={m.id}
                    className="card p-5 flex flex-col justify-between gap-4"
                  >
                    {/* Header Info */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${badge.cls}`}
                        >
                          <Icon className="h-3 w-3" />
                          {lang === "ru" ? m.titleRu : m.titleEn}
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded">
                          🎬 {formatClock(m.clipStartSec)} → {formatClock(m.clipEndSec)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <HeroAvatar heroId={m.myHeroId} size="sm" />
                        <span className="font-bold text-sm text-stone-100">
                          {myHero.name}
                        </span>
                        <span className="text-xs text-stone-500">→</span>
                        {m.victimHeroIds.map((vh, i) => (
                          <HeroAvatar
                            key={`${m.id}-${vh}-${i}`}
                            heroId={vh}
                            size="sm"
                          />
                        ))}
                        <span className="text-xs font-mono text-stone-500 ml-auto">
                          #{m.matchId}
                        </span>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed">
                        {lang === "ru" ? m.subtitleRu : m.subtitleEn}
                      </p>

                      {/* Embedded 3D Video Clip Player (if recorded or attached) */}
                      {clip ? (
                        <div className="space-y-2">
                          <video
                            src={clip.url}
                            controls
                            className="w-full rounded-xl border border-[#322c23] bg-black aspect-video"
                          />
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-emerald-400 font-semibold truncate">
                              ✓ {clip.filename}
                            </span>
                            <a
                              href={clip.url}
                              download={clip.filename}
                              className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-bold shrink-0"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {t("Сохранить видео", "Save Video")}
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#12100e] border border-dashed border-[#362f26] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <div className="text-xs text-stone-400">
                            {t(
                              "Открой реплей в Deadlock на таймкоде и запиши 3D-клип в 60 FPS прямо отсюда:",
                              "Open the replay in Deadlock at this timestamp and capture 60 FPS 3D video right here:"
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => startWindowRecord(m)}
                              className={`inline-flex items-center gap-1.5 rounded-lg font-bold px-3 py-2 text-xs transition-colors ${
                                isRec
                                  ? "bg-red-600 hover:bg-red-500 text-white animate-pulse"
                                  : "bg-red-500/20 hover:bg-red-500/30 border border-red-500/45 text-red-200"
                              }`}
                            >
                              {isRec ? (
                                <>
                                  <Square className="h-3.5 w-3.5 fill-current" />
                                  REC {formatClock(recSeconds)}
                                </>
                              ) : (
                                <>
                                  <Video className="h-3.5 w-3.5" />
                                  {t("Записать окно игры", "Record Game Window")}
                                </>
                              )}
                            </button>
                            <label
                              className="inline-flex items-center gap-1 rounded-lg bg-[#1c1814] hover:bg-white/5 border border-[#322c23] px-2.5 py-2 text-xs text-stone-300 cursor-pointer"
                              title={t("Прикрепить готовый MP4/WebM", "Attach local MP4/WebM")}
                            >
                              <Upload className="h-3.5 w-3.5" />
                              MP4
                              <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => attachLocalClip(m, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer: Official .dem.bz2 Replay Download + F7 Console Command + Match Review */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#2a241d]">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copyConsoleCmd(m)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition-colors"
                          title={`playdemo replays/${m.matchId}; demo_gototick ${m.sourceTick}`}
                        >
                          {copiedId === m.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === m.id
                            ? t("Команда скопирована!", "Command copied!")
                            : t("Консоль F7 (прыжок к моменту)", "Copy F7 Console Jump")}
                        </button>

                        {m.demoUrl && (
                          <a
                            href={m.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#12100e] hover:bg-white/5 border border-[#322c23] px-2.5 py-1.5 text-xs text-stone-300"
                          >
                            <Download className="h-3.5 w-3.5 text-amber-400" />
                            .dem.bz2
                          </a>
                        )}
                      </div>

                      <Link
                        href={`/match/${m.matchId}?account=${activeAccountId}`}
                        className="text-xs font-semibold text-stone-400 hover:text-amber-300"
                      >
                        {t("Разбор матча →", "Match Review →")}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
