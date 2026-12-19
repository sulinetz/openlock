import { getHero } from "./heroes";

type MechanicTag =
  | "aoe_lockdown"
  | "single_pick"
  | "aoe_burst"
  | "gun_carry"
  | "save_peel"
  | "frontline"
  | "execute"
  | "poke_shred";

interface HeroKitMeta {
  sigRu: string;
  sigEn: string;
  tags: MechanicTag[];
  greedyFarm?: boolean;
}

const KIT: Record<number, HeroKitMeta> = {
  1: {
    // Infernus
    sigRu: "поджог Afterburn и врыв Concussive Combustion",
    sigEn: "Afterburn DoT & Concussive Combustion stun",
    tags: ["gun_carry", "aoe_burst", "poke_shred"],
    greedyFarm: true,
  },
  2: {
    // Seven
    sigRu: "Static Charge и зональный урон Storm Cloud",
    sigEn: "Static Charge stun & Storm Cloud AoE",
    tags: ["aoe_burst", "gun_carry"],
    greedyFarm: true,
  },
  3: {
    // Vindicta
    sigRu: "привязка Stake и снайперское добивание Assassinate",
    sigEn: "Stake tether & Assassinate execute",
    tags: ["execute", "gun_carry"],
    greedyFarm: true,
  },
  4: {
    // Lady Geist
    sigRu: "проклятие Malice и бомбы Essence Bomb",
    sigEn: "Malice amp & Essence Bomb poke",
    tags: ["poke_shred", "aoe_burst"],
  },
  6: {
    // Abrams
    sigRu: "врыв Shoulder Charge и стан в стену",
    sigEn: "Shoulder Charge wall-pin & frontline tanking",
    tags: ["frontline", "single_pick"],
  },
  7: {
    // Wraith
    sigRu: "изоляция ультой Telekinesis и расстрел Full Auto",
    sigEn: "Telekinesis lift & Full Auto shred",
    tags: ["single_pick", "gun_carry"],
    greedyFarm: true,
  },
  8: {
    // McGinnis
    sigRu: "отрезание стеной Spectral Wall и зона турелей",
    sigEn: "Spectral Wall zoning & Mini Turret crossfire",
    tags: ["aoe_lockdown", "gun_carry"],
  },
  10: {
    // Paradox
    sigRu: "остановка Kinetic Carbine и свап Paradoxical Swap",
    sigEn: "Kinetic Carbine freeze & Paradoxical Swap",
    tags: ["single_pick", "poke_shred"],
  },
  11: {
    // Dynamo
    sigRu: "стяжка ультой Singularity и сейв Quantum Entanglement",
    sigEn: "Singularity black hole & Quantum Entanglement save",
    tags: ["aoe_lockdown", "save_peel"],
  },
  12: {
    // Kelvin
    sigRu: "замедление Ice Beam и купол Frozen Shelter",
    sigEn: "Ice Beam slow & Frozen Shelter dome",
    tags: ["aoe_lockdown", "save_peel"],
  },
  13: {
    // Haze
    sigRu: "усыпление Sleep Dagger и ульта Bullet Dance",
    sigEn: "Sleep Dagger setup & Bullet Dance AoE DPS",
    tags: ["gun_carry", "aoe_burst"],
    greedyFarm: true,
  },
  14: {
    // Holliday
    sigRu: "бочки Powder Keg и похищение на Spirit Lasso",
    sigEn: "Powder Keg knockups & Spirit Lasso abduction",
    tags: ["single_pick", "aoe_burst"],
  },
  15: {
    // Bebop
    sigRu: "вытягивание Hook + Sticky Bomb",
    sigEn: "Hook pickoffs + Sticky Bomb burst",
    tags: ["single_pick", "aoe_burst"],
  },
  16: {
    // Calico
    sigRu: "теневой дайв в бэклайн и взрывной прокаст",
    sigEn: "shadow backline dive & close-range burst",
    tags: ["execute", "frontline"],
  },
  17: {
    // Grey Talon
    sigRu: "прострелы Charged Shot и добивание совой Guided Owl",
    sigEn: "Charged Shot poke & Guided Owl global stun/execute",
    tags: ["poke_shred", "execute"],
  },
  18: {
    // Mo & Krill
    sigRu: "подкоп Burrow и долгий захват ультой Combo",
    sigEn: "Burrow engage & long Combo suppression",
    tags: ["frontline", "single_pick"],
  },
  19: {
    // Shiv
    sigRu: "давление во фронтлайне и казнь Killing Blow (<28% HP)",
    sigEn: "frontline brawl & Killing Blow execute",
    tags: ["frontline", "execute"],
  },
  20: {
    // Ivy
    sigRu: "связка Watcher's Covenant (бафф/вампиризм) и десант Air Drop",
    sigEn: "Watcher's Covenant tether buff & Air Drop bomb",
    tags: ["save_peel", "aoe_lockdown"],
  },
  25: {
    // Warden
    sigRu: "клетка Binding Word и прессинг под Last Stand",
    sigEn: "Binding Word root cage & Last Stand frontline push",
    tags: ["frontline", "aoe_lockdown"],
  },
  27: {
    // Yamato
    sigRu: "врыв Flying Strike и неудержимый урон в Shadow Transformation",
    sigEn: "Flying Strike dive & Shadow Transformation brawl",
    tags: ["frontline", "execute"],
    greedyFarm: true,
  },
  31: {
    // Lash
    sigRu: "бросок врагов ультой Death Slam и бурст Ground Strike",
    sigEn: "Death Slam multi-hero throw & Ground Strike slam",
    tags: ["aoe_lockdown", "aoe_burst"],
  },
  35: {
    // Viscous
    sigRu: "сейв союзника в The Cube и контроль шаром Goo Ball",
    sigEn: "The Cube invulnerability save & Goo Ball disruption",
    tags: ["save_peel", "frontline"],
  },
  50: {
    // Pocket
    sigRu: "массовый прокаст Barrage + яд ульты Affliction",
    sigEn: "Barrage amp + Affliction team-wide DoT",
    tags: ["aoe_burst", "poke_shred"],
  },
  52: {
    // Mirage
    sigRu: "подброс Tornado, метки Djinn's Mark и глобальный Traveler",
    sigEn: "Tornado lift, Djinn's Mark poke & global Traveler",
    tags: ["single_pick", "gun_carry"],
    greedyFarm: true,
  },
  58: {
    // Vyper
    sigRu: "бешеный пулевой ДПС в скольжении и окаменение ультой",
    sigEn: "slide gun shred & petrify ultimate",
    tags: ["gun_carry", "single_pick"],
    greedyFarm: true,
  },
  60: {
    // Sinclair
    sigRu: "превращение в кроликов Rabbit Hex и кража вражеских ультимейтов",
    sigEn: "Rabbit Hex AoE polymorph & stolen enemy ultimates",
    tags: ["aoe_lockdown", "poke_shred"],
  },
  63: {
    // Mina
    sigRu: "гибридный просад Love Bites и рой мышей Nox Nostra",
    sigEn: "Love Bites spirit-on-hit shred & Nox Nostra swarm",
    tags: ["poke_shred", "aoe_burst"],
  },
  64: {
    // Drifter
    sigRu: "охота по кровотечению Stalker's Mark и ослепление Eternal Night",
    sigEn: "Stalker's Mark bleed & Eternal Night darkness",
    tags: ["execute", "aoe_lockdown"],
  },
  65: {
    // Venator
    sigRu: "капканы Snap Trap и расстрел кольями Ira Domini",
    sigEn: "Hex-Lined Snap Trap root & Ira Domini crossbow stakes",
    tags: ["single_pick", "gun_carry"],
    greedyFarm: true,
  },
  66: {
    // Victor
    sigRu: "танкование через Pain Battery + перерождение Shocking Reanimation",
    sigEn: "Pain Battery frontline soak & Shocking Reanimation revive",
    tags: ["frontline", "aoe_burst"],
  },
  67: {
    // Paige
    sigRu: "барьер с бонусом к оружию Plot Armor и волна Rallying Charge",
    sigEn: "Plot Armor weapon-buff barrier & Rallying Charge",
    tags: ["save_peel", "aoe_lockdown"],
  },
  69: {
    // The Doorman
    sigRu: "порталы Doorway, зацеп Luggage Cart и изоляция Hotel Guest",
    sigEn: "Doorway portals, Luggage Cart pull & Hotel Guest banish",
    tags: ["single_pick", "save_peel"],
  },
  72: {
    // Billy
    sigRu: "подброс Rising Ram и стяжка цепями Chain Gang (блок эскейпов)",
    sigEn: "Rising Ram knockup & Chain Gang movement-lock tether",
    tags: ["frontline", "aoe_lockdown"],
  },
  76: {
    // Graves
    sigRu: "кража статов и резистов Essence Theft + рут Grasping Hands",
    sigEn: "Essence Theft resist/damage drain & Grasping Hands",
    tags: ["poke_shred", "frontline"],
  },
  77: {
    // Apollo
    sigRu: "парирование Riposte и пронзающий разрез Itani Lo Sahn",
    sigEn: "Riposte deflect & Itani Lo Sahn stun-slash",
    tags: ["execute", "single_pick"],
  },
  78: {
    // Deadman Danny
    sigRu: "срез пулевой брони Jettison Fuel и захват Close The Deal",
    sigEn: "Jettison Fuel bullet-resist shred & Close The Deal grab",
    tags: ["poke_shred", "single_pick"],
  },
  79: {
    // Rem
    sigRu: "сейв/бафф Tag Along и усыпление сквозь стены Naptime",
    sigEn: "Tag Along ally buff & wall-piercing Naptime sleep",
    tags: ["save_peel", "aoe_lockdown"],
  },
  80: {
    // Silver
    sigRu: "сетка без эскейпов Entangling Bola и пулемётный Slam Fire",
    sigEn: "Entangling Bola root & Slam Fire burst",
    tags: ["single_pick", "gun_carry"],
    greedyFarm: true,
  },
  81: {
    // Celeste
    sigRu: "ослепление Light Eater и лучи Radiant Daggers",
    sigEn: "Light Eater blind & Radiant Daggers AoE burst",
    tags: ["aoe_burst", "save_peel"],
  },
  84: {
    // Rat King
    sigRu: "фронтлайн под Royal Pestments и командное знамя Rule, Ratannia!",
    sigEn: "Royal Pestments tanking & Rule, Ratannia! team buff banner",
    tags: ["frontline", "save_peel"],
  },
  85: {
    // Solomon
    sigRu: "барьер со стаминой Kingside Knight и зонинг ладьями Rook Battery",
    sigEn: "Kingside Knight stamina/barrier & Rook Battery zoning",
    tags: ["save_peel", "aoe_lockdown"],
  },
  86: {
    // Violet
    sigRu: "ускорение Flow State и купол без вижена Abstract Landscape",
    sigEn: "Flow State speed trail & Abstract Landscape vision-denial dome",
    tags: ["aoe_lockdown", "poke_shred"],
  },
  87: {
    // Nurse Harrow
    sigRu: "мощный отхил шприцами Healing Needles и страх Lurking Terrors",
    sigEn: "Healing Needles sustain & Lurking Terrors AoE",
    tags: ["save_peel", "aoe_lockdown"],
  },
  88: {
    // Baba
    sigRu: "стакающееся замедление Feed The Birds и зональный чай Baba's Brew",
    sigEn: "Feed The Birds stacking slow/stun & Baba's Brew AoE zones",
    tags: ["aoe_lockdown", "poke_shred"],
  },
};

