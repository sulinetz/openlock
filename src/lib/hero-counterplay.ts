export interface HeroCounterplayGuide {
  shortTipRu: string;
  shortTipEn: string;
  tipsRu: [string, string, string];
  tipsEn: [string, string, string];
  counterItems: string[];
}

export const HERO_COUNTERPLAY: Record<number, HeroCounterplayGuide> = {
  1: {
    // Infernus
    shortTipRu: "Сбрасывай стаки поджога Afterburn за укрытием и покупай антихил + Debuff Remover.",
    shortTipEn: "Break line of sight before Afterburn ignites and buy Anti-Heal + Debuff Remover.",
    tipsRu: [
      "Не давай ему настрелять полную шкалу Afterburn — уходи за колонну/угол на 2–3 секунды, чтобы стаки спали.",
      "Когда он бежит в Flame Dash, не преследуй по огненному следу (он режет реген и наносит огромный Spirit-урон).",
      "При зарядке ульты Concussive Combustion разрывай дистанцию дэшем или жми Debuff Remover / Ethereal Shift.",
    ],
    tipsEn: [
      "Break line-of-sight before Afterburn fills up so the burn meter decays without igniting.",
      "Never chase directly through his Flame Dash fire trail — step sideways first.",
      "Dash out of Concussive Combustion radius when you hear the charge-up and cut his lifesteal with Anti-Heal.",
    ],
    counterItems: ["Debuff Remover", "Healbane", "Spirit Armor"],
  },
  2: {
    // Seven
    shortTipRu: "Не дерись в узких проходах под Storm Cloud; сбивай или прячься от ульты за стенами.",
    shortTipEn: "Break line-of-sight against Storm Cloud and interrupt or Knockdown his channeled ultimate.",
    tipsRu: [
      "При получении Static Charge (стан через задержку) отойди от союзников, чтобы не застанить всю команду.",
      "Storm Cloud не бьёт сквозь стены и крыши — сразу уходи за любой угол, а не пытайся перестрелять его в открытую.",
      "Knockdown или любой тяжёлый стан мгновенно сбивает его ультимейт в тимфайте.",
    ],
    tipsEn: [
      "Spread away from teammates when tagged by Static Charge so the delayed stun doesn't hit multiple allies.",
      "Storm Cloud requires line-of-sight — duck behind any wall or pillar immediately.",
      "Buy Knockdown to interrupt Storm Cloud early in teamfights.",
    ],
    counterItems: ["Knockdown", "Spirit Armor", "Debuff Reducer"],
  },
  3: {
    // Vindicta
    shortTipRu: "Не стой на линии с <50% HP (Assassinate добивает издалека); сбивай полёт через Knockdown.",
    shortTipEn: "Never linger below 50% HP in open sightlines; drop her out of Flight with Knockdown.",
    tipsRu: [
      "При HP ниже 50% не выходи на открытые участки — ульта Assassinate наносит огромный бонусный урон по раненым.",
      "Knockdown сбивает её из Flight прямо на землю, лишая позиции и мобильности.",
      "Выходи из радиуса привязки Stake рывком до приземления кола или снимай привязку через Debuff Remover.",
    ],
    tipsEn: [
      "Heal up or play tight cover below 50% HP so Assassinate cannot execute you for bonus souls.",
      "Use Knockdown as soon as she activates Flight to drop her into your team's range.",
      "Debuff Remover cleanses her Stake tether and Crow Familiar bleed.",
    ],
    counterItems: ["Knockdown", "Bullet Armor", "Debuff Remover"],
  },
  4: {
    // Lady Geist
    shortTipRu: "Не подходи к ней вплотную на лоу-HP из-за Soul Exchange (свап здоровья) и режь её сустейн.",
    shortTipEn: "Keep distance when she is low HP to deny Soul Exchange, and buy Anti-Heal + Spirit Armor.",
    tipsRu: [
      "Главная ловушка — подойти добить её в мили на лоу-HP: ульта Soul Exchange мгновенно поменяет ваши полоски здоровья местами!",
      "Добивай раненую Geist строго со средней дистанции или под Silencer / станом.",
      "Уклоняйся от центра Essence Bomb (оставляет токсичную лужу) и сбрасывай стаки Malice за укрытием.",
    ],
    tipsEn: [
      "Never walk into close range when Lady Geist is low HP — she wants to flip the fight with Soul Exchange.",
      "Finish her from mid-range or chain-stun / silence her before she can cast ultimate.",
      "Dodge Essence Bomb pools and stack Spirit Armor + Healbane.",
    ],
    counterItems: ["Spirit Armor", "Healbane", "Silence Glyph"],
  },
  6: {
    // Abrams
    shortTipRu: "Жми Parry (F) под его заряженный удар после чарджа и обязательно покупай Anti-Heal.",
    shortTipEn: "Parry (F) his post-charge heavy melee and cut his regeneration with Decay / Healbane.",
    tipsRu: [
      "После Shoulder Charge в стену или вблизи Abrams почти всегда даёт Heavy Melee — вовремя нажатый Parry (F) оглушит его надолго.",
      "Без антихила (Decay, Healbane, Toxic Bullets) его пассивка и Siphon Life позволяют ему танковать троих.",
      "При его взлёте в Seismic Impact делай дэш-джамп в сторону в момент пикирования.",
    ],
    tipsEn: [
      "Bait and Parry (F) his heavy melee punch — one successful parry leaves him wide open to burst.",
      "Always build Decay, Healbane, or Toxic Bullets to shut down Infernal Resilience and Siphon Life.",
      "Save 1 stamina bar to dash out of Seismic Impact's landing circle.",
    ],
    counterItems: ["Decay", "Healbane", "Toxic Bullets"],
  },
  7: {
    // Wraith
    shortTipRu: "Не гуляй в одиночку на сайд-линиях; против ульты Telekinesis спасают Unstoppable / Metal Skin.",
    shortTipEn: "Avoid solo overextending; counter Telekinesis + Full Auto burst with Metal Skin or Return Fire.",
    tipsRu: [
      "Wraith — сильнейший дуэлянт 1v1: не фарми глубоко без вижена, иначе связка Telekinesis + Full Auto убьёт за секунду.",
      "Видишь летящий снаряд ульты Telekinesis — уходи за угол или прожимай Unstoppable / Ethereal Shift до попадания.",
      "Metal Skin и Return Fire полностью ломают её урон под Full Auto.",
    ],
    tipsEn: [
      "Stick near an ally when pushing side lanes — Wraith thrives on isolated 1v1 picks.",
      "Counter her Full Auto burst window with Metal Skin or Return Fire.",
      "Debuff Reducer or Ethereal Shift helps survive her Telekinesis lift.",
    ],
    counterItems: ["Metal Skin", "Return Fire", "Bullet Armor"],
  },
  8: {
    // McGinnis
    shortTipRu: "Ломай турели сразу с дальней дистанции и обходи Spectral Wall с фланга.",
    shortTipEn: "Clear Mini Turrets immediately from range and flank around Spectral Wall.",
    tipsRu: [
      "Не дерись внутри гнезда её турелей — они накладывают замедление и быстро съедают HP в затяжном файте.",
      "Следи за Spectral Wall в узких коридорах: она может отрезать тебя от команды и оглушить.",
      "В ульте Heavy Barrage у неё слепая зона вплотную — врывайся в мили или уходи под крышу.",
    ],
    tipsEn: [
      "Shoot down Mini Turrets from outside their range before committing to an objective fight.",
      "Bait Spectral Wall before dashing forward so you don't get walled off from your team.",
      "Dive directly onto her during Heavy Barrage — her minimum range makes point-blank hits awkward.",
    ],
    counterItems: ["Bullet Armor", "Healbane", "Monster Rounds"],
  },
  10: {
    // Paradox
    shortTipRu: "Уворачивайся от Kinetic Carbine рывком за укрытие и не стой перед её Time Wall.",
    shortTipEn: "Play cover when you hear Kinetic Carbine charged and reposition allies after Paradoxical Swap.",
    tipsRu: [
      "Характерный звук заряженного Kinetic Carbine означает, что следующий выстрел остановит тебя во времени (под гарантированный Paradoxical Swap).",
      "Если союзника свапнули через Time Wall, сразу давай контроль или щит (Rescue Beam), чтобы враги не сфокусили его.",
      "Debuff Reducer уменьшает длительность остановки времени и немоты от стены.",
    ],
    tipsEn: [
      "Listen for the Kinetic Carbine charge audio cue and hide behind cover until it expires.",
      "Never chase directly through her Time Wall — it chunks % max HP and silences at higher tiers.",
      "Rescue Beam or Reactive Barrier saves teammates caught by Paradoxical Swap.",
    ],
    counterItems: ["Reactive Barrier", "Debuff Reducer", "Spirit Armor"],
  },
  11: {
    // Dynamo
    shortTipRu: "Никогда не кучкуйтесь впятером в одной точке — держи стан/Knockdown наготове под Singularity.",
    shortTipEn: "Never clump together in choke points; keep an interrupt outside Singularity radius.",
    tipsRu: [
      "Главное правило против Dynamo: держите дистанцию друг от друга перед заходом на Mid-Boss или базу.",
      "Один игрок со станом / Knockdown должен всегда стоять чуть поодаль, чтобы мгновенно сбить Singularity.",
      "Его Kinetic Pulse бьёт по земле вперёд — перепрыгивай волну двойным прыжком.",
    ],
    tipsEn: [
      "Spread your formation around Mid-Boss and walkers so Singularity cannot catch 3+ players.",
      "Keep one ranged stunner or Knockdown carrier positioned outside his blink range to cancel his ult.",
      "Double-jump over Kinetic Pulse shockwaves in lane.",
    ],
    counterItems: ["Unstoppable", "Knockdown", "Healbane"],
  },
  12: {
    // Kelvin
    shortTipRu: "Не заходи в узкие проходы против Ice Beam и не бей друг друга в тесном куполе Frozen Shelter.",
    shortTipEn: "Keep dash stamina vs Ice Beam and buy Anti-Heal against Frozen Shelter.",
    tipsRu: [
      "Ice Beam и Frost Grenade сильно замедляют и режут скорострельность — не вступай в размен по стрельбе под лучом.",
      "Следи за его ледяной дорожкой Ice Path над головой: он часто залетает за спину и закрывает в купол Frozen Shelter.",
      "Купол Frozen Shelter мощно хилит Kelvin и его союзников — покупай Healbane / Decay.",
    ],
    tipsEn: [
      "Save stamina to break free before Ice Beam ramps to near-root slow.",
      "Watch the sky for Ice Path flanks so he doesn't isolate your backline inside Frozen Shelter.",
      "Build Anti-Heal to cut the massive regeneration inside his dome.",
    ],
    counterItems: ["Healbane", "Spirit Armor", "Debuff Reducer"],
  },
  13: {
    // Haze
    shortTipRu: "Покупай Metal Skin / Return Fire против Bullet Dance и не ходи один без вижена.",
    shortTipEn: "Counter Bullet Dance with Metal Skin or Return Fire and avoid solo farming without vision.",
    tipsRu: [
      "Haze охотится из инвиза (Smoke Bomb) через Sleep Dagger — на поздних минутах не пушь сайд-линию в одиночку.",
      "Не перестреливайся с ней затяжно на одном месте: пассивка Fixation разгоняет её урон с каждой пулей.",
      "Когда она жмёт Bullet Dance, сразу включай Metal Skin / Return Fire или выходи за угол одним дэш-джампом.",
    ],
    tipsEn: [
      "Group up in mid/late game so she cannot get free Smoke Bomb → Sleep Dagger solo assassinations.",
      "Reset fights before Fixation stacks reach max — short burst trades beat extended gunfights.",
      "Pop Metal Skin or Return Fire during Bullet Dance, or dash around a corner immediately.",
    ],
    counterItems: ["Metal Skin", "Return Fire", "Bullet Armor"],
  },
  14: {
    // Holliday
    shortTipRu: "Следи за отскоками с Bounce Pad и снимай привязку Spirit Lasso контролем по ней.",
    shortTipEn: "Watch high angles for Powder Keg drops and stun Holliday during Spirit Lasso.",
    tipsRu: [
      "На лайне держи дистанцию от её бочек Powder Keg — она взрывает их выстрелом на подкидывание.",
      "Её Crack Shot даёт огромный бурст по голове раз в несколько секунд — торгуй с ней только пока пассивка на КД.",
      "Когда она утаскивает союзника на Spirit Lasso, фокусируй и стань саму Holliday (Knockdown / стан).",
    ],
    tipsEn: [
      "Shoot or stay clear of Powder Kegs in lane and watch vertical angles when she uses Bounce Pad.",
      "Trade aggressively right after she expends her Crack Shot headshot cooldown.",
      "Use Knockdown or Reactive Barrier to punish Spirit Lasso abductions.",
    ],
    counterItems: ["Reactive Barrier", "Bullet Armor", "Knockdown"],
  },
  15: {
    // Bebop
    shortTipRu: "Стой за крипами против Хука и покупай Debuff Remover, чтобы снимать Sticky Bomb!",
    shortTipEn: "Keep lane creeps between you and Hook; cleanse Sticky Bomb completely with Debuff Remover.",
    tipsRu: [
      "Debuff Remover полностью снимает повешенную на тебя Sticky Bomb до взрыва, не давая ему копить бесконечные стаки урона!",
      "На ранней стадии Reactive Barrier автоматически выдаёт огромный щит при попадании его Hook.",
      "В ульте Hyper Beam у него медленный поворот — забегай ему за спину или сбивай луч через Knockdown.",
    ],
    tipsEn: [
      "Debuff Remover completely strips Sticky Bomb before detonation — his #1 hard counter item!",
      "Reactive Barrier triggers automatically off Hook in early/mid game, saving you from his combo.",
      "Get close and circle around him or drop Knockdown during Hyper Beam.",
    ],
    counterItems: ["Debuff Remover", "Reactive Barrier", "Knockdown"],
  },
  16: {
    // Calico
    shortTipRu: "Следи за её теневыми врывами в бэклайн и режь её вампиризм/отхил.",
    shortTipEn: "Track her flank angles, punish after she exits invulnerability, and build Anti-Heal.",
    tipsRu: [
      "Calico живёт за счёт быстрого врыва и неуязвимости в ульте — не сливай все кнопки в её неуязвимость, дождись выхода.",
      "Держи саппортов и снайперов ближе к команде, чтобы она не вырезала бэклайн за один прокаст.",
      "Антихил и замедление (Slowing Hex) не дают ей безнаказанно выходить из драки.",
    ],
    tipsEn: [
      "Hold your main CC until she comes out of her shadow/ultimate escape window.",
      "Slowing Hex locks down her dash combos so she cannot weave out after diving.",
      "Stack Spirit Armor and Healbane to survive her close-range burst and cut her sustain.",
    ],
    counterItems: ["Slowing Hex", "Spirit Armor", "Healbane"],
  },
  17: {
    // Grey Talon
    shortTipRu: "Уворачивайся за стены от Charged Shot и сбивай сову Guided Owl / полёт укрытиями.",
    shortTipEn: "Play corners against Charged Shot and duck indoors when you hear Guided Owl.",
    tipsRu: [
      "На лайне его Charged Shot имеет широкий хитбокс — слушай звук натяжения лука и делай шаг за колонну.",
      "Смотри под ноги в проходах на предмет его ловушек Immobilizing Trap.",
      "При звуке ульты Guided Owl (крик совы) немедленно заходи под крышу/в здание, особенно если у тебя мало HP.",
    ],
    tipsEn: [
      "Listen for Charged Shot bow draw in lane and peek from the opposite side of cover.",
      "Duck inside buildings or tight doorways as soon as you hear the Guided Owl screech.",
      "Use Knockdown when he floats up in Rain of Arrows.",
    ],
    counterItems: ["Spirit Armor", "Knockdown", "Debuff Reducer"],
  },
  18: {
    // Mo & Krill
    shortTipRu: "Помогай союзнику под ультой Combo (фокус по Mo & Krill) и бери Reactive Barrier / Anti-Heal.",
    shortTipEn: "Stun or burst Mo & Krill when he locks an ally in Combo, and build Anti-Heal + Reactive Barrier.",
    tipsRu: [
      "Не гуляй в одиночку рядом с вражеской половиной: из Burrow он быстро догоняет и держит в ульте Combo под приход команды.",
      "Во время Combo сам Mo & Krill стоит на месте — сразу давай по нему стан/Knockdown или заливай уроном.",
      "Против его дизарма Sand Blast и отхила Scorn отлично работают Debuff Remover и Healbane.",
    ],
    tipsEn: [
      "Never overextend solo — Burrow into Combo guarantees a pick if an enemy teammate is nearby.",
      "Interrupt Combo immediately with Knockdown or hard CC on Mo & Krill.",
      "Build Healbane/Decay against Scorn sustain and Debuff Remover vs Sand Blast disarm.",
    ],
    counterItems: ["Reactive Barrier", "Healbane", "Knockdown"],
  },
  19: {
    // Shiv
    shortTipRu: "Не дерись с ним при полной шкале Rage и не оставайся ниже 28% HP (ульта Killing Blow казнит мгновенно)!",
    shortTipEn: "Kite out his Rage bar, build Anti-Heal vs Bloodletting, and retreat before 28% HP execute range!",
    tipsRu: [
      "Никогда не стой в драке с <30% HP рядом с Shiv: ульта Killing Blow мгновенно казнит цель и сбрасывает себе перезарядку!",
      "Его Bloodletting откладывает часть получаемого урона — дожимай его антихилом (Decay / Healbane), чтобы он не отхилил отложенный урон.",
      "Когда у него горит полная шкала Rage, кайти его 10 секунд без файта, пока ярость не спадёт.",
    ],
    tipsEn: [
      "Respect the ~25–28% HP threshold — Killing Blow executes instantly and resets on kill!",
      "Anti-Heal (Decay, Healbane, Toxic Bullets) is mandatory to stop him healing back Bloodletting delayed damage.",
      "Disengage when his Rage meter is full and force him to fight cold.",
    ],
    counterItems: ["Decay", "Healbane", "Debuff Remover"],
  },
  20: {
    // Ivy
    shortTipRu: "Разбивай Kudzu Bomb выходом из лужи и сбивай/ограничивай её спасение через Silence.",
    shortTipEn: "Step out of Kudzu Bomb zones fast and use Silence / Knockdown to stop Air Drop saves.",
    tipsRu: [
      "Не стой в кустах Kudzu Bomb — на поздних минутах они занимают огромную площадь и наносят сильный периодический Spirit-урон.",
      "Помни про её неуязвимость в Stone Form: не отдавай важные ультимейты, пока у неё не выбита статуя.",
      "Её связка Watcher's Covenant передаёт отхил и скорострельность керри — режь их через Healbane / Toxic Bullets.",
    ],
    tipsEn: [
      "Reposition out of Kudzu Bomb immediately rather than tanking ticks during fights.",
      "Bait Stone Form before committing long-cooldown abilities.",
      "Build Anti-Heal to cut Watcher's Covenant shared lifesteal on her carry partner.",
    ],
    counterItems: ["Healbane", "Silence Glyph", "Bullet Armor"],
  },
  25: {
    // Warden
    shortTipRu: "Сохраняй выносливость (stamina), чтобы выпрыгнуть из клетки Binding Word, и кайти его ульту Last Stand.",
    shortTipEn: "Save 1–2 stamina bars to dash out of Binding Word and kite away during Last Stand.",
    tipsRu: [
      "Его Alchemical Flask отнимает полоску выносливости, чтобы ты не успел выйти из клетки Binding Word — всегда держи запас стамины!",
      "Debuff Remover мгновенно снимает захват Binding Word ещё до срабатывания клетки.",
      "Когда он заряжает и включает ульту Last Stand, НЕ дерись с ним в упоре — просто разорви дистанцию на время действия ульты (он хилится от задетых героев).",
    ],
    tipsEn: [
      "Always keep at least 1 stamina bar in reserve against Warden so Binding Word never roots you.",
      "Debuff Remover cleanses Binding Word tether before the cage snaps shut.",
      "Run away when he channels Last Stand — fighting inside his cone feeds him massive lifesteal.",
    ],
    counterItems: ["Debuff Remover", "Healbane", "Slowing Hex"],
  },
  27: {
    // Yamato
    shortTipRu: "Не сливай урон и контроль во время её ульты Shadow Transformation (она неуязвима к контролю) — просто кайти!",
    shortTipEn: "Kite out Shadow Transformation instead of brawling into it, and cut her Crimson Slash heal.",
    tipsRu: [
      "На лайне её заряженный Power Slash бьёт сквозь укрытия на средней дистанции — уходи вбок рывком в последний момент зарядки.",
      "Во время ульты Shadow Transformation она невосприимчива к станам и не может умереть (на Т3) — разбегайтесь и ждите окончания ульты!",
      "Silence Glyph и Slowing Hex до нажатия ульты не дают ей прилететь крюком Flying Strike и спастись.",
    ],
    tipsEn: [
      "Sidestep Power Slash right at the end of her sword charge audio cue.",
      "Never dump cooldowns into active Shadow Transformation — kite away on ziplines/rooftops until it ends.",
      "Apply Silence or Anti-Heal to punish her dive before she pops ultimate.",
    ],
    counterItems: ["Silence Glyph", "Healbane", "Spirit Armor"],
  },
  31: {
    // Lash
    shortTipRu: "Смотри на крыши и небо перед файтом! Прячься под потолки/арки от его ульты Death Slam.",
    shortTipEn: "Watch high rooftops and duck under roofs/doorways when you hear the Death Slam bell.",
    tipsRu: [
      "Урон Ground Strike зависит от высоты падения Lash — не давай ему бесплатно прыгать с высоких крыш на центр линии.",
      "При звуке колокола ульты Death Slam у тебя ~1–1.5 сек, чтобы заскочить под крышу, мост или за стену (разрыв линии обзора срывает захват!).",
      "Counterspell / Ethereal Shift / Unstoppable или быстрый Knockdown по висящему в воздухе Lash полностью ломают его инициацию.",
    ],
    tipsEn: [
      "Track high rooftops — Lash scales Ground Strike damage with drop height.",
      "Break line-of-sight under any bridge, doorway, or pillar the instant you hear the Death Slam bell!",
      "Use Knockdown, Slowing Hex, or Spirit Armor to shut down his aerial dives.",
    ],
    counterItems: ["Knockdown", "Slowing Hex", "Spirit Armor"],
  },
  35: {
    // Viscous
    shortTipRu: "Береги стамину от подкидывания Puddle Punch и уворачивайся от шара Goo Ball за углы и возвышенности.",
    shortTipEn: "Stand on high ground/ledges against Goo Ball and bait The Cube before using burst.",
    tipsRu: [
      "Puddle Punch бьёт от любой стены или пола — не прижимайся вплотную к стенам на лоу-HP.",
      "Когда он катится в ульте Goo Ball, запрыгивай на ящики, лестницы или зиплайн — шару трудно поворачивать на перепадах высот.",
      "Помни, что The Cube спасает любого союзника от бурста и снимает дебаффы — вымани куб перед главными кнопками.",
    ],
    tipsEn: [
      "Stay away from flat walls in lane where Puddle Punch easily launches you.",
      "Climb onto ledges, boxes, or stairs when he rolls at you in Goo Ball.",
      "Wait out The Cube invulnerability before committing execute ultimates.",
    ],
    counterItems: ["Spirit Armor", "Healbane", "Reactive Barrier"],
  },
  50: {
    // Pocket
    shortTipRu: "Лови его через Silence / Slowing Hex сразу после выхода из чемодана и снимай яд Affliction через Debuff Remover!",
    shortTipEn: "Cleanse Affliction DoT with Debuff Remover and lock Pocket down with Silence/Slowing Hex.",
    tipsRu: [
      "Ульта Affliction вешает сильнейший периодический урон на всю команду (но не добивает до 0) — Debuff Remover полностью снимает её с тебя!",
      "Следи за летящим плащом Flying Cloak: Pocket часто телепортируется в него для побега после прокаста чемодана Enchanter's Satchel.",
      "Silence Glyph или Slowing Hex не дают ему спрятаться в чемодан и телепортироваться — без кнопок он очень тонкий.",
    ],
    tipsEn: [
      "Debuff Remover completely cleanses Pocket's Affliction ultimate DoT!",
      "Watch where Flying Cloak travels so you can punish the teleport exit rather than chasing Pocket's body.",
      "Silence Glyph or Slowing Hex leaves Pocket extremely fragile with no Satchel/Cloak escape.",
    ],
    counterItems: ["Debuff Remover", "Silence Glyph", "Spirit Armor"],
  },
  52: {
    // Mirage
    shortTipRu: "Сбрасывай стаки Djinn's Mark за укрытием, уворачивайся вбок от Tornado и помни про глобальный телепорт Traveler!",
    shortTipEn: "Let Djinn's Mark stacks expire behind cover and respect his global Traveler teleport.",
    tipsRu: [
      "На лайне не давай ему разгонять множитель Djinn's Mark до х8/x12 — прячься на пару секунд, пока метка не взорвётся слабым тиком.",
      "Tornado даёт ему уклонение от пуль сразу после выхода — не разряжай весь магазин в него в первые 2–3 секунды после торнадо.",
      "Всегда учитывай его глобальный ультимейт Traveler: дуэль 1v1 в любой момент может превратиться в 1v2!",
    ],
    tipsEn: [
      "Play cover early to force low-multiplier Djinn's Mark pops instead of letting him stack to max.",
      "Hold heavy gun cooldowns right after Tornado ends while his bullet evasion buff is active.",
      "Respect Traveler global presence whenever pushing deep on side lanes.",
    ],
    counterItems: ["Debuff Remover", "Bullet Armor", "Spirit Armor"],
  },
  58: {
    // Vyper
    shortTipRu: "Сбивай ей скольжение (Slide) замедлениями и покупай Bullet Armor / Metal Skin против её бешеного ДПС в упоре.",
    shortTipEn: "Punish her close-range slide DPS with Metal Skin, Return Fire, and movement slows.",
    tipsRu: [
      "У Vyper бесконечный боезапас во время скольжения (Slide) и колоссальный пулевой ДПС вблизи — держи дистанцию и дерись на возвышенностях!",
      "Любое замедление движения / Slowing Hex резко ломает её длину скольжения и мобильность.",
      "Её ульта превращает цель в камень (окаменение защищает и от части бурста, но станит) — Metal Skin и Return Fire не дают ей расстрелять тебя.",
    ],
    tipsEn: [
      "Fight from elevated positions where Vyper cannot endlessly chain ground slides around you.",
      "Movement slows and Slowing Hex cripple her slide-infinite-ammo mechanic.",
      "Build Metal Skin, Return Fire, and Bullet Armor to shut down her point-blank gun shred.",
    ],
    counterItems: ["Metal Skin", "Return Fire", "Bullet Armor"],
  },
  60: {
    // Sinclair
    shortTipRu: "Не стой на одной линии с его Spectral Assistant, выходи из круга Rabbit Hex и помни, что он крадёт ульты!",
    shortTipEn: "Dodge Rabbit Hex circles, reposition away from Spectral Assistant crossfire, and watch stolen ults.",
    tipsRu: [
      "Его Vexing Bolt можно перенаправить в полёте, а Spectral Assistant стреляет синхронно с ним — не стой между Sinclair и его клоном.",
      "Увидел фиолетовый круг Rabbit Hex на земле — мгновенно делай дэш наружу, иначе превратишься в кролика под фокус всей команды.",
      "Его ульта Audience Participation копирует ультимейт вашего героя (например, Dynamo или Lash) — будь готов к своей же ульте в ответ!",
    ],
    tipsEn: [
      "Avoid standing between Sinclair and his Spectral Assistant turret crossfire.",
      "Save stamina to dash out of Rabbit Hex ground telegraph before transformation.",
      "Track which teammate has a big teamfight ultimate — Sinclair will look to steal it with Audience Participation.",
    ],
    counterItems: ["Debuff Reducer", "Spirit Armor", "Silence Glyph"],
  },
  63: {
    // Mina
    shortTipRu: "Береги контроль до окончания её перелёта Sanguine Retreat и режь Spirit-урон от Love Bites и стаи мышей Nox Nostra.",
    shortTipEn: "Wait out Sanguine Retreat untargetability before throwing CC, and stack Spirit Armor vs Nox Nostra.",
    tipsRu: [
      "Mina наносит гибридный Spirit-урон пулями через Love Bites — ранняя Spirit Armor сильно снижает её харасс на линии.",
      "Не отдавай станы, пока у неё не потрачен Sanguine Retreat (неуязвимый разлёт) — вымани эскейп или закрой её через Silence / Slowing Hex.",
      "Под ульту со стаей летучих мышей Nox Nostra уходи за стены/в укрытия и не оставайся один без союзников.",
    ],
    tipsEn: [
      "Early Spirit Armor heavily blunts her Love Bites spirit-on-hit poke and Nox Nostra bats.",
      "Lock her with Slowing Hex or Silence Glyph before she can disperse with Sanguine Retreat.",
      "Break line-of-sight and group up when she unleashes Nox Nostra.",
    ],
    counterItems: ["Spirit Armor", "Slowing Hex", "Silence Glyph"],
  },
  64: {
    // Drifter
    shortTipRu: "Снимай кровотечение Stalker's Mark через Debuff Remover и держись рядом с командой во время тьмы Eternal Night!",
    shortTipEn: "Cleanse Stalker's Mark bleed and group tightly with allies when Eternal Night cuts vision.",
    tipsRu: [
      "Drifter выслеживает раненых через Bloodscent и режет обзор ультой Eternal Night — как только экран темнеет, сразу смещайся к союзникам!",
      "Его Rend бьёт конусом вблизи — не дерись с ним в тесных комнатах один на один.",
      "Debuff Remover снимает кровотечение Stalker's Mark, а антихил и броня не дают ему выиграть размен.",
    ],
    tipsEn: [
      "Immediately collapse toward teammates when Eternal Night plunges the map into darkness.",
      "Use Debuff Remover to clear Stalker's Mark bleed and deny his tracking.",
      "Avoid tight indoor hallways where Rend cone hits multiple targets.",
    ],
    counterItems: ["Debuff Remover", "Spirit Armor", "Return Fire"],
  },
  65: {
    // Venator
    shortTipRu: "Смотри под ноги против капканов Hex-Lined Snap Trap и покупай Bullet Armor / Metal Skin против кольев Ira Domini.",
    shortTipEn: "Watch doorways for Hex-Lined Snap Traps and pop Bullet Armor / Metal Skin vs Ira Domini stakes.",
    tipsRu: [
      "Проверяй узкие проходы и углы около магазина на капканы Hex-Lined Snap Trap перед пушем.",
      "Вблизи его Gutshot с дробовика отталкивает и даёт сильный бурст — не подставляйся спиной к его капкану или башне.",
      "Когда он заряжает арбалет 3 кольями ульты Ira Domini, играй от колонн и прожимай Metal Skin / Return Fire.",
    ],
    tipsEn: [
      "Check corners and choke points for Hex-Lined Snap Traps before diving.",
      "Keep mid-range spacing so Gutshot cannot knock you back into traps or enemy fire.",
      "Play hard cover or activate Metal Skin / Return Fire when he loads Ira Domini stakes.",
    ],
    counterItems: ["Bullet Armor", "Metal Skin", "Return Fire"],
  },
  66: {
    // Victor
    shortTipRu: "Не корми его Pain Battery пустым поуком без антихила и отойди от его тела после смерти — Shocking Reanimation воскрешает его!",
    shortTipEn: "Build Anti-Heal vs Jumpstart/Pain Battery and watch his corpse for Shocking Reanimation revive!",
    tipsRu: [
      "Victor заряжает Pain Battery от любого получаемого урона и жжёт вокруг себя Aura of Suffering — не дерись с ним вплотную без нужды.",
      "Обязательно покупай Healbane / Decay / Toxic Bullets против его регенерации от Jumpstart.",
      "Помни про ульту Shocking Reanimation: после летального урона он выпускает замедляющую волну и реанимируется — сохрани патроны и бурст на добивание!",
    ],
    tipsEn: [
      "Kite outside Aura of Suffering radius instead of feeding free charges into Pain Battery.",
      "Anti-Heal (Decay / Healbane) is essential to counter his Jumpstart self-regeneration.",
      "Respect Shocking Reanimation on lethal damage — step out of the slow wave and be ready to finish him again.",
    ],
    counterItems: ["Decay", "Healbane", "Spirit Armor"],
  },
  67: {
    // Paige
    shortTipRu: "Выходи из зоны Captivating Read до детонации, пробивай щит Plot Armor и уходи вбок от конницы Rallying Charge.",
    shortTipEn: "Dash out of Captivating Read before detonation and sidestep the cross-map Rallying Charge wave.",
    tipsRu: [
      "Пока держится её барьер Plot Armor на керри врага, тот получает бонусный урон оружия — сначала сбей барьер или переключись на саму Paige.",
      "Выходи из замедляющей зоны Captivating Read сразу, до отложенного взрыва.",
      "При звуке глобальной волны всадников Rallying Charge смотри по линии атаки и смещайся вбок за здание.",
    ],
    tipsEn: [
      "Break Plot Armor quickly to strip the bonus weapon damage buff from her carry.",
      "Step out of Captivating Read's delayed detonation zone immediately.",
      "Sidestep Rallying Charge's spectral cavalry lane before getting run down.",
    ],
    counterItems: ["Spirit Armor", "Silence Glyph", "Debuff Reducer"],
  },
  69: {
    // The Doorman
    shortTipRu: "Следи за порталами Doorway (сквозь них летят снаряды и враги!) и уворачивайся от тележки Luggage Cart.",
    shortTipEn: "Respect Doorway portal angles (projectiles pass through!) and dodge Luggage Cart pulls.",
    tipsRu: [
      "Враги и большинство снарядов пролетают сквозь его двери Doorway — никогда не стой спиной к открытому порталу вражеского Doorman!",
      "Уходи с прямой линии движения Luggage Cart, чтобы тележка не утащила тебя под вражескую команду.",
      "Его ульта Hotel Guest временно отправляет цель в отель Baroness — держи позиционку рядом с командой и бери Debuff Reducer / Spirit Armor.",
    ],
    tipsEn: [
      "Treat every enemy Doorway portal as an active firing angle and flank route.",
      "Sidestep Luggage Cart so you don't get dragged out of position.",
      "Build Spirit Armor and Debuff Reducer to mitigate Call Bell burst and Hotel Guest setups.",
    ],
    counterItems: ["Spirit Armor", "Debuff Reducer", "Silence Glyph"],
  },
  72: {
    // Billy
    shortTipRu: "Не подходи в мили без пэрри (F), а против цепей ульты Chain Gang покупай реактивную броню и держи дистанцию!",
    shortTipEn: "Keep mid-range spacing vs Bashdown/Rising Ram, parry melee hits, and avoid getting tethered by Chain Gang.",
    tipsRu: [
      "Пассивка Blasted восстанавливает Billy патроны от ударов в мили и вешает дебафф — встречай его выпады кнопкой Parry (F)!",
      "Не кучкуйтесь вблизи: его ульта Chain Gang приковывает врагов цепями и блокирует способности передвижения (дэши/прыжки).",
      "Держи дистанцию от связки Rising Ram → Bashdown и замедляй его до того, как он сократит разрыв.",
    ],
    tipsEn: [
      "Be ready to Parry (F) when Billy closes gap — his Blasted passive relies on landing melee hits.",
      "Spread out so Chain Gang cannot tether multiple teammates and disable movement abilities.",
      "Kite him from mid-range with slows and Reactive Barrier.",
    ],
    counterItems: ["Reactive Barrier", "Bullet Armor", "Slowing Hex"],
  },
  76: {
    // Graves
    shortTipRu: "Не затягивай перестрелки с ним (Essence Theft крадёт твой урон и Spirit-резист!) — забирай его быстрым бурстом.",
    shortTipEn: "Avoid long trades where Essence Theft steals your weapon damage & spirit resist — burst him fast.",
    tipsRu: [
      "Чем дольше длится дуэль, тем сильнее становится Graves за счёт Essence Theft (крадёт урон оружия и Spirit-сопротивление).",
      "Не дерись прямо на волне умирающих крипов — он копит заряды смерти в Jar of Dead.",
      "Выходи вбок из линии рук Grasping Hands и убивай призываемого гуля, режь его сустейн антихилом.",
    ],
    tipsEn: [
      "Take short burst trades rather than extended gunfights so Essence Theft cannot max out stacks on you.",
      "Sidestep Grasping Hands lines and clear his summoned Ghoul quickly.",
      "Debuff Remover and Healbane counter his stat-drain and sustain.",
    ],
    counterItems: ["Debuff Remover", "Healbane", "Spirit Armor"],
  },
  77: {
    // Apollo
    shortTipRu: "НЕ бей способностями и мили в его стойку Riposte (он отразит всё обратно!) и уходи с линии разреза Itani Lo Sahn.",
    shortTipEn: "NEVER throw abilities or melee into Riposte deflect stance, and sidestep Itani Lo Sahn charge slash.",
    tipsRu: [
      "Главное правило против Apollo: когда он встаёт в защитную стойку Riposte, прекрати давать скиллы и мили на секунду, иначе получишь контрудар!",
      "Его выпады Flawless Advance и отскок Disengaging Sigil делают его очень скользким — закрывай его через Slowing Hex.",
      "При зарядке дальнобойного разреза ульты Itani Lo Sahn делай рывок перпендикулярно линии его взгляда.",
    ],
    tipsEn: [
      "Hold abilities and melee swings the moment you see Riposte stance so you don't trigger his deflect.",
      "Slowing Hex shuts down Flawless Advance lunges and Disengaging Sigil escapes.",
      "Dash perpendicular to his aim line when he charges Itani Lo Sahn.",
    ],
    counterItems: ["Slowing Hex", "Bullet Armor", "Reactive Barrier"],
  },
  78: {
    // Deadman Danny
    shortTipRu: "Сбивай его из полёта Chimera Mk1 через Knockdown и снимай пробитие брони от Jettison Fuel!",
    shortTipEn: "Drop him from Chimera Mk1 flight with Knockdown and cleanse Jettison Fuel armor shred.",
    tipsRu: [
      "Его Jettison Fuel заливает топливом и сильно режет пулевую броню — выходи из струи и снимай дебафф через Debuff Remover.",
      "Когда он зависает в воздухе на джетпаке Chimera Mk1, Knockdown роняет его прямо вниз и ломает ему позицию.",
      "Держи дистанцию в тимфайтах, чтобы он не схватил тебя вблизи ультой Close The Deal и не унёс в небо.",
    ],
    tipsEn: [
      "Use Knockdown whenever he flies high on Chimera Mk1 heat jets.",
      "Cleanse Jettison Fuel's bullet resist shred with Debuff Remover or stack Bullet Armor.",
      "Keep spacing so he cannot grab your carry with Close The Deal.",
    ],
    counterItems: ["Knockdown", "Bullet Armor", "Debuff Remover"],
  },
  79: {
    // Rem
    shortTipRu: "Следи за стенами против ульты Naptime (взгляд бьёт сквозь стены и полы!) и режь его барьеры/сейвы на союзниках.",
    shortTipEn: "Watch angles through walls against Naptime gaze, and focus targets after Tag Along expires.",
    tipsRu: [
      "Ульта Rem — Naptime — просвечивает и усыпляет сквозь стены и перекрытия! Услышал каст — сразу смещайся с линии его взгляда.",
      "На лайне его Lil Helpers собирают ящики и автоматы Sinner's Sacrifice за него — забирай нейтральные ресурсы раньше него.",
      "Против отбрасывания Pillow Toss и сейвов Tag Along помогают Debuff Reducer и фокус после спада бафа.",
    ],
    tipsEn: [
      "Remember Naptime pierces walls and floors — sidestep horizontally as soon as you hear the cast.",
      "Contest boxes and Sinner's Sacrifice early so his Lil Helpers don't get free economy.",
      "Build Debuff Reducer and Spirit Armor against Pillow Toss + Naptime combos.",
    ],
    counterItems: ["Debuff Reducer", "Spirit Armor", "Silence Glyph"],
  },
  80: {
    // Silver
    shortTipRu: "Добивай его быстрым бурстом на лоу-HP (пассивка Lycan Curse разгоняет его на малом здоровье!) и снимай Entangling Bola.",
    shortTipEn: "Burst him cleanly at low HP before Lycan Curse bloodlust peaks, and cleanse Entangling Bola.",
    tipsRu: [
      "На низком здоровье пассивка Lycan Curse быстрее набирает жажду крови и усиливает Silver — не затягивай добивание и режь хил через Healbane / Decay!",
      "Entangling Bola замедляет и блокирует способности передвижения — снимай её через Debuff Remover.",
      "Когда он перезаряжается через Slam Fire на бонусную скорострельность, прожимай Metal Skin / Return Fire или уходи за угол.",
    ],
    tipsEn: [
      "Save burst to execute Silver cleanly at low HP so Lycan Curse bloodlust doesn't turn the fight.",
      "Debuff Remover clears Entangling Bola movement lock.",
      "Counter Slam Fire gun burst with Bullet Armor, Return Fire, or Metal Skin.",
    ],
    counterItems: ["Healbane", "Debuff Remover", "Return Fire"],
  },
  81: {
    // Celeste
    shortTipRu: "Осторожно ломай её призму Dazzling Trick (при разрушении она вешает безмолвие!) и уходи из луча Radiant Daggers.",
    shortTipEn: "Respect Dazzling Trick prism (breaking it triggers a silence!) and dodge Radiant Daggers beams.",
    tipsRu: [
      "Если разбить её защитную призму Dazzling Trick вплотную, она взрывается безмолвием (Silence) — либо пережди щит, либо ломай с безопасной дистанции!",
      "Не стой в конусе вспышки Light Eater и сразу выходи из вертикального луча Radiant Daggers до его задержки.",
      "Spirit Armor и Debuff Reducer отлично режут урон от сферы Shining Wonder.",
    ],
    tipsEn: [
      "Break Dazzling Trick from safe range so its shatter-silence doesn't catch you mid-dive.",
      "Dash out of Radiant Daggers sky-beams before they detonate.",
      "Stack Spirit Armor against Light Eater and Shining Wonder poke.",
    ],
    counterItems: ["Spirit Armor", "Debuff Reducer", "Silence Glyph"],
  },
  84: {
    // Rat King
    shortTipRu: "Выходи из зоны повторных взрывов Scrap Grenade и отступай/сноси знамя ульты Rule, Ratannia!",
    shortTipEn: "Move out of multi-detonation Scrap Grenades and disengage from Rule, Ratannia! banner fights.",
    tipsRu: [
      "Scrap Grenade взрывается несколько раз подряд в одной области — не возвращайся на место первого взрыва.",
      "Его броня Royal Pestments даёт толстый барьер от макс. HP — не трать мелкий поук впустую, фокусируй его вместе с командой.",
      "Когда он ставит знамя ульты Rule, Ratannia! (сильный бафф всей его команде рядом), вытяни драку из радиуса знамени.",
    ],
    tipsEn: [
      "Respect Scrap Grenade's multiple cluster detonations in choke points.",
      "Kite the fight away from his Rule, Ratannia! banner zone rather than brawling inside his team buff.",
      "Build Bullet & Spirit Armor plus Healbane for extended frontline fights.",
    ],
    counterItems: ["Bullet Armor", "Spirit Armor", "Healbane"],
  },
  85: {
    // Solomon
    shortTipRu: "Следи за позицией его слона Setup Bishop на линии и уходи вбок от двойных ладей Rook Battery.",
    shortTipEn: "Track his placed Setup Bishop angles in lane and sidestep Rook Battery lanes.",
    tipsRu: [
      "Solomon контролирует пространство шахматными фигурами: запоминай, где стоит его Setup Bishop, чтобы не получать урон при его перемещении.",
      "Двойные ладьи Rook Battery едут строго вперёд по прямой — один шаг или рывок вбок полностью убирает тебя с траектории.",
      "Когда он бафает тиммейта через Kingside Knight (барьер + стамина), не гонись за целью впустую — переключи фокус.",
    ],
    tipsEn: [
      "Keep mental track of where Setup Bishop is parked so its reposition strike doesn't clip you.",
      "Sidestep perpendicular to Rook Battery's straight travel path.",
      "Stack Spirit Armor and Slowing Hex to pressure Solomon directly.",
    ],
    counterItems: ["Spirit Armor", "Slowing Hex", "Debuff Reducer"],
  },
  86: {
    // Violet
    shortTipRu: "Разрывай дистанцию при метке Still Life и не дерись вслепую внутри чернильного купола Abstract Landscape!",
    shortTipEn: "Break tether/range on Still Life and reposition outside Abstract Landscape ink vision block.",
    tipsRu: [
      "Когда Violet выбирает тебя целью Still Life, сразу разрывай дистанцию или уходи за укрытие, чтобы не получать полный периодический Spirit-урон.",
      "Не преследуй её прямо по ускоряющему следу кисти Flow State.",
      "Её ульта Abstract Landscape закрывает обзор чернилами и бафает её союзников — вытяни врагов наружу вместо драки вслепую.",
    ],
    tipsEn: [
      "Disengage or cleanse when targeted by Still Life DoT.",
      "Do not fight blind inside Abstract Landscape — reset the fight angle outside her ink circle.",
      "Spirit Armor and Debuff Remover significantly cut her sustained ink damage.",
    ],
    counterItems: ["Spirit Armor", "Debuff Remover", "Silence Glyph"],
  },
  87: {
    // Nurse Harrow
    shortTipRu: "Снимай пиявок Leech Therapy через Debuff Remover и обязательно бери Anti-Heal против её шприцов Healing Needles!",
    shortTipEn: "Cleanse Leech Therapy with Debuff Remover and buy Anti-Heal against Healing Needles!",
    tipsRu: [
      "Nurse Harrow — один из сильнейших хилеров через Healing Needles: покупка Healbane / Toxic Bullets / Decay обязательна для всей команды!",
      "Пиявки Leech Therapy присасываются и наносят длительный Spirit-урон — Debuff Remover мгновенно сбрасывает их.",
      "Не кучкуйтесь вблизи, когда она открывает сумку с ультой Lurking Terrors — фокусируй её первой в начале тимфайта.",
    ],
    tipsEn: [
      "Build team-wide Anti-Heal (Healbane / Decay / Toxic Bullets) early to shut down Healing Needles.",
      "Use Debuff Remover to strip attached Leech Therapy leeches.",
      "Spread out against Lurking Terrors and dive Harrow first in fights.",
    ],
    counterItems: ["Healbane", "Debuff Remover", "Spirit Armor"],
  },
  88: {
    // Baba
    shortTipRu: "Сбивай стаки замедления от ульты Feed The Birds через Debuff Remover и не стой в лужах чая Baba's Brew!",
    shortTipEn: "Cleanse Feed The Birds stacking slow with Debuff Remover and dodge Threadsap / Baba's Brew zones.",
    tipsRu: [
      "Её Threadsap тянется за прицелом и взрывается вдоль всей нити — делай рывок в сторону перед детонацией нити.",
      "Когда она поднимается на длинных ножках скамейки Granny Long Legs, у неё высокая скорость и прыжки — лови её через Knockdown или Slowing Hex!",
      "Ульта Feed The Birds накладывает опасное стакающееся замедление перед бурстом — снимай стаки через Debuff Remover и не стой в зоне Baba's Brew.",
    ],
    tipsEn: [
      "Dash sideways before her guided Threadsap line bursts.",
      "Use Knockdown or Slowing Hex when she extends Granny Long Legs to kite or escape.",
      "Cleanse Feed The Birds stacking bread slow with Debuff Remover before the max-stack payoff triggers.",
    ],
    counterItems: ["Debuff Remover", "Knockdown", "Spirit Armor"],
  },
};

export function getHeroCounterplay(heroId: number): HeroCounterplayGuide {
  return (
    HERO_COUNTERPLAY[heroId] ?? {
      shortTipRu: "Держи дистанцию на пиках силы героя, следи за ультимейтом и подбирай профильную броню.",
      shortTipEn: "Respect ability power spikes, track ultimate cooldowns, and build matching armor.",
      tipsRu: [
        "Следи за ключевыми кулдаунами способностей на линии и вступай в размен сразу после их промаха.",
        "Не пушь глубоко без обзора соседних линий и сохраняй минимум 1 деление выносливости для уклонения.",
        "Адаптируй защитные слоты (Bullet Armor / Spirit Armor / Debuff Reducer) под основной тип урона героя.",
      ],
      tipsEn: [
        "Track key ability cooldowns in lane and trade aggressively while their main spell is down.",
        "Keep at least 1 stamina bar reserved to dodge burst or crowd control.",
        "Build Bullet Armor, Spirit Armor, or Debuff Reducer matching their primary damage output.",
      ],
      counterItems: ["Spirit Armor", "Bullet Armor", "Debuff Reducer"],
    }
  );
}
