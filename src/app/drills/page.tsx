"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Crosshair, RotateCcw } from "lucide-react";
import { useApp } from "@/lib/app-context";

interface DrillItem {
  id: string;
  categoryRu: string;
  categoryEn: string;
  titleRu: string;
  titleEn: string;
  descRu: string;
  descEn: string;
  durationRu: string;
  durationEn: string;
}

const DEFAULT_DRILLS: DrillItem[] = [
  {
    id: "lane-orbs",
    categoryRu: "Лайнинг",
    categoryEn: "Laning",
    titleRu: "Контроль душ и денаев (0–8 мин)",
    titleEn: "Soul Orb & Deny Control (0–8m)",
    descRu:
      "В следующем матче ставь приоритет на подтверждение каждой сферы души на первых 6 волнах. Цель: 6+ добиваний/мин и 4+ деная за лайнинг.",
    descEn:
      "Prioritize securing every soul orb across the first 6 waves. Goal: 6+ last hits/min and 4+ denies during laning.",
    durationRu: "1 матч",
    durationEn: "1 match",
  },
  {
    id: "zero-early-deaths",
    categoryRu: "Выживаемость",
    categoryEn: "Survivability",
    titleRu: "Ноль бесплатных смертей до 10:00",
    titleEn: "Zero Free Deaths Before 10:00",
    descRu:
      "Не ныряй под вражеского Guardian без полного понимания, где находятся соседние лайны. Если HP < 40% — отступи за зиплайн или хил.",
    descEn:
      "Do not dive enemy Guardian without tracking neighboring lanes. Reset or play cover whenever below 40% HP.",
    durationRu: "3 матча подряд",
    durationEn: "3 matches",
  },
  {
    id: "camp-rotation",
    categoryRu: "Экономика",
    categoryEn: "Economy",
    titleRu: "Фарм лагерей и ящиков в ротациях",
    titleEn: "Weave Neutral Camps & Boxes on Rotations",
    descRu:
      "Между 8-й и 20-й минутой забирай минимум 1 малый/средний лагерь и разбивай ящики по пути с линии на линию. Цель: 1 050+ душ/мин.",
    descEn:
      "Between 8m and 20m, clear at least 1 neutral camp and golden statues on every lane rotation. Target: 1,050+ souls/min.",
    durationRu: "2 матча",
    durationEn: "2 matches",
  },
  {
    id: "item-spike",
    categoryRu: "Тайминги",
    categoryEn: "Item Timings",
    titleRu: "Реализация первого ключевого слота",
    titleEn: "Convert First Core Item Spike",
    descRu:
      "Сразу после покупки первого 3 000+ слота не уходи в лес — инициируй драку за Guardian/Walker или Urn, пока у врага нет ответа.",
    descEn:
      "Immediately after buying your first 3,000+ soul core item, force a Guardian/Walker or Urn fight while ahead.",
    durationRu: "2 матча",
    durationEn: "2 matches",
  },
  {
    id: "walker-pressure",
    categoryRu: "Объекты",
    categoryEn: "Objectives",
    titleRu: "Конвертация киллов в урон по строениям",
    titleEn: "Convert Kills into Objective Damage",
    descRu:
      "После каждого выигранного тимфайта проверь, какую башню или Mid-Boss можно забрать прямо сейчас. Цель: 8 000+ урона по объектам.",
    descEn:
      "After every won fight, immediately push the nearest Walker or call Mid-Boss. Goal: 8,000+ objective damage.",
    durationRu: "2 матча",
    durationEn: "2 matches",
  },
];

export default function DrillsPage() {
  const { lang, t } = useApp();
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("openlock_drills") || "[]");
      if (Array.isArray(saved)) setCompleted(saved);
    } catch {}
  }, []);

  const toggle = (id: string) => {
    const next = completed.includes(id)
      ? completed.filter((x) => x !== id)
      : [...completed, id];
    setCompleted(next);
    localStorage.setItem("openlock_drills", JSON.stringify(next));
  };

  const reset = () => {
    setCompleted([]);
    localStorage.removeItem("openlock_drills");
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <Crosshair className="h-3.5 w-3.5" />
            {t("Тренировочные задания", "Practice Drills")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
            {t("Короткие тренировки по ошибкам", "Mistake-Focused Drills")}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            {t(
              `Выполнено: ${completed.length} из ${DEFAULT_DRILLS.length} · Прогресс сохраняется локально`,
              `Completed: ${completed.length} of ${DEFAULT_DRILLS.length} · Progress saved locally`
            )}
          </p>
        </div>

        <button
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#322c23] bg-[#161310] hover:bg-white/5 px-3 py-2 text-xs text-stone-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("Сбросить прогресс", "Reset")}
        </button>
      </div>

      <div className="space-y-3">
        {DEFAULT_DRILLS.map((d) => {
          const done = completed.includes(d.id);
          return (
            <button
              key={d.id}
              onClick={() => toggle(d.id)}
              className={`w-full text-left card p-5 flex items-start gap-4 transition-all ${
                done
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "card-hover"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-5 w-5 text-stone-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                      {lang === "ru" ? d.categoryRu : d.categoryEn}
                    </span>
                    <span
                      className={`font-bold text-sm ${
                        done ? "line-through text-stone-400" : "text-stone-100"
                      }`}
                    >
                      {lang === "ru" ? d.titleRu : d.titleEn}
                    </span>
                  </div>
                  <span className="text-xs text-stone-500">
                    {lang === "ru" ? d.durationRu : d.durationEn}
                  </span>
                </div>
                <p className="text-xs text-stone-400 leading-relaxed">
                  {lang === "ru" ? d.descRu : d.descEn}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
