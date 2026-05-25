/* ============================================================
   FOKULOKO — BATTLE
   Пошаговый бой с боссами. Свою «изюминку» даёт механика
   «Сосредоточение» — копит ярость для критического удара.
   ============================================================ */

const Battle = (() => {
  let state = null;

  function log(text, type = '') {
    const host = document.getElementById('battle-log');
    const e = document.createElement('div');
    e.className = 'log-entry ' + (type ? `log-${type}` : '');
    e.textContent = text;
    host.appendChild(e);
    host.scrollTop = host.scrollHeight;
  }

  function updateBars() {
    const heroPct = Math.max(0, (state.heroHP / state.heroMaxHP) * 100);
    const bossPct = Math.max(0, (state.bossHP / state.bossMaxHP) * 100);
    document.getElementById('battle-hero-hp').style.width = heroPct + '%';
    document.getElementById('battle-boss-hp').style.width = bossPct + '%';
    document.getElementById('battle-hero-hp-text').textContent =
      `${Math.max(0, Math.ceil(state.heroHP))}/${state.heroMaxHP}`;
    document.getElementById('battle-boss-hp-text').textContent =
      `${Math.max(0, Math.ceil(state.bossHP))}/${state.bossMaxHP}`;
  }

  function setActionsEnabled(on) {
    ['btn-attack', 'btn-defend', 'btn-focus'].forEach(id => {
      document.getElementById(id).disabled = !on;
    });
  }

  function rand(min, max) { return min + Math.random() * (max - min); }

  function heroAct(action) {
    if (!state || state.ended) return;
    setActionsEnabled(false);

    const hero = state.hero;
    const calc = Character.fullStats(hero);
    const baseDmg = calc.damage;
    let dmg = 0;
    let defense = 0;

    if (action === 'attack') {
      dmg = Math.round(baseDmg * rand(0.85, 1.15));
      let crit = false;
      if (state.focusStacks >= 2 || Math.random() < 0.1) {
        dmg = Math.round(dmg * (state.focusStacks >= 2 ? 2.2 : 1.6));
        crit = true;
        state.focusStacks = 0;
      }
      state.bossHP -= dmg;
      log(`Ты бьёшь ${state.boss.name}а на ${dmg}${crit ? ' урона — критический удар!' : ' урона.'}`, crit ? 'event' : 'hero');
    } else if (action === 'defend') {
      state.guarding = true;
      log('Ты поднимаешь щит и собираешься с силами.', 'event');
    } else if (action === 'focus') {
      state.focusStacks = Math.min(2, state.focusStacks + 1);
      // также небольшое лечение от концентрации
      const heal = Math.round(calc.maxHP * 0.06);
      state.heroHP = Math.min(calc.maxHP, state.heroHP + heal);
      log(`Сосредоточение (${state.focusStacks}/2). Дыхание выровнялось — восстановлено ${heal} HP.`, 'event');
    }

    updateBars();

    if (state.bossHP <= 0) {
      victory();
      return;
    }

    // ход босса с задержкой для драматизма
    setTimeout(() => bossAct(), 650);
  }

  function bossAct() {
    if (!state || state.ended) return;
    const hero = state.hero;
    const calc = Character.fullStats(hero);
    let dmg = Math.round(state.boss.dmg * rand(0.85, 1.2));

    // защита снижает урон
    dmg = Math.max(1, dmg - calc.defense);
    if (state.guarding) {
      dmg = Math.max(1, Math.floor(dmg * 0.35));
      state.guarding = false;
      log(`${state.boss.name} обрушивает удар — щит гасит большую часть. Получено ${dmg} урона.`, 'boss');
    } else {
      log(`${state.boss.name} наносит ${dmg} урона.`, 'boss');
    }
    state.heroHP -= dmg;
    updateBars();

    if (state.heroHP <= 0) {
      defeat();
      return;
    }
    setActionsEnabled(true);
  }

  function victory() {
    state.ended = true;
    setActionsEnabled(false);
    document.getElementById('btn-flee').disabled = false;

    const hero = state.hero;
    const r = state.boss.reward;
    hero.gold += r.gold;
    hero.silver += r.silver;
    hero.xp += r.xp;

    let leveled = false;
    while (hero.xp >= GameData.calc.xpToNext(hero.level)) {
      hero.xp -= GameData.calc.xpToNext(hero.level);
      hero.level += 1;
      hero.stats.str += 2;
      hero.stats.dex += 2;
      hero.stats.mag += 1;
      leveled = true;
    }
    hero.hp = Character.fullStats(hero).maxHP;
    if (!hero.defeatedBosses.includes(state.boss.id)) {
      hero.defeatedBosses.push(state.boss.id);
    }
    Auth.saveHero(hero);

    log(`✦ ПОБЕДА! ${state.boss.name} повержен.`, 'win');
    log(`Награда: ${r.gold} золота, ${r.silver} серебра, ${r.xp} опыта.`, 'event');
    if (leveled) log(`Ты достиг ${hero.level}-го уровня. Сила прибывает!`, 'event');

    setTimeout(() => App.toast(`Победа! +${r.gold} ⚜  +${r.silver} ◈`, 'good'), 200);
    setTimeout(() => endBattle(), 2200);
  }

  function defeat() {
    state.ended = true;
    setActionsEnabled(false);
    document.getElementById('btn-flee').disabled = false;
    log(`✦ Тьма поглотила тебя. ${state.boss.name} торжествует...`, 'lose');
    log('Ты пробуждаешься у древнего святилища. Серебро — цена за жизнь.', 'event');
    const hero = state.hero;
    const lost = Math.min(hero.silver, 5);
    hero.silver -= lost;
    hero.hp = Math.floor(Character.fullStats(hero).maxHP * 0.5);
    Auth.saveHero(hero);
    setTimeout(() => App.toast(`Поражение. Утеряно ${lost} серебра.`, 'bad'), 200);
    setTimeout(() => endBattle(), 2600);
  }

  function endBattle() {
    document.getElementById('boss-battle-view').classList.add('hidden');
    document.getElementById('boss-list-view').classList.remove('hidden');
    App.refreshHeader();
    Bosses.render();
    state = null;
  }

  function start(bossId, hero) {
    const boss = GameData.bosses.find(b => b.id === bossId);
    if (!boss) return;
    if (hero.level < boss.minLevel) {
      App.toast('Ты ещё слишком слаб для этого врага.', 'bad');
      return;
    }
    const calc = Character.fullStats(hero);
    state = {
      hero,
      boss,
      heroHP: calc.maxHP,
      heroMaxHP: calc.maxHP,
      bossHP: boss.hp,
      bossMaxHP: boss.hp,
      focusStacks: 0,
      guarding: false,
      ended: false
    };

    document.getElementById('boss-list-view').classList.add('hidden');
    document.getElementById('boss-battle-view').classList.remove('hidden');

    document.getElementById('battle-hero-portrait').innerHTML = GameData.portraits[hero.gender]({
      armor: hero.equipped.armor,
      weapon: hero.equipped.weapon
    });
    document.getElementById('battle-boss-portrait').innerHTML =
      `<div style="font-size:120px;line-height:180px;filter:drop-shadow(0 0 16px rgba(176,58,46,0.6))">${boss.emoji}</div>`;
    document.getElementById('battle-hero-name').textContent = hero.name;
    document.getElementById('battle-boss-name').textContent = boss.name;
    document.getElementById('battle-log').innerHTML = '';
    log(`✦ ${boss.name} (${boss.title}) выходит из тени.`, 'event');
    log('Твой ход.', '');
    updateBars();
    setActionsEnabled(true);
    document.getElementById('btn-flee').disabled = false;
  }

  function flee() {
    if (!state) return;
    if (!state.ended) {
      log('Ты отступаешь во мрак...', 'event');
      Auth.saveHero(state.hero);
    }
    endBattle();
  }

  function bindActions() {
    document.getElementById('btn-attack').onclick = () => heroAct('attack');
    document.getElementById('btn-defend').onclick = () => heroAct('defend');
    document.getElementById('btn-focus').onclick = () => heroAct('focus');
    document.getElementById('btn-flee').onclick = () => flee();
  }

  return { start, bindActions };
})();

