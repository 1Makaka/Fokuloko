/* ================================================================
   Fokuloko — Static game data
   Resources: gold (◈) and silver (◇).
   Combat: timeline ATB, party of 1-3 heroes, elements & statuses,
           runes define skills, traits give passives,
           limit break gauge fills from damage dealt/taken.
   ================================================================ */

/* ---------------- ELEMENTS ---------------- */
const ELEMENTS = {
  none:      { id: 'none',      ru: 'физический', color: '#c4cdd9', glyph: '⚔' },
  fire:      { id: 'fire',      ru: 'огонь',      color: '#e25656', glyph: '🜂', applies: 'burn'   },
  water:     { id: 'water',     ru: 'вода',       color: '#4a8ad4', glyph: '🜄', applies: 'wet'    },
  lightning: { id: 'lightning', ru: 'молния',     color: '#f6d889', glyph: '⚡', applies: 'shock'  },
  ice:       { id: 'ice',       ru: 'лёд',        color: '#bce8ff', glyph: '❄', applies: 'freeze' },
  shadow:    { id: 'shadow',    ru: 'тень',       color: '#8b6cc4', glyph: '☾', applies: 'curse'  },
};

/* ---------------- STATUSES ---------------- */
const STATUSES = {
  burn:   { ru: 'Горит',    icon: '🜂', color: '#e25656', dur: 3, dotPct: 0.07 },
  wet:    { ru: 'Мокрый',   icon: '🜄', color: '#4a8ad4', dur: 3, vsLightning: 2.0, vsIce: 1.6, vsFire: 0.7 },
  shock:  { ru: 'Шок',      icon: '⚡', color: '#f6d889', dur: 2, takeMult: 1.25 },
  freeze: { ru: 'Заморож.', icon: '❄', color: '#bce8ff', dur: 2, skipTurn: true },
  curse:  { ru: 'Проклят',  icon: '☾', color: '#8b6cc4', dur: 3, healMult: 0.5, atkMult: 0.8 },
  bleed:  { ru: 'Кровь',    icon: '🩸', color: '#7a1f1f', dur: 3, dotPct: 0.05 },
  guard:  { ru: 'Защита',   icon: '🛡', color: '#c4cdd9', dur: 1, mitigate: 0.55 },
};

/* ---------------- ARCHETYPES ---------------- */
const ARCHETYPES = {
  warrior: {
    id: 'warrior', ru: 'Воин',
    base: { hp: 130, atk: 14, def: 8,  spd: 10, mp: 30 },
    growth: { hp: 14, atk: 2.0, def: 1.4, spd: 0.4, mp: 2 },
    art: 'heroWarrior',
    skills: ['sk_cleave', 'sk_taunt'],
    limit: 'lb_meteor_strike',
  },
  rogue: {
    id: 'rogue', ru: 'Разбойник',
    base: { hp: 95,  atk: 17, def: 4,  spd: 16, mp: 40 },
    growth: { hp: 9,  atk: 2.4, def: 0.7, spd: 0.7, mp: 3 },
    art: 'heroRogue',
    skills: ['sk_backstab', 'sk_smokebomb'],
    limit: 'lb_shadow_dance',
  },
  mage: {
    id: 'mage', ru: 'Маг',
    base: { hp: 85, atk: 19, def: 3,  spd: 12, mp: 70 },
    growth: { hp: 8,  atk: 2.6, def: 0.6, spd: 0.5, mp: 5 },
    art: 'heroMage',
    skills: ['sk_fireball', 'sk_frost_nova'],
    limit: 'lb_arcane_overload',
  },
  healer: {
    id: 'healer', ru: 'Целитель',
    base: { hp: 100, atk: 11, def: 5, spd: 11, mp: 60 },
    growth: { hp: 11, atk: 1.6, def: 1.0, spd: 0.5, mp: 4 },
    art: 'heroHealer',
    skills: ['sk_mend', 'sk_purify'],
    limit: 'lb_blessing_dawn',
  },
};

