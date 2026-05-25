/* ================================================================
   Fokuloko — Static game data
   Resources: gold (◈) and silver (◇).
   Two common-quality equipment sets in the shop for now.
   ================================================================ */
const DATA = {
  starter: {
    level: 1,
    exp: 0,
    expToNext: 100,
    gold: 120,
    silver: 60,
    hp: 100,
    atk: 10,
    def: 5,
    equipment: { head: null, armor: null, weapon: null, boots: null },
    ownedSets: [],
  },

  // Two common starter sets sold at the merchant.
  shopSets: [
    {
      id: 'wanderer',
      name: 'Доспех Странника',
      quality: 'common',
      desc: 'Простой набор кожи и стали — спутник любого, кто рискнул выйти за стены.',
      price: { gold: 80, silver: 0 },
      bonus: { hp: 20, atk: 3, def: 4 },
      items: {
        head: 'Кожаный капюшон',
        armor: 'Куртка странника',
        weapon: 'Короткий меч',
        boots: 'Дорожные сапоги',
      },
    },
    {
      id: 'guardsman',
      name: 'Снаряжение Городской Стражи',
      quality: 'common',
      desc: 'Видавшие виды железные пластины — пахнут дымом таверны и сырым плащом.',
      price: { gold: 60, silver: 80 },
      bonus: { hp: 30, atk: 2, def: 6 },
      items: {
        head: 'Железный шлем',
        armor: 'Кольчуга стражника',
        weapon: 'Алебарда',
        boots: 'Латные сапоги',
      },
    },
  ],

  bosses: [
    {
      id: 'skeleton_king',
      name: 'Костяной Король',
      title: 'Владыка забытого склепа',
      art: 'bossSkeleton',
      hp: 80,
      atk: 8,
      def: 2,
      reward: { gold: 45, silver: 20, exp: 40 },
    },
    {
      id: 'green_wyrm',
      name: 'Зелёный Вирм',
      title: 'Дыхание гнилых болот',
      art: 'bossWyrm',
      hp: 140,
      atk: 12,
      def: 4,
      reward: { gold: 70, silver: 35, exp: 70 },
    },
    {
      id: 'moor_witch',
      name: 'Ведьма Болот',
      title: 'Шепчущая из тумана',
      art: 'bossWitch',
      hp: 200,
      atk: 16,
      def: 6,
      reward: { gold: 110, silver: 60, exp: 110 },
    },
    {
      id: 'lich',
      name: 'Лич-Архимаг',
      title: 'Хозяин ледяного некрополя',
      art: 'bossLich',
      hp: 320,
      atk: 22,
      def: 9,
      reward: { gold: 200, silver: 120, exp: 200 },
    },
  ],
};
