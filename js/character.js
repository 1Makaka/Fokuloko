/* ============================================================
   FOKULOKO — CHARACTER
   Расчёт характеристик с учётом снаряжения и рендер портретов.
   ============================================================ */

const Character = (() => {

  function equipBonus(hero) {
    const bonus = { def: 0, hp: 0, dmg: 0, dex: 0, str: 0, mag: 0 };
    ['armor', 'weapon'].forEach(slot => {
      const id = hero.equipped[slot];
      if (!id) return;
      const item = GameData.items[id];
      if (!item) return;
      Object.entries(item.bonuses).forEach(([k, v]) => {
        bonus[k] = (bonus[k] || 0) + v;
      });
    });
    return bonus;
  }

  function fullStats(hero) {
    const eq = equipBonus(hero);
    const stats = {
      str: hero.stats.str + (eq.str || 0),
      dex: hero.stats.dex + (eq.dex || 0),
      mag: hero.stats.mag + (eq.mag || 0)
    };
    const tempHero = { ...hero, stats, equipBonus: eq };
    return {
      stats,
      maxHP: GameData.calc.maxHP(tempHero),
      damage: GameData.calc.damage(tempHero),
      defense: GameData.calc.defense(tempHero),
      equipBonus: eq
    };
  }

  function renderPortrait(hero, target) {
    target.innerHTML = GameData.portraits[hero.gender]({
      armor: hero.equipped.armor,
      weapon: hero.equipped.weapon
    });
  }

  return { equipBonus, fullStats, renderPortrait };
})();