/* ---------------- SKILLS ---------------- */
const SKILLS = {
  basic_attack: { id: 'basic_attack', ru: 'Базовый удар',
    target: 'enemy', element: 'none', power: 1.0, mp: 0,
    desc: 'Простой удар. Заряжает Шкалу Предела.', limitGain: 6 },
  defend:       { id: 'defend', ru: 'Стойка стража',
    target: 'self', mp: 0, applies: 'guard', mpGain: 12,
    desc: 'Снижает урон по герою на 55% до следующего хода. +12 МП.' },
  potion:       { id: 'potion', ru: 'Зелье',
    target: 'self', mp: 0, healPct: 0.5,
    desc: 'Восстанавливает 50% здоровья героя.' },

  sk_cleave: { id: 'sk_cleave', ru: 'Рассекающий удар',
    target: 'allEnemies', element: 'none', power: 0.75, mp: 18,
    desc: 'По всем врагам, шанс кровотечения 40%.',
    chance: { bleed: 0.4 } },
  sk_taunt:  { id: 'sk_taunt', ru: 'Провокация',
    target: 'self', mp: 12,
    desc: 'Перетягивает атаки врагов на этого героя на 2 хода.',
    applies: 'guard', tauntTurns: 2 },

  sk_backstab:  { id: 'sk_backstab', ru: 'Удар в спину',
    target: 'enemy', element: 'none', power: 1.7, mp: 16,
    desc: 'Высокий шанс крита, удваивается по «Мокрым».',
    critChance: 0.5, wetBonus: 2.0 },
  sk_smokebomb: { id: 'sk_smokebomb', ru: 'Дымовая бомба',
    target: 'allEnemies', element: 'none', power: 0.4, mp: 20,
    desc: 'Откидывает врагов по шкале инициативы.',
    pushBack: 35 },

  sk_fireball:   { id: 'sk_fireball', ru: 'Огненный шар',
    target: 'enemy', element: 'fire', power: 1.6, mp: 22,
    desc: 'Огненный взрыв, поджигает цель.', applies: 'burn' },
  sk_frost_nova: { id: 'sk_frost_nova', ru: 'Ледяная волна',
    target: 'allEnemies', element: 'ice', power: 0.9, mp: 28,
    desc: 'По всем. Замораживает Мокрых.',
    appliesIfWet: 'freeze' },

  sk_mend:    { id: 'sk_mend', ru: 'Исцеление',
    target: 'ally', mp: 18, healPow: 1.4,
    desc: 'Восстанавливает значительное HP союзнику.' },
  sk_purify:  { id: 'sk_purify', ru: 'Очищение',
    target: 'allAllies', mp: 26,
    desc: 'Снимает негативные статусы со всей партии.',
    cleanseParty: true },

  sk_emberlash:  { id: 'sk_emberlash', ru: 'Огненная плеть',
    target: 'enemy', element: 'fire', power: 1.8, mp: 22,
    desc: 'Удар плетью пламени. Поджигает.', applies: 'burn' },
  sk_frostward:  { id: 'sk_frostward', ru: 'Ледяной заслон',
    target: 'allAllies', mp: 24,
    desc: 'Накладывает Защиту на всю партию.', applies: 'guard' },
  sk_shadowstep: { id: 'sk_shadowstep', ru: 'Теневой шаг',
    target: 'enemy', element: 'shadow', power: 1.5, mp: 18,
    desc: 'Бьёт и сдвигает героя вперёд по шкале.',
    selfAdvance: 30 },
};

/* ---------------- LIMIT BREAKS ---------------- */
const LIMITS = {
  lb_meteor_strike:   { ru: 'Падение Метеора',
    desc: 'Огромный физический урон по всем врагам, поджигает.',
    target: 'allEnemies', element: 'fire', power: 3.2, applies: 'burn' },
  lb_shadow_dance:    { ru: 'Танец Теней',
    desc: 'Серия молниеносных ударов по всем врагам с гарантированными критами.',
    target: 'allEnemies', element: 'shadow', power: 2.6, critChance: 1.0 },
  lb_arcane_overload: { ru: 'Магический Перегруз',
    desc: 'Взрыв всех стихий по полю. Двойной урон по тем, у кого есть статус.',
    target: 'allEnemies', element: 'lightning', power: 2.9, exploitStatuses: true },
  lb_blessing_dawn:   { ru: 'Благословение Зари',
    desc: 'Полностью лечит партию, снимает все негативные статусы.',
    target: 'allAllies', heals: true, fullHeal: true, cleanseParty: true },
};