export interface SynergyExplanation {
  tagRu: string;
  tagEn: string;
  reasonRu: string;
  reasonEn: string;
}

export function explainHeroSynergy(
  heroId1: number,
  heroId2: number,
  isPositive: boolean
): SynergyExplanation {
  const h1 = getHero(heroId1);
  const h2 = getHero(heroId2);
  const k1 = KIT[heroId1] ?? {
    sigRu: "ключевые способности",
    sigEn: "signature abilities",
    tags: ["gun_carry"],
  };
  const k2 = KIT[heroId2] ?? {
    sigRu: "ключевые способности",
    sigEn: "signature abilities",
    tags: ["gun_carry"],
  };

  const has = (k: HeroKitMeta, t: MechanicTag) => k.tags.includes(t);

  if (!isPositive) {
    if (k1.greedyFarm && k2.greedyFarm) {
      return {
        tagRu: "⚠️ Конфликт фарма",
        tagEn: "⚠️ Greedy Farm Overlap",
        reasonRu: `${h1.name} и ${h2.name} оба требуют много душ и времени на разгон без надёжного фронтлайна и сейва — агрессивное дуо легко давит их на ранней линии.`,
        reasonEn: `Both ${h1.name} and ${h2.name} compete for farm with no frontline peel or reliable setup, making them vulnerable to early lane pressure.`,
      };
    }
    if (
      (has(k1, "frontline") && has(k2, "execute")) ||
      (has(k2, "frontline") && has(k1, "execute"))
    ) {
      return {
        tagRu: "⚠️ Разный темп боя",
        tagEn: "⚠️ Desynced Range",
        reasonRu: `Разрыв по дистанции: один герой хочет глубоко врываться в упор, а второй играет издалека и не успевает поддержать дайв или спасти при фокусе.`,
        reasonEn: `Mismatched engagement ranges: one dives deep into melee while the other plays far back without instant peel or follow-up.`,
      };
    }
    return {
      tagRu: "⚠️ Нехватка бурста / комбо",
      tagEn: "⚠️ Weak Kill Setup",
      reasonRu: `Способности ${h1.name} (${k1.sigRu}) и ${h2.name} (${k2.sigRu}) слабо комбинируются между собой — трудно гарантированно закрывать фраги до эскейпа врага.`,
      reasonEn: `${h1.name} (${k1.sigEn}) and ${h2.name} (${k2.sigEn}) lack a clean lockdown-to-burst chain, letting enemies escape trades alive.`,
    };
  }

  // Positive Synergy Pattern 1: AoE Lockdown + AoE Burst / Gun Carry
  if (
    (has(k1, "aoe_lockdown") && (has(k2, "aoe_burst") || has(k2, "gun_carry"))) ||
    (has(k2, "aoe_lockdown") && (has(k1, "aoe_burst") || has(k1, "gun_carry")))
  ) {
    const setter = has(k1, "aoe_lockdown") ? { h: h1, k: k1 } : { h: h2, k: k2 };
    const dealer = setter.h.id === h1.id ? { h: h2, k: k2 } : { h: h1, k: k1 };
    return {
      tagRu: "🎯 Контроль + Ульта",
      tagEn: "🎯 AoE Setup + Wipe",
      reasonRu: `${setter.h.name} фиксирует врагов через ${setter.k.sigRu}, гарантируя ${dealer.h.name} идеальную реализацию урона (${dealer.k.sigRu}) без шанса увернуться.`,
      reasonEn: `${setter.h.name} locks targets in place with ${setter.k.sigEn}, setting up ${dealer.h.name}'s full ${dealer.k.sigEn} damage.`,
    };
  }

  // Positive Synergy Pattern 2: Save / Peel Support + Hypercarry / Frontline
  if (has(k1, "save_peel") || has(k2, "save_peel")) {
    const sup = has(k1, "save_peel") ? { h: h1, k: k1 } : { h: h2, k: k2 };
    const core = sup.h.id === h1.id ? { h: h2, k: k2 } : { h: h1, k: k1 };
    return {
      tagRu: "🛡️ Сейв + Разгон керри",
      tagEn: "🛡️ Peel + Hypercarry",
      reasonRu: `${sup.h.name} прикрывает и усиливает через ${sup.k.sigRu}, позволяя ${core.h.name} агрессивно реализовать ${core.k.sigRu} и выживать под фокусом.`,
      reasonEn: `${sup.h.name} enables and protects via ${sup.k.sigEn}, letting ${core.h.name} play aggressively around ${core.k.sigEn}.`,
    };
  }

  // Positive Synergy Pattern 3: Single-Target Pick / Hook / Grab + Burst / Carry
  if (has(k1, "single_pick") || has(k2, "single_pick")) {
    const catcher = has(k1, "single_pick") ? { h: h1, k: k1 } : { h: h2, k: k2 };
    const killer = catcher.h.id === h1.id ? { h: h2, k: k2 } : { h: h1, k: k1 };
    return {
      tagRu: "🪝 Зацеп + Ваншот",
      tagEn: "🪝 Pickoff + Burst",
      reasonRu: `Точечный зацеп ${catcher.h.name} (${catcher.k.sigRu}) мгновенно стирает любую цель под взрывной фокус ${killer.h.name} (${killer.k.sigRu}).`,
      reasonEn: `${catcher.h.name}'s pickoff (${catcher.k.sigEn}) guarantees instant 2v1 deletes with ${killer.h.name}'s ${killer.k.sigEn}.`,
    };
  }

  // Positive Synergy Pattern 4: Poke / Armor Shred + Execute
  if (
    (has(k1, "poke_shred") && has(k2, "execute")) ||
    (has(k2, "poke_shred") && has(k1, "execute"))
  ) {
    const poker = has(k1, "poke_shred") ? { h: h1, k: k1 } : { h: h2, k: k2 };
    const exec = poker.h.id === h1.id ? { h: h2, k: k2 } : { h: h1, k: k1 };
    return {
      tagRu: "🩸 Просад + Добивание",
      tagEn: "🩸 Shred + Execute",
      reasonRu: `${poker.h.name} быстро просаживает HP и резисты (${poker.k.sigRu}), выводя врагов ровно в порог казни для ${exec.h.name} (${exec.k.sigRu}).`,
      reasonEn: `${poker.h.name} shreds HP and resists (${poker.k.sigEn}), dropping enemies straight into ${exec.h.name}'s execute threshold (${exec.k.sigEn}).`,
    };
  }

  // Default Frontline + Damage synergy
  return {
    tagRu: "⚔️ Давление и урон",
    tagEn: "⚔️ Tempo & Pressure",
    reasonRu: `${h1.name} (${k1.sigRu}) забирает пространство и внимание врагов, открывая ${h2.name} комфортные углы под ${k2.sigRu}.`,
    reasonEn: `${h1.name} (${k1.sigEn}) creates space and absorbs pressure so ${h2.name} can freely land ${k2.sigEn}.`,
  };
}
