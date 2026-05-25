/* ================================================================
   Fokuloko — Static game data
   Resources: gold (◈) and silver (◇).
   Each boss encounter is a *wave run*: minion squads first, boss last.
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
    potions: 2,
    equipment: { head: null, armor: null, weapon: null, boots: null },
    ownedSets: [],
  },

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

  // Each boss is a multi-stage run. waves[] are fought sequentially.
  // The last wave is always the boss itself.
  bosses: [
    {
      id: 'skeleton_king',
      name: 'Костяной Король',
      title: 'Владыка забытого склепа',
      art: 'bossSkeleton',
      reward: { gold: 45, silver: 20, exp: 40 },
      waves: [
        {
          label: 'Стража склепа',
          enemies: [
            { name: 'Скелет-страж',  art: 'minionSkelWarrior', hp: 32, atk: 5, def: 1 },
            { name: 'Скелет-страж',  art: 'minionSkelWarrior', hp: 32, atk: 5, def: 1 },
          ],
        },
        {
          label: 'Костяной Король',
          isBoss: true,
          enemies: [
            { name: 'Костяной Король', art: 'bossSkeleton', hp: 90, atk: 8, def: 2 },
          ],
        },
      ],
    },
    {
      id: 'green_wyrm',
      name: 'Зелёный Вирм',
      title: 'Дыхание гнилых болот',
      art: 'bossWyrm',
      reward: { gold: 70, silver: 35, exp: 70 },
      waves: [
        {
          label: 'Болотные бесы',
          enemies: [
            { name: 'Болотный бес', art: 'minionImp', hp: 36, atk: 6, def: 2 },
            { name: 'Болотный бес', art: 'minionImp', hp: 36, atk: 6, def: 2 },
            { name: 'Бес-вожак',    art: 'minionImp', hp: 48, atk: 8, def: 2 },
          ],
        },
        {
          label: 'Зелёный Вирм',
          isBoss: true,
          enemies: [
            { name: 'Зелёный Вирм', art: 'bossWyrm', hp: 160, atk: 12, def: 4 },
          ],
        },
      ],
    },
    {
      id: 'moor_witch',
      name: 'Ведьма Болот',
      title: 'Шепчущая из тумана',
      art: 'bossWitch',
      reward: { gold: 110, silver: 60, exp: 110 },
      waves: [
        {
          label: 'Послушники культа',
          enemies: [
            { name: 'Культист',       art: 'minionCultist', hp: 44, atk: 7, def: 3 },
            { name: 'Культист',       art: 'minionCultist', hp: 44, atk: 7, def: 3 },
          ],
        },
        {
          label: 'Тёмные прихвостни',
          enemies: [
            { name: 'Старший культист', art: 'minionCultist', hp: 60, atk: 10, def: 4 },
            { name: 'Болотный бес',     art: 'minionImp',     hp: 50, atk: 9,  def: 2 },
          ],
        },
        {
          label: 'Ведьма Болот',
          isBoss: true,
          enemies: [
            { name: 'Ведьма Болот', art: 'bossWitch', hp: 220, atk: 16, def: 6 },
          ],
        },
      ],
    },
    {
      id: 'lich',
      name: 'Лич-Архимаг',
      title: 'Хозяин ледяного некрополя',
      art: 'bossLich',
      reward: { gold: 200, silver: 120, exp: 200 },
      waves: [
        {
          label: 'Призрачные слуги',
          enemies: [
            { name: 'Призрак',        art: 'minionWraith', hp: 55, atk: 10, def: 3 },
            { name: 'Призрак',        art: 'minionWraith', hp: 55, atk: 10, def: 3 },
          ],
        },
        {
          label: 'Гвардия некрополя',
          enemies: [
            { name: 'Костяной рыцарь', art: 'minionSkelWarrior', hp: 80, atk: 12, def: 5 },
            { name: 'Старший культист',art: 'minionCultist',     hp: 70, atk: 11, def: 4 },
            { name: 'Призрак',         art: 'minionWraith',      hp: 65, atk: 12, def: 3 },
          ],
        },
        {
          label: 'Лич-Архимаг',
          isBoss: true,
          enemies: [
            { name: 'Лич-Архимаг', art: 'bossLich', hp: 360, atk: 22, def: 9 },
          ],
        },
      ],
    },
  ],
};