/* ---------------- RUNES ---------------- */
const RUNES = {
  rune_fire:      { id: 'rune_fire', name: 'Руна Огня', element: 'fire',
                    desc: '+10% атаки. Базовая атака может поджечь (25%).',
                    mods: { atkPct: 0.10 }, onAttack: { applies: 'burn', chance: 0.25 } },
  rune_water:     { id: 'rune_water', name: 'Руна Воды', element: 'water',
                    desc: '+8% скорости. Атаки могут наложить «Мокрый» (30%).',
                    mods: { spdPct: 0.08 }, onAttack: { applies: 'wet', chance: 0.30 } },
  rune_lightning: { id: 'rune_lightning', name: 'Руна Молнии', element: 'lightning',
                    desc: '+12% атаки. Урон по «Мокрым» x2.',
                    mods: { atkPct: 0.12 }, bonusVsStatus: { wet: 2.0 } },
  rune_ice:       { id: 'rune_ice', name: 'Руна Льда', element: 'ice',
                    desc: '+10% защиты. Шанс заморозить «Мокрых» (50%).',
                    mods: { defPct: 0.10 }, freezeWet: 0.5 },
  rune_vampire:   { id: 'rune_vampire', name: 'Руна Кровопия', element: 'shadow',
                    desc: 'Восстанавливает 12% HP от нанесённого урона.',
                    lifestealPct: 0.12 },
  rune_thorns:    { id: 'rune_thorns', name: 'Руна Шипов', element: 'none',
                    desc: 'Отражает 20% полученного урона.',
                    thornsPct: 0.20 },
  rune_swift:     { id: 'rune_swift', name: 'Руна Стремления', element: 'none',
                    desc: '+15% скорости. После хода даёт 10 МП.',
                    mods: { spdPct: 0.15 }, postTurnMp: 10 },
  rune_arcane:    { id: 'rune_arcane', name: 'Руна Тайны', element: 'none',
                    desc: '+20% макс. МП. Атаки восстанавливают 6 МП.',
                    mods: { mpPct: 0.20 }, basicMpRegen: 6 },
};

/* ---------------- TRAITS ---------------- */
const TRAITS = {
  night_hunter: { name: 'Ночной охотник', desc: '+20% урона по боссам.', dmgVsBoss: 0.20 },
  berserker:    { name: 'Берсерк',        desc: '+50% к шансу крита при HP ниже 35%.', critLowHp: 0.5, critLowHpAt: 0.35 },
  guardian:     { name: 'Защитник',       desc: 'Союзники получают −15% урона.', allyMitigate: 0.15 },
  swift_blood:  { name: 'Стремительный',  desc: '+15 к скорости.', spd: 15 },
  bloodthirst:  { name: 'Кровавая жажда', desc: 'Восстанавливает 5% HP от нанесённого урона.', lifestealPct: 0.05 },
  arcane_blood: { name: 'Кровь тайны',    desc: '+15% к стихийному урону.', elemDmgPct: 0.15 },
  iron_will:    { name: 'Железная воля',  desc: 'Иммунитет к Заморозке и Шоку.', immune: ['freeze', 'shock'] },
  fury_burst:   { name: 'Вспышка ярости', desc: '+25% к атаке после получения крита.', furyOnCrit: 0.25 },
};