const Bosses = (() => {
  function render() {
    const hero = Auth.getHero();
    const grid = document.getElementById('boss-grid');
    grid.innerHTML = '';
    GameData.bosses.forEach(b => {
      const locked = hero.level < b.minLevel;
      const defeated = hero.defeatedBosses.includes(b.id);
      const el = document.createElement('div');
      el.className = 'boss-card' + (locked ? ' locked' : '');
      el.innerHTML = `
        <div class="boss-emblem">${b.emoji}</div>
        <h3 class="boss-name">${b.name}${defeated ? ' ✓' : ''}</h3>
        <p class="boss-title">${b.title}</p>
        <div class="boss-stats">
          <div>HP <b>${b.hp}</b></div>
          <div>Урон <b>${b.dmg}</b></div>
          <div>Ур. <b>${b.minLevel}+</b></div>
        </div>
        <div class="boss-rewards">
          <span class="gold-rwd">+${b.reward.gold} ⚜</span>
          <span class="silver-rwd">+${b.reward.silver} ◈</span>
        </div>
        <button class="btn-engage" data-boss="${b.id}" ${locked ? 'disabled' : ''}>
          ${locked ? `Нужен ${b.minLevel} ур.` : 'Сразиться'}
        </button>
      `;
      grid.appendChild(el);
    });
  }
  return { render };
})();
