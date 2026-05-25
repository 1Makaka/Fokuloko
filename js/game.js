/* ================================================================
   Fokuloko — game flow, UI wiring, combat loop.
   ================================================================ */
(() => {
  /* ------------------ State ------------------ */
  const state = {
    session: null,         // { token, username, gender, offline }
    player: null,          // full game state from DATA.starter
    currentBoss: null,
    combat: null,
  };

  /* ------------------ Helpers ------------------ */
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
    // refresh dynamic content per screen
    if (name === 'menu')      renderTopBar();
    if (name === 'bosses')    renderBossList();
    if (name === 'character') renderCharacter();
    if (name === 'shop')      renderShop();
  }

  /* ------------------ Ambient particles ------------------ */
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

  /* ------------------ Auth UI ------------------ */
  function initAuth() {
    // initial gender previews
    SVG.inject($('.gender-art[data-gender="male"]'),   SVG.heroMale());
    SVG.inject($('.gender-art[data-gender="female"]'), SVG.heroFemale());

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
        const r = await API.login({
          username: fd.get('username'),
          password: fd.get('password'),
        });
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

  /* ------------------ Enter game ------------------ */
  async function enterGame(loadedState) {
    if (loadedState && typeof loadedState === 'object') {
      state.player = sanitizePlayer(loadedState);
    } else {
      state.player = JSON.parse(JSON.stringify(DATA.starter));
      // Persist initial state to server/local
      try { await API.save(state.player); } catch {}
    }
    showScreen('menu');
    toast('Добро пожаловать, ' + state.session.username + '!');
  }

  function sanitizePlayer(p) {
    const base = JSON.parse(JSON.stringify(DATA.starter));
    return {
      ...base, ...p,
      equipment: { ...base.equipment, ...(p.equipment || {}) },
      ownedSets: Array.isArray(p.ownedSets) ? p.ownedSets : [],
    };
  }

  async function saveSoon() {
    clearTimeout(saveSoon._t);
    saveSoon._t = setTimeout(async () => {
      try { await API.save(state.player); } catch (e) { /* swallow */ }
    }, 150);
  }

  /* ------------------ Top bar / resources ------------------ */
  function renderTopBar() {
    const p = state.player;
    $('#top-name').textContent  = state.session.username;
    $('#top-level').textContent = p.level;
    SVG.inject('#top-portrait', SVG.portrait(state.session.gender));
    // resources on every screen mirror
    ['res-gold', 'res-gold-2', 'res-gold-3', 'res-gold-4'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = p.gold;
    });
    ['res-silver', 'res-silver-2', 'res-silver-3', 'res-silver-4'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = p.silver;
    });
  }

  /* ------------------ Boss list ------------------ */
  function renderBossList() {
    renderTopBar();
    const list = $('#boss-list');
    list.innerHTML = '';
    DATA.bosses.forEach(b => {
      const card = document.createElement('div');
      card.className = 'boss-card';
      card.innerHTML = `
        <div class="boss-art"></div>
        <div class="boss-name">${b.name}</div>
        <div class="boss-title">${b.title}</div>
        <div class="boss-stats">❤ ${b.hp}  ⚔ ${b.atk}  🛡 ${b.def}</div>
        <div class="boss-reward">Награда: <b>${b.reward.gold}◈</b> <b>${b.reward.silver}◇</b> · ${b.reward.exp} опыта</div>
        <button class="btn-primary"><span class="btn-text">Сразиться</span></button>
      `;
      const art = SVG[b.art] ? SVG[b.art]() : '';
      card.querySelector('.boss-art').innerHTML = art;
      card.querySelector('button').addEventListener('click', () => startFight(b));
      list.appendChild(card);
    });
  }

  /* ------------------ Combat ------------------ */
  function effectiveStats() {
    const p = state.player;
    return { hp: p.hp, atk: p.atk, def: p.def };
  }

  function startFight(boss) {
    state.currentBoss = boss;
    const me = effectiveStats();
    state.combat = {
      playerMaxHp: me.hp, playerHp: me.hp, playerAtk: me.atk, playerDef: me.def,
      bossMaxHp: boss.hp, bossHp: boss.hp, bossAtk: boss.atk, bossDef: boss.def,
      over: false, turnLock: false,
    };
    $('#fight-title').textContent = boss.name;
    $('#fight-player-name').textContent = state.session.username;
    $('#fight-boss-name').textContent = boss.name;
    SVG.inject('#fight-player-art', state.session.gender === 'female' ? SVG.heroFemale() : SVG.heroMale());
    SVG.inject('#fight-boss-art',   SVG[boss.art]());
    $('#combat-log').innerHTML = '';
    pushLog(`Тебе бросает вызов <b>${boss.name}</b>.`);
    updateHpBars();
    $('#btn-attack').disabled = false;
    $('#btn-flee').disabled = false;
    showScreen('fight');
  }

  function updateHpBars() {
    const c = state.combat;
    const pct = (cur, max) => Math.max(0, Math.round((cur / max) * 100)) + '%';
    $('#player-hp').style.width = pct(c.playerHp, c.playerMaxHp);
    $('#boss-hp').style.width   = pct(c.bossHp, c.bossMaxHp);
    $('#player-hp-text').textContent = Math.max(0, c.playerHp) + ' / ' + c.playerMaxHp;
    $('#boss-hp-text').textContent   = Math.max(0, c.bossHp) + ' / ' + c.bossMaxHp;
  }

  function pushLog(html, cls = '') {
    const log = $('#combat-log');
    const line = document.createElement('div');
    line.className = 'log-line ' + cls;
    line.innerHTML = html;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function damage(atk, def) {
    const base = Math.max(1, atk - Math.floor(def * 0.5));
    const variance = Math.floor(base * 0.4);
    const roll = base + Math.floor(Math.random() * (variance + 1)) - Math.floor(variance / 2);
    const crit = Math.random() < 0.12;
    return { value: Math.max(1, crit ? Math.floor(roll * 1.8) : roll), crit };
  }

  function playerAttack() {
    const c = state.combat;
    if (!c || c.over || c.turnLock) return;
    c.turnLock = true;
    const me = $('#fight-player-art');
    me.classList.add('attack');
    setTimeout(() => me.classList.remove('attack'), 400);

    const hit = damage(c.playerAtk, c.bossDef);
    setTimeout(() => {
      c.bossHp -= hit.value;
      $('#fight-boss-art').classList.add('hit');
      setTimeout(() => $('#fight-boss-art').classList.remove('hit'), 400);
      pushLog(`Ты ${hit.crit ? '<i>наносишь сокрушительный</i>' : 'наносишь'} удар на <b>${hit.value}</b>.`, hit.crit ? 'crit' : '');
      updateHpBars();
      if (c.bossHp <= 0) return finishFight(true);
      // boss counter-attack
      setTimeout(bossAttack, 600);
    }, 220);
  }

  function bossAttack() {
    const c = state.combat;
    if (!c || c.over) return;
    const enemy = $('#fight-boss-art');
    enemy.classList.add('attack');
    setTimeout(() => enemy.classList.remove('attack'), 400);
    const hit = damage(c.bossAtk, c.playerDef);
    setTimeout(() => {
      c.playerHp -= hit.value;
      $('#fight-player-art').classList.add('hit');
      setTimeout(() => $('#fight-player-art').classList.remove('hit'), 400);
      pushLog(`${state.currentBoss.name} ${hit.crit ? '<i>пробивает твою защиту</i>' : 'отвечает ударом'} на <b>${hit.value}</b>.`, 'dmg-in');
      updateHpBars();
      if (c.playerHp <= 0) return finishFight(false);
      c.turnLock = false;
    }, 220);
  }

  function finishFight(victory) {
    const c = state.combat;
    c.over = true;
    $('#btn-attack').disabled = true;
    $('#btn-flee').disabled = true;
    if (victory) {
      const r = state.currentBoss.reward;
      state.player.gold   += r.gold;
      state.player.silver += r.silver;
      state.player.exp    += r.exp;
      // level up?
      while (state.player.exp >= state.player.expToNext) {
        state.player.exp -= state.player.expToNext;
        state.player.level += 1;
        state.player.expToNext = Math.floor(state.player.expToNext * 1.5);
        state.player.hp  += 12;
        state.player.atk += 2;
        state.player.def += 1;
        pushLog(`<b>Уровень повышен!</b> Теперь ты на ${state.player.level} уровне.`, 'crit');
      }
      pushLog(`<b>Победа!</b> Получено: ${r.gold}◈, ${r.silver}◇, ${r.exp} опыта.`, 'win');
      toast('Победа!');
    } else {
      const lostG = Math.min(state.player.gold, Math.floor(state.player.gold * 0.05));
      state.player.gold -= lostG;
      pushLog(`Тьма поглотила тебя… Ты теряешь ${lostG}◈, но возвращаешься в город.`, 'lose');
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
    const eq = p.equipment;
    [['head','#eq-head'],['armor','#eq-armor'],['weapon','#eq-weapon'],['boots','#eq-boots']].forEach(([k, sel]) => {
      const el = $(sel);
      const slot = el.closest('.equip-slot');
      if (eq[k]) { el.textContent = eq[k]; slot.classList.add('has-item'); }
      else      { el.textContent = '—';    slot.classList.remove('has-item'); }
    });
  }

  /* ------------------ Shop ------------------ */
  function renderShop() {
    renderTopBar();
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
    if (p.gold < set.price.gold || p.silver < set.price.silver) {
      return toast('Не хватает монет', true);
    }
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
    showScreen('auth');
  }

  /* ------------------ Wire navigation ------------------ */
  function wireNav() {
    document.body.addEventListener('click', (e) => {
      const t = e.target.closest('[data-goto]');
      if (t) showScreen(t.dataset.goto);
    });
    $('#btn-logout').addEventListener('click', logout);
    $('#btn-attack').addEventListener('click', playerAttack);
    $('#btn-flee').addEventListener('click', () => {
      if (state.combat && !state.combat.over) {
        const lost = Math.min(state.player.gold, 5);
        state.player.gold -= lost;
        toast(`Ты отступил. -${lost}◈`, true);
        saveSoon();
      }
      showScreen('bosses');
    });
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
    initServerStatus();

    // Pre-render menu card art so it's ready as soon as user logs in
    SVG.inject('.card-art-bosses',    SVG.iconBossesCard());
    SVG.inject('.card-art-character', SVG.iconCharacterCard());
    SVG.inject('.card-art-shop',      SVG.iconShopCard());

    // Wait briefly for ping, then auto-resume session if present
    await new Promise(r => setTimeout(r, 250));
    const session = API.currentSession();
    if (session) {
      state.session = session;
      try {
        const remote = await API.load();
        await enterGame(remote);
        return;
      } catch (e) {
        // session invalid — fall through
        API.logout();
      }
    }
    showScreen('auth');
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