/* ---------------- DATA ---------------- */
const DATA = {
  ELEMENTS, STATUSES, ARCHETYPES, SKILLS, LIMITS, RUNES, TRAITS,

  starter: {
    level: 1, exp: 0, expToNext: 100,
    gold: 120, silver: 60, potions: 2,
    archetype: 'warrior',
    traits: [],
    runes: { slot1: null, slot2: null, slot3: null },
    inventoryRunes: ['rune_fire', 'rune_thorns'],
    equipment: { head: null, armor: null, weapon: null, boots: null },
    ownedSets: [],
    party: ['player'],
    recruits: {},
    story: { chapter: 1, defeated: {}, recruited: {}, completed: {} },
  },

  shopSets: [
    {
      id: 'wanderer', name: 'Доспех Странника', quality: 'common',
      desc: 'Простой набор кожи и стали — спутник любого, кто рискнул выйти за стены.',
      price: { gold: 80, silver: 0 },
      bonus: { hp: 20, atk: 3, def: 4 },
      items: { head: 'Кожаный капюшон', armor: 'Куртка странника', weapon: 'Короткий меч', boots: 'Дорожные сапоги' },
    },
    {
      id: 'guardsman', name: 'Снаряжение Городской Стражи', quality: 'common',
      desc: 'Видавшие виды железные пластины — пахнут дымом таверны и сырым плащом.',
      price: { gold: 60, silver: 80 },
      bonus: { hp: 30, atk: 2, def: 6 },
      items: { head: 'Железный шлем', armor: 'Кольчуга стражника', weapon: 'Алебарда', boots: 'Латные сапоги' },
    },
  ],

  shopRunes: [
    { runeId: 'rune_fire',      price: { gold: 60,  silver: 0 } },
    { runeId: 'rune_water',     price: { gold: 60,  silver: 0 } },
    { runeId: 'rune_lightning', price: { gold: 90,  silver: 0 } },
    { runeId: 'rune_ice',       price: { gold: 90,  silver: 0 } },
    { runeId: 'rune_swift',     price: { gold: 80,  silver: 0 } },
    { runeId: 'rune_arcane',    price: { gold: 100, silver: 0 } },
    { runeId: 'rune_vampire',   price: { gold: 0,   silver: 120 } },
    { runeId: 'rune_thorns',    price: { gold: 0,   silver: 100 } },
  ],

  bosses: [
    {
      id: 'skeleton_king', name: 'Костяной Король', title: 'Владыка забытого склепа',
      art: 'bossSkeleton', reward: { gold: 45, silver: 20, exp: 40 },
      waves: [
        { label: 'Стража склепа', enemies: [
          { name: 'Скелет-страж', art: 'minionSkelWarrior', hp: 32, atk: 5, def: 1, spd: 8, element: 'none' },
          { name: 'Скелет-страж', art: 'minionSkelWarrior', hp: 32, atk: 5, def: 1, spd: 8, element: 'none' },
        ]},
        { label: 'Костяной Король', isBoss: true, enemies: [
          { name: 'Костяной Король', art: 'bossSkeleton', hp: 90, atk: 8, def: 2, spd: 7, element: 'shadow' },
        ]},
      ],
    },
    {
      id: 'green_wyrm', name: 'Зелёный Вирм', title: 'Дыхание гнилых болот',
      art: 'bossWyrm', reward: { gold: 70, silver: 35, exp: 70 },
      waves: [
        { label: 'Болотные бесы', enemies: [
          { name: 'Болотный бес', art: 'minionImp', hp: 36, atk: 6, def: 2, spd: 11, element: 'fire' },
          { name: 'Болотный бес', art: 'minionImp', hp: 36, atk: 6, def: 2, spd: 11, element: 'fire' },
          { name: 'Бес-вожак',    art: 'minionImp', hp: 48, atk: 8, def: 2, spd: 12, element: 'fire' },
        ]},
        { label: 'Зелёный Вирм', isBoss: true, enemies: [
          { name: 'Зелёный Вирм', art: 'bossWyrm', hp: 160, atk: 12, def: 4, spd: 9, element: 'water' },
        ]},
      ],
    },
    {
      id: 'moor_witch', name: 'Ведьма Болот', title: 'Шепчущая из тумана',
      art: 'bossWitch', reward: { gold: 110, silver: 60, exp: 110 },
      waves: [
        { label: 'Послушники культа', enemies: [
          { name: 'Культист', art: 'minionCultist', hp: 44, atk: 7, def: 3, spd: 9, element: 'shadow' },
          { name: 'Культист', art: 'minionCultist', hp: 44, atk: 7, def: 3, spd: 9, element: 'shadow' },
        ]},
        { label: 'Тёмные прихвостни', enemies: [
          { name: 'Старший культист', art: 'minionCultist', hp: 60, atk: 10, def: 4, spd: 10, element: 'shadow' },
          { name: 'Болотный бес',     art: 'minionImp',     hp: 50, atk: 9,  def: 2, spd: 12, element: 'fire' },
        ]},
        { label: 'Ведьма Болот', isBoss: true, enemies: [
          { name: 'Ведьма Болот', art: 'bossWitch', hp: 220, atk: 16, def: 6, spd: 11, element: 'shadow' },
        ]},
      ],
    },
    {
      id: 'lich', name: 'Лич-Архимаг', title: 'Хозяин ледяного некрополя',
      art: 'bossLich', reward: { gold: 200, silver: 120, exp: 200 },
      waves: [
        { label: 'Призрачные слуги', enemies: [
          { name: 'Призрак', art: 'minionWraith', hp: 55, atk: 10, def: 3, spd: 13, element: 'ice' },
          { name: 'Призрак', art: 'minionWraith', hp: 55, atk: 10, def: 3, spd: 13, element: 'ice' },
        ]},
        { label: 'Гвардия некрополя', enemies: [
          { name: 'Костяной рыцарь',  art: 'minionSkelWarrior', hp: 80, atk: 12, def: 5, spd: 9,  element: 'none' },
          { name: 'Старший культист', art: 'minionCultist',     hp: 70, atk: 11, def: 4, spd: 10, element: 'shadow' },
          { name: 'Призрак',          art: 'minionWraith',      hp: 65, atk: 12, def: 3, spd: 13, element: 'ice' },
        ]},
        { label: 'Лич-Архимаг', isBoss: true, enemies: [
          { name: 'Лич-Архимаг', art: 'bossLich', hp: 360, atk: 22, def: 9, spd: 12, element: 'ice' },
        ]},
      ],
    },
  ],

  /* Story chapters */
  chapters: [
    {
      id: 'ch1', number: 1, name: 'Кровавая печать',
      subtitle: 'Замок Тарн-Морг',
      intro: 'Когда-то Тарн-Морг был оплотом света. Теперь его залы заливает кровь, а трон занял Лорд Костей. Его сила — в трёх печатях, что носят его генералы. Сломай печати — и увидишь его таким, какой он есть.',
      boss: {
        id: 'lord_bones', name: 'Тарн-Морг, Лорд Костей',
        art: 'bossLich',
        baseHp: 280, atk: 18, def: 8, spd: 12, element: 'shadow',
        reward: { gold: 250, silver: 150, exp: 220 },
        buffsFromGenerals: {
          velgrim: { name: 'Печать Пламени', desc: 'Аура огня: +4 урона, шанс поджечь.', atkBonus: 4, onHitFire: true },
          iselda:  { name: 'Печать Льда',    desc: 'Ледяной щит: +5 защиты, иммунитет к критам.', defBonus: 5, critImmune: true },
          shepot:  { name: 'Печать Тени',    desc: 'Вампиризм: 15% урона лечит босса.', lifestealPct: 0.15 },
        },
      },
      generals: [
        {
          id: 'velgrim', name: 'Велгрим', title: 'Огненный палач',
          art: 'generalFireMage', archetype: 'mage', element: 'fire',
          baseHp: 140, atk: 16, def: 4, spd: 13, mp: 60,
          intro: 'Старый палач, чьи руки горят без огня. Сжигает дома непокорных селений во имя своего господина.',
          recruitDialog: 'Велгрим встаёт на колено и склоняет обугленную голову. «Сожгу для тебя кого угодно, странник.»',
          recruitedSkills: ['sk_emberlash', 'sk_fireball'],
          recruitedTraits: ['arcane_blood', 'bloodthirst'],
          reward: { gold: 60, silver: 30, exp: 60, rune: 'rune_fire' },
        },
        {
          id: 'iselda', name: 'Изельда', title: 'Ледяная стражница',
          art: 'generalIceGuard', archetype: 'warrior', element: 'ice',
          baseHp: 200, atk: 14, def: 10, spd: 9, mp: 30,
          intro: 'Бывшая жрица, чьё сердце замёрзло вместе с её верой. Носит щит с гербом погибшего ордена.',
          recruitDialog: 'Изельда опускает щит. «Ты остановил меня — значит, я снова могу выбирать сторону.»',
          recruitedSkills: ['sk_frostward', 'sk_taunt'],
          recruitedTraits: ['guardian', 'iron_will'],
          reward: { gold: 60, silver: 30, exp: 60, rune: 'rune_ice' },
        },
        {
          id: 'shepot', name: 'Шёпот', title: 'Теневой убийца',
          art: 'generalShadowRogue', archetype: 'rogue', element: 'shadow',
          baseHp: 130, atk: 19, def: 5, spd: 18, mp: 45,
          intro: 'Имени никто не знает. Считается, что он ни разу не произнёс слова вслух — только убивал.',
          recruitDialog: 'Шёпот молча кивает. Его клинок исчезает в ножнах. Так заключаются договоры в тенях.',
          recruitedSkills: ['sk_shadowstep', 'sk_backstab'],
          recruitedTraits: ['swift_blood', 'fury_burst'],
          reward: { gold: 60, silver: 30, exp: 60, rune: 'rune_vampire' },
        },
      ],
    },
  ],
};
