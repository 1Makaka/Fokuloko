/* ================================================================
   Fokuloko — game flow, UI wiring, wave combat with action bar.
   ================================================================ */
(() => {
  /* ------------------ Constants ------------------ */
  const RAGE_GAIN_STRIKE  = 15;
  const RAGE_GAIN_BLOCK   = 8;
  const RAGE_COST_HEAVY   = 40;
  const RAGE_MAX          = 100;
  const POTION_HEAL_PCT   = 0.5;   // heals 50% of max HP
  const BLOCK_MITIGATION  = 0.55;  // -55% incoming damage next turn
  const WAVE_HEAL_PCT     = 0.4;   // restore 40% of max HP between waves

  /* ------------------ State ------------------ */
  const state = {
    session: null,         // { token, username, gender, offline }
    player: null,          // persisted character state
    currentBoss: null,
    combat: null,          // active combat encounter
  };

  /* ------------------ DOM helpers ------------------ */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function toast(msg, isError = false) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.toggle('error', isError);
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function showScreen(name) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $('#screen-' + name).classList.add('active');
    // Update bottom nav highlight (skip while in fight)
    const navTarget = name === 'fight' ? 'menu' : name;
    $$('.bottom-nav .nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.screen === navTarget);
    });
    if (name === 'menu')      renderMenu();
    if (name === 'character') renderCharacter();
    if (name === 'shop')      renderShop();
  }

  function showBottomNav(show) {
    const nav = $('#bottom-nav');
    if (show) nav.removeAttribute('hidden');
    else nav.setAttribute('hidden', '');
    document.body.classList.toggle('in-game', !!show);
  }

  /* ------------------ Particles ------------------ */
  function spawnEmbers(count = 28) {
    const layer = $('#particles');
    layer.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const e = document.createElement('div');
      e.className = 'ember';
      e.style.left = (Math.random() * 100) + '%';
      const dur = 8 + Math.random() * 14;
      e.style.animationDuration = dur + 's';
      e.style.animationDelay = (-Math.random() * dur) + 's';
      e.style.width = e.style.height = (1 + Math.random() * 2.4) + 'px';
      layer.appendChild(e);
    }
  }

  /* ------------------ Auth ------------------ */
  function initAuth() {
    SVG.inject('.gender-art[data-gender="male"]',   SVG.heroMale());
    SVG.inject('.gender-art[data-gender="female"]', SVG.heroFemale());

    $$('.auth-tab').forEach(t => {
      t.addEventListener('click', () => {
        $$('.auth-tab').forEach(x => x.classList.remove('active'));
        $$('.auth-form').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        $('#form-' + t.dataset.tab).classList.add('active');
      });
    });

    $('#form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const err = $('#login-error'); err.textContent = '';
      try {
        const r = await API.login({ username: fd.get('username'), password: fd.get('password') });
        state.session = API.currentSession();
        await enterGame(r.state);
      } catch (ex) { err.textContent = ex.message; }
    });

    $('#form-register').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const err = $('#register-error'); err.textContent = '';
      try {
        const r = await API.register({
          username: fd.get('username'),
          password: fd.get('password'),
          gender:   fd.get('gender'),
        });
        state.session = API.currentSession();
        await enterGame(r.state);
      } catch (ex) { err.textContent = ex.message; }
    });
  }

  async function enterGame(loadedState) {
    state.player = loadedState && typeof loadedState === 'object'
      ? sanitizePlayer(loadedState)
      : JSON.parse(JSON.stringify(DATA.starter));
    try { await API.save(state.player); } catch {}
    showBottomNav(true);
    showScreen('menu');
    toast('Добро пожаловать, ' + state.session.username + '!');
  }

  function sanitizePlayer(p) {
    const base = JSON.parse(JSON.stringify(DATA.starter));
    return {
      ...base, ...p,
      equipment: { ...base.equipment, ...(p.equipment || {}) },
      ownedSets: Array.isArray(p.ownedSets) ? p.ownedSets : [],
      potions: typeof p.potions === 'number' ? p.potions : base.potions,
    };
  }

  async function saveSoon() {
    clearTimeout(saveSoon._t);
    saveSoon._t = setTimeout(async () => { try { await API.save(state.player); } catch {} }, 150);
  }

  /* ------------------ Top bar / resources ------------------ */
  function syncResources() {
    const p = state.player;
    ['res-gold', 'res-gold-2', 'res-gold-3', 'res-gold-4'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = p.gold;
    });
    ['res-silver', 'res-silver-2', 'res-silver-3', 'res-silver-4'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = p.silver;
    });
  }
  function renderTopBar() {
    const p = state.player;
    $('#top-name').textContent  = state.session.username;
    $('#top-level').textContent = p.level;
    SVG.inject('#top-portrait', SVG.portrait(state.session.gender));
    syncResources();
  }

  /* ------------------ Menu / Boss list ------------------ */
  function renderMenu() {
    renderTopBar();
    const list = $('#boss-list');
    list.innerHTML = '';
    DATA.bosses.forEach(b => {
      const totalEnemies = b.waves.reduce((n, w) => n + w.enemies.length, 0);
      const card = document.createElement('div');
      card.className = 'boss-card';
      card.innerHTML = `
        <div class="boss-art"></div>
        <div class="boss-name">${b.name}</div>
        <div class="boss-title">${b.title}</div>
        <div class="boss-waves">
          ${b.waves.map((w, i) => `
            <div class="boss-wave-row ${w.isBoss ? 'is-boss' : ''}">
              <span>Волна ${i + 1}</span>
              <span>${w.label}${w.enemies.length > 1 ? ` × ${w.enemies.length}` : ''}</span>
            </div>
          `).join('')}
        </div>
        <div class="boss-reward">Награда за рейд: <b>${b.reward.gold}◈</b> · <b>${b.reward.silver}◇</b> · ${b.reward.exp} опыта</div>
        <button class="btn-primary"><span class="btn-text">Начать рейд (${totalEnemies} врагов)</span></button>
      `;
      card.querySelector('.boss-art').innerHTML = SVG[b.art]();
      card.querySelector('button').addEventListener('click', () => startEncounter(b));
      list.appendChild(card);
    });
  }

  /* ====================================================================
     Wave combat
     ==================================================================== */
  function effectiveStats() {
    const p = state.player;
    return { hp: p.hp, atk: p.atk, def: p.def };
  }

  function startEncounter(boss) {
    state.currentBoss = boss;
    const me = effectiveStats();
    state.combat = {
      bossRef: boss,
      waveIdx: 0,
      player: {
        maxHp: me.hp, hp: me.hp, atk: me.atk, def: me.def,
        rage: 0, blocking: false, potions: state.player.potions,
      },
      enemies: [],
      targetIdx: 0,
      over: false,
      lock: true, // locked until wave intro plays
    };
    $('#fight-title').textContent = boss.name;
    $('#fight-player-name').textContent = state.session.username;
    SVG.inject('#fight-player-art', state.session.gender === 'female' ? SVG.heroFemale() : SVG.heroMale());
    $('#combat-log').innerHTML = '';
    pushLog(`Ты бросаешь вызов <b>${boss.name}</b> — впереди ${boss.waves.length} волн(ы).`);
    showScreen('fight');
    // start wave 0 after a small delay
    setTimeout(() => beginWave(0), 300);
  }

  function beginWave(idx) {
    const c = state.combat;
    if (!c) return;
    c.waveIdx = idx;
    const wave = c.bossRef.waves[idx];
    c.enemies = wave.enemies.map(e => ({ ...e, maxHp: e.hp, hp: e.hp, alive: true }));
    c.targetIdx = 0;
    c.lock = true;
    $('#wave-pill').textContent = `волна ${idx + 1} / ${c.bossRef.waves.length}`;
    $('#wave-banner').innerHTML = `<b>${wave.label}</b> · враги впереди: ${wave.enemies.length}`;
    renderEnemyColumn();
    updatePlayerUi();
    showWaveOverlay(`Волна ${idx + 1}`, wave.label, () => {
      c.lock = false;
      updateActionAvailability();
    });
    pushLog(`<i>Волна ${idx + 1}: ${wave.label}.</i>`, 'wave');
  }

  function showWaveOverlay(label, title, done) {
    const ov = $('#wave-overlay');
    $('#wave-overlay-label').textContent = label;
    $('#wave-overlay-title').textContent = title;
    ov.classList.add('show');
    setTimeout(() => {
      ov.classList.remove('show');
      setTimeout(() => done && done(), 350);
    }, 1100);
  }

  function renderEnemyColumn() {
    const c = state.combat;
    const col = $('#enemy-column');
    col.innerHTML = '';
    c.enemies.forEach((e, idx) => {
      const card = document.createElement('div');
      card.className = 'enemy-card' + (e.isBoss || c.bossRef.waves[c.waveIdx].isBoss ? ' is-boss' : '') + (!e.alive ? ' dead' : '');
      card.innerHTML = `
        <div class="fighter-art"></div>
        <div class="enemy-meta">
          <div class="enemy-name">${e.name}</div>
          <div class="hp-bar"><div class="hp-fill enemy"></div><div class="hp-text"></div></div>
        </div>
        <div class="target-pick">◉ цель</div>
      `;
      card.querySelector('.fighter-art').innerHTML = SVG[e.art] ? SVG[e.art]() : '';
      card.addEventListener('click', () => {
        if (!e.alive || c.over || c.lock) return;
        c.targetIdx = idx;
        renderEnemyColumn();
      });
      col.appendChild(card);
    });
    updateEnemyBars();
    highlightTarget();
  }

  function updateEnemyBars() {
    const c = state.combat;
    $$('#enemy-column .enemy-card').forEach((card, i) => {
      const e = c.enemies[i];
      const fill = card.querySelector('.hp-fill');
      const txt = card.querySelector('.hp-text');
      const pct = Math.max(0, (e.hp / e.maxHp) * 100);
      if (fill) fill.style.width = pct + '%';
      if (txt) txt.textContent = `${Math.max(0, e.hp)} / ${e.maxHp}`;
      card.classList.toggle('dead', !e.alive);
    });
  }

  function highlightTarget() {
    const c = state.combat;
    $$('#enemy-column .enemy-card').forEach((card, i) => {
      card.classList.toggle('targeted', i === c.targetIdx && c.enemies[i].alive);
    });
  }

  function updatePlayerUi() {
    const c = state.combat;
    if (!c) return;
    const pct = Math.max(0, (c.player.hp / c.player.maxHp) * 100);
    $('#player-hp').style.width = pct + '%';
    $('#player-hp-text').textContent = `${Math.max(0, c.player.hp)} / ${c.player.maxHp}`;
    $('#player-rage').style.width = (c.player.rage / RAGE_MAX) * 100 + '%';
    $('#player-rage-text').textContent = `${c.player.rage} / ${RAGE_MAX} ярости`;
    $('#potion-count').textContent = c.player.potions;
    $('.player-fighter').classList.toggle('blocking', c.player.blocking);
  }

  function updateActionAvailability() {
    const c = state.combat;
    if (!c) return;
    const dead = c.over || c.lock;
    $('[data-action="strike"]').disabled = dead;
    $('[data-action="heavy"]').disabled  = dead || c.player.rage < RAGE_COST_HEAVY;
    $('[data-action="block"]').disabled  = dead || c.player.blocking;
    $('[data-action="potion"]').disabled = dead || c.player.potions <= 0 || c.player.hp >= c.player.maxHp;
  }

  function pushLog(html, cls = '') {
    const log = $('#combat-log');
    const line = document.createElement('div');
    line.className = 'log-line ' + cls;
    line.innerHTML = html;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function roll(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function damage(atk, def, { critChance = 0.12, critMult = 1.8, variance = 0.4 } = {}) {
    const base = Math.max(1, atk - Math.floor(def * 0.5));
    const v = Math.floor(base * variance);
    const r = base + roll(-Math.floor(v / 2), v);
    const crit = Math.random() < critChance;
    return { value: Math.max(1, crit ? Math.floor(r * critMult) : r), crit };
  }

  function currentTarget() {
    const c = state.combat;
    if (!c) return null;
    // If current target dead, pick the first alive
    if (!c.enemies[c.targetIdx]?.alive) {
      const i = c.enemies.findIndex(e => e.alive);
      c.targetIdx = i;
    }
    return c.enemies[c.targetIdx] || null;
  }

  /* ----- player actions ----- */
  function playerStrike() {
    const c = state.combat;
    const t = currentTarget();
    if (!t) return;
    c.lock = true;
    updateActionAvailability();
    const me = $('#fight-player-art');
    me.classList.add('attack'); setTimeout(() => me.classList.remove('attack'), 400);
    const hit = damage(c.player.atk, t.def);
    c.player.rage = Math.min(RAGE_MAX, c.player.rage + RAGE_GAIN_STRIKE);
    setTimeout(() => {
      applyDamageToEnemy(t, hit.value, hit.crit, false);
      enemyTurnIfAlive();
    }, 220);
  }

  function playerHeavy() {
    const c = state.combat;
    const t = currentTarget();
    if (!t || c.player.rage < RAGE_COST_HEAVY) return;
    c.lock = true;
    updateActionAvailability();
    c.player.rage -= RAGE_COST_HEAVY;
    const me = $('#fight-player-art');
    me.classList.add('attack'); setTimeout(() => me.classList.remove('attack'), 400);
    const hit = damage(c.player.atk * 2.1, t.def, { critChance: 0.25, critMult: 2.0, variance: 0.5 });
    setTimeout(() => {
      applyDamageToEnemy(t, hit.value, hit.crit, true);
      enemyTurnIfAlive();
    }, 240);
  }

  function playerBlock() {
    const c = state.combat;
    c.player.blocking = true;
    c.player.rage = Math.min(RAGE_MAX, c.player.rage + RAGE_GAIN_BLOCK);
    pushLog(`Ты поднимаешь защиту — следующая атака пройдёт почти впустую.`);
    updatePlayerUi();
    enemyTurnIfAlive();
  }

  function playerPotion() {
    const c = state.combat;
    if (c.player.potions <= 0) return;
    c.player.potions -= 1;
    const heal = Math.floor(c.player.maxHp * POTION_HEAL_PCT);
    c.player.hp = Math.min(c.player.maxHp, c.player.hp + heal);
    state.player.potions = c.player.potions; // persist
    saveSoon();
    pushLog(`Ты выпиваешь зелье и восстанавливаешь <b>${heal}</b> здоровья.`, 'heal');
    updatePlayerUi();
    enemyTurnIfAlive();
  }

  function applyDamageToEnemy(t, value, crit, heavy) {
    t.hp -= value;
    updateEnemyBars();
    const verb = heavy ? '<i>обрушиваешь сокрушительный</i>' : crit ? '<i>наносишь критический</i>' : 'бьёшь';
    pushLog(`Ты ${verb} удар по <b>${t.name}</b> на <b>${value}</b>.`, crit || heavy ? 'crit' : '');
    if (t.hp <= 0) {
      t.alive = false;
      const card = $$('#enemy-column .enemy-card')[state.combat.enemies.indexOf(t)];
      const art = card?.querySelector('.fighter-art');
      if (art) art.classList.add('dying');
      pushLog(`<b>${t.name}</b> повержен.`, 'crit');
    }
  }

  /* ----- enemy turn ----- */
  function enemyTurnIfAlive() {
    const c = state.combat;
    // If wave cleared, advance
    if (c.enemies.every(e => !e.alive)) {
      return setTimeout(advanceWave, 600);
    }
    setTimeout(() => enemyTurn(), 500);
  }

  function enemyTurn() {
    const c = state.combat;
    if (!c || c.over) return;
    const attackers = c.enemies.filter(e => e.alive);
    let delay = 0;
    attackers.forEach((e) => {
      delay += 320;
      setTimeout(() => doEnemyAttack(e), delay);
    });
    setTimeout(() => {
      c.player.blocking = false;
      c.lock = false;
      updatePlayerUi();
      updateActionAvailability();
    }, delay + 350);
  }

  function doEnemyAttack(e) {
    const c = state.combat;
    if (!c || c.over || !e.alive) return;
    const idx = c.enemies.indexOf(e);
    const card = $$('#enemy-column .enemy-card')[idx];
    const art = card?.querySelector('.fighter-art');
    if (art) { art.classList.add('attack'); setTimeout(() => art.classList.remove('attack'), 400); }

    let { value, crit } = damage(e.atk, c.player.def);
    if (c.player.blocking) value = Math.max(1, Math.floor(value * (1 - BLOCK_MITIGATION)));
    c.player.hp -= value;
    $('#fight-player-art').classList.add('hit');
    setTimeout(() => $('#fight-player-art').classList.remove('hit'), 400);
    pushLog(`${e.name} ${crit ? '<i>пробивает</i>' : 'наносит'} удар на <b>${value}</b>.`, 'dmg-in');
    updatePlayerUi();
    if (c.player.hp <= 0) finishEncounter(false);
  }

  function advanceWave() {
    const c = state.combat;
    if (!c || c.over) return;
    const next = c.waveIdx + 1;
    if (next >= c.bossRef.waves.length) return finishEncounter(true);
    // partial heal between waves
    const heal = Math.floor(c.player.maxHp * WAVE_HEAL_PCT);
    c.player.hp = Math.min(c.player.maxHp, c.player.hp + heal);
    c.player.rage = Math.min(RAGE_MAX, c.player.rage + 20);
    pushLog(`Между волнами ты переводишь дыхание (+${heal} ❤, +20 ярости).`, 'heal');
    updatePlayerUi();
    setTimeout(() => beginWave(next), 500);
  }

  function finishEncounter(victory) {
    const c = state.combat;
    c.over = true;
    updateActionAvailability();
    if (victory) {
      const r = c.bossRef.reward;
      state.player.gold   += r.gold;
      state.player.silver += r.silver;
      state.player.exp    += r.exp;
      while (state.player.exp >= state.player.expToNext) {
        state.player.exp -= state.player.expToNext;
        state.player.level += 1;
        state.player.expToNext = Math.floor(state.player.expToNext * 1.5);
        state.player.hp  += 12;
        state.player.atk += 2;
        state.player.def += 1;
        pushLog(`<b>Уровень повышен!</b> Теперь ты на ${state.player.level} уровне.`, 'crit');
      }
      pushLog(`<b>Рейд завершён!</b> +${r.gold}◈ · +${r.silver}◇ · +${r.exp} опыта.`, 'win');
      toast('Победа!');
    } else {
      const lostG = Math.min(state.player.gold, Math.floor(state.player.gold * 0.05));
      state.player.gold -= lostG;
      pushLog(`Ты пал в бою. Потеряно ${lostG}◈. Возвращайся, когда наберёшь сил.`, 'lose');
      toast('Поражение…', true);
    }
    saveSoon();
    renderTopBar();
  }

  /* ------------------ Character ------------------ */
  function renderCharacter() {
    renderTopBar();
    const p = state.player;
    SVG.inject('#char-art', state.session.gender === 'female' ? SVG.heroFemale() : SVG.heroMale());
    $('#char-name-plate').textContent = state.session.username;
    $('#stat-level').textContent = p.level;
    $('#stat-exp').textContent   = `${p.exp} / ${p.expToNext}`;
    $('#exp-fill').style.width   = Math.min(100, (p.exp / p.expToNext) * 100) + '%';
    $('#stat-hp').textContent    = p.hp;
    $('#stat-atk').textContent   = p.atk;
    $('#stat-def').textContent   = p.def;
    $('#stat-potions').textContent = p.potions;
    const eq = p.equipment;
    [['head','#eq-head'],['armor','#eq-armor'],['weapon','#eq-weapon'],['boots','#eq-boots']].forEach(([k, sel]) => {
      const el = $(sel);
      const slot = el.closest('.equip-slot');
      if (eq[k]) { el.textContent = eq[k]; slot.classList.add('has-item'); }
      else       { el.textContent = '—';   slot.classList.remove('has-item'); }
    });
  }

  /* ------------------ Shop ------------------ */
  const POTION_PRICE = { gold: 20, silver: 0 };

  function renderShop() {
    renderTopBar();
    const extras = $('#shop-extras');
    extras.innerHTML = '';
    const potion = document.createElement('div');
    potion.className = 'shop-extra';
    potion.innerHTML = `
      <div class="shop-extra-icon">🧪</div>
      <div class="shop-extra-body">
        <div class="shop-extra-name">Зелье исцеления</div>
        <div class="shop-extra-sub">Восстанавливает 50% здоровья в бою</div>
      </div>
      <div class="shop-price"><div class="res res-gold"><span class="res-icon">◈</span><span>${POTION_PRICE.gold}</span></div></div>
      <button class="shop-buy">Купить</button>
    `;
    potion.querySelector('.shop-buy').addEventListener('click', () => {
      if (state.player.gold < POTION_PRICE.gold) return toast('Не хватает золота', true);
      state.player.gold -= POTION_PRICE.gold;
      state.player.potions += 1;
      toast('Зелье добавлено в сумку');
      syncResources(); saveSoon(); renderShop();
    });
    extras.appendChild(potion);

    const wrap = $('#shop-sets');
    wrap.innerHTML = '';
    DATA.shopSets.forEach(set => {
      const owned = state.player.ownedSets.includes(set.id);
      const canAfford = state.player.gold >= set.price.gold && state.player.silver >= set.price.silver;
      const card = document.createElement('div');
      card.className = 'shop-set';
      card.innerHTML = `
        <div class="shop-set-head">
          <div class="shop-set-name">${set.name}</div>
          <div class="shop-set-quality ${set.quality}">Обычное</div>
        </div>
        <div class="shop-set-desc">${set.desc}</div>
        <div class="shop-set-items">
          <div class="it"><div class="it-label">Голова</div><div class="it-name">${set.items.head}</div></div>
          <div class="it"><div class="it-label">Доспех</div><div class="it-name">${set.items.armor}</div></div>
          <div class="it"><div class="it-label">Оружие</div><div class="it-name">${set.items.weapon}</div></div>
          <div class="it"><div class="it-label">Сапоги</div><div class="it-name">${set.items.boots}</div></div>
        </div>
        <div class="shop-set-bonus">+${set.bonus.hp} ❤ · +${set.bonus.atk} ⚔ · +${set.bonus.def} 🛡</div>
        <div class="shop-set-footer">
          <div class="shop-price">
            ${set.price.gold   ? `<div class="res res-gold"><span class="res-icon">◈</span><span>${set.price.gold}</span></div>`   : ''}
            ${set.price.silver ? `<div class="res res-silver"><span class="res-icon">◇</span><span>${set.price.silver}</span></div>` : ''}
          </div>
          <button class="shop-buy ${owned ? 'owned' : ''}" ${owned || !canAfford ? 'disabled' : ''}>
            ${owned ? 'Надето' : 'Купить'}
          </button>
        </div>
      `;
      card.querySelector('.shop-buy').addEventListener('click', () => buySet(set));
      wrap.appendChild(card);
    });
  }

  function buySet(set) {
    const p = state.player;
    if (p.ownedSets.includes(set.id)) return;
    if (p.gold < set.price.gold || p.silver < set.price.silver) return toast('Не хватает монет', true);
    p.gold   -= set.price.gold;
    p.silver -= set.price.silver;
    p.ownedSets.push(set.id);
    p.equipment = { ...set.items };
    p.hp  += set.bonus.hp;
    p.atk += set.bonus.atk;
    p.def += set.bonus.def;
    toast(`Куплено: ${set.name}`);
    saveSoon();
    renderShop();
  }

  /* ------------------ Logout ------------------ */
  function logout() {
    API.logout();
    state.session = null;
    state.player = null;
    $('#form-login').reset();
    $('#form-register').reset();
    showBottomNav(false);
    showScreen('auth');
  }

  /* ------------------ Wiring ------------------ */
  function wireNav() {
    document.body.addEventListener('click', (e) => {
      const t = e.target.closest('[data-goto]');
      if (!t) return;
      const target = t.dataset.goto;
      // ignore nav while wave overlay is up or combat is locked? Only allow leaving fight via back btn / nav
      showScreen(target);
    });
    $('#btn-logout').addEventListener('click', logout);

    // Action bar
    $$('.action').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const c = state.combat;
        if (!c || c.over || c.lock) return;
        const a = btn.dataset.action;
        if (a === 'strike') return playerStrike();
        if (a === 'heavy')  return playerHeavy();
        if (a === 'block')  return playerBlock();
        if (a === 'potion') return playerPotion();
      });
    });
  }

  function wireBottomNav() {
    SVG.inject('.bottom-nav .nav-icon[data-icon="battles"]', SVG.iconNavBattles());
    SVG.inject('.bottom-nav .nav-icon[data-icon="char"]',    SVG.iconNavChar());
    SVG.inject('.bottom-nav .nav-icon[data-icon="shop"]',    SVG.iconNavShop());
  }

  /* ------------------ Server status ------------------ */
  function initServerStatus() {
    API.onStatus((on) => {
      const dot = $('#status-dot');
      const txt = $('#status-text');
      if (!dot) return;
      dot.classList.toggle('online', on);
      dot.classList.toggle('offline', !on);
      txt.textContent = on ? 'онлайн · прогресс синхронизирован' : 'оффлайн · прогресс сохраняется локально';
    });
    API.startPing();
  }

  /* ------------------ Boot ------------------ */
  async function boot() {
    spawnEmbers();
    initAuth();
    wireNav();
    wireBottomNav();
    initServerStatus();

    await new Promise(r => setTimeout(r, 250));
    const session = API.currentSession();
    if (session) {
      state.session = session;
      try {
        const remote = await API.load();
        await enterGame(remote);
        return;
      } catch {
        API.logout();
      }
    }
    showBottomNav(false);
    showScreen('auth');
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
