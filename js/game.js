/* ================================================================
   Fokuloko — main game flow.
   • Hub menu (2-button bottom nav)
   • Wave-based boss fights & story chapters (kill / recruit generals)
   • Party-based ATB timeline combat with elements, statuses, runes,
     traits and Limit Break gauge.
   ================================================================ */
(() => {
  /* ============ DOM helpers ============ */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ============ Constants ============ */
  const TIMELINE_GOAL = 100;
  const TIMELINE_TICK_MS = 28;
  const LIMIT_MAX        = 100;
  const POTION_HEAL_PCT  = 0.5;
  const POTION_PRICE     = { gold: 20, silver: 0 };

  /* ============ State ============ */
  const state = {
    session: null,
    player:  null,
    combat:  null,
    pendingRecruit: null,
    runeUi: { picked: null }, // rune slotting UI state
    currentChapter: null,
  };

  /* ============ Toast ============ */
  function toast(msg, isError = false) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.toggle('error', isError);
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ============ Screen routing ============ */
  function showScreen(name) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById('screen-' + name);
    if (el) el.classList.add('active');
    const navTarget = (name === 'menu' || name === 'story' || name === 'bosses' ||
                       name === 'shop' || name === 'chapter' || name === 'fight')
                       ? 'menu' : name;
    $$('.bottom-nav .nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.screen === navTarget);
    });
    if (name === 'menu')      renderMenu();
    if (name === 'bosses')    renderBosses();
    if (name === 'story')     renderStory();
    if (name === 'chapter')   renderChapter();
    if (name === 'character') renderCharacter();
    if (name === 'shop')      renderShop();
  }

  function showBottomNav(show) {
    const nav = $('#bottom-nav');
    if (show) nav.removeAttribute('hidden'); else nav.setAttribute('hidden', '');
    document.body.classList.toggle('in-game', !!show);
  }

  /* ============ Particles ============ */
  function spawnEmbers(n = 28) {
    const layer = $('#particles');
    layer.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div');
      e.className = 'ember';
      e.style.left = (Math.random() * 100) + '%';
      const d = 8 + Math.random() * 14;
      e.style.animationDuration = d + 's';
      e.style.animationDelay = (-Math.random() * d) + 's';
      e.style.width = e.style.height = (1 + Math.random() * 2.4) + 'px';
      layer.appendChild(e);
    }
  }

  /* ============ Auth ============ */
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

  async function enterGame(loaded) {
    state.player = loaded && typeof loaded === 'object'
      ? sanitizePlayer(loaded)
      : freshStarter();
    try { await API.save(state.player); } catch {}
    showBottomNav(true);
    showScreen('menu');
    toast('Добро пожаловать, ' + state.session.username + '!');
  }

  function freshStarter() {
    const p = JSON.parse(JSON.stringify(DATA.starter));
    // Roll 2 random traits for the new hero
    const keys = Object.keys(DATA.TRAITS);
    const a = keys[Math.floor(Math.random() * keys.length)];
    let b = keys[Math.floor(Math.random() * keys.length)];
    while (b === a) b = keys[Math.floor(Math.random() * keys.length)];
    p.traits = [a, b];
    return p;
  }

  function sanitizePlayer(p) {
    const base = freshStarter();
    const merged = {
      ...base, ...p,
      equipment: { ...base.equipment, ...(p.equipment || {}) },
      ownedSets: Array.isArray(p.ownedSets) ? p.ownedSets : [],
      potions:   typeof p.potions === 'number' ? p.potions : base.potions,
      archetype: p.archetype || base.archetype,
      traits:    Array.isArray(p.traits) && p.traits.length ? p.traits : base.traits,
      runes:     { slot1: null, slot2: null, slot3: null, ...(p.runes || {}) },
      inventoryRunes: Array.isArray(p.inventoryRunes) ? p.inventoryRunes : base.inventoryRunes,
      party:     Array.isArray(p.party) && p.party.length ? p.party : ['player'],
      recruits:  p.recruits && typeof p.recruits === 'object' ? p.recruits : {},
      story:     { ...base.story, ...(p.story || {}),
                   defeated:  (p.story && p.story.defeated)  || {},
                   recruited: (p.story && p.story.recruited) || {},
                   completed: (p.story && p.story.completed) || {} },
    };
    // Strip unknown trait/rune ids gracefully
    merged.traits = merged.traits.filter(t => DATA.TRAITS[t]);
    ['slot1','slot2','slot3'].forEach(k => {
      if (merged.runes[k] && !DATA.RUNES[merged.runes[k]]) merged.runes[k] = null;
    });
    merged.inventoryRunes = merged.inventoryRunes.filter(r => DATA.RUNES[r]);
    return merged;
  }

  async function saveSoon() {
    clearTimeout(saveSoon._t);
    saveSoon._t = setTimeout(async () => { try { await API.save(state.player); } catch {} }, 150);
  }

  /* ============ Top bar / resources ============ */
  function syncResources() {
    const p = state.player;
    ['res-gold','res-gold-2','res-gold-3','res-gold-4','res-gold-5','res-gold-6'].forEach(id => {
      const el = document.getElementById(id); if (el) el.textContent = p.gold;
    });
    ['res-silver','res-silver-2','res-silver-3','res-silver-4','res-silver-5'].forEach(id => {
      const el = document.getElementById(id); if (el) el.textContent = p.silver;
    });
  }
  function renderTopBar() {
    const p = state.player;
    $('#top-name').textContent  = state.session.username;
    $('#top-level').textContent = p.level;
    SVG.inject('#top-portrait', SVG.portrait(state.session.gender));
    syncResources();
  }

  /* ============ Hero stat resolution ============ */
  // Build a "unit" used in combat for a party member id ('player' or recruit id)
  function buildUnit(memberId) {
    const p = state.player;
    if (memberId === 'player') {
      const arch = DATA.ARCHETYPES[p.archetype] || DATA.ARCHETYPES.warrior;
      const lv = p.level - 1;
      let hp  = arch.base.hp  + arch.growth.hp  * lv;
      let atk = arch.base.atk + arch.growth.atk * lv;
      let def = arch.base.def + arch.growth.def * lv;
      let spd = arch.base.spd + arch.growth.spd * lv;
      let mp  = arch.base.mp  + arch.growth.mp  * lv;
      // Equipment bonuses if a set is owned
      p.ownedSets.forEach(sid => {
        const set = DATA.shopSets.find(x => x.id === sid);
        if (set && set.bonus) {
          hp  += set.bonus.hp  || 0;
          atk += set.bonus.atk || 0;
          def += set.bonus.def || 0;
        }
      });
      // Traits flat bonuses (e.g. swift_blood spd)
      (p.traits || []).forEach(tid => {
        const tr = DATA.TRAITS[tid];
        if (tr && tr.spd) spd += tr.spd;
      });
      // Rune percent mods
      const runeIds = ['slot1','slot2','slot3'].map(s => p.runes[s]).filter(Boolean);
      runeIds.forEach(rid => {
        const r = DATA.RUNES[rid];
        if (!r || !r.mods) return;
        if (r.mods.atkPct) atk *= (1 + r.mods.atkPct);
        if (r.mods.defPct) def *= (1 + r.mods.defPct);
        if (r.mods.spdPct) spd *= (1 + r.mods.spdPct);
        if (r.mods.mpPct)  mp  *= (1 + r.mods.mpPct);
      });
      const skills = arch.skills.slice(0, 2);
      return {
        kind: 'hero', isPlayer: true, id: 'player',
        name: state.session.username,
        archetype: p.archetype, art: arch.art,
        element: 'none',
        skills, runes: runeIds.map(rid => DATA.RUNES[rid]),
        traits: (p.traits || []).map(tid => DATA.TRAITS[tid]).filter(Boolean),
        limit: arch.limit,
        maxHp: Math.round(hp), hp: Math.round(hp),
        atk: Math.round(atk), def: Math.round(def),
        spd: Math.round(spd),
        maxMp: Math.round(mp), mp: Math.round(mp),
        tick: 0, statuses: [], side: 'party',
      };
    }
    // Recruit unit
    const rec = p.recruits[memberId];
    if (!rec) return null;
    const arch = DATA.ARCHETYPES[rec.archetype] || DATA.ARCHETYPES.warrior;
    return {
      kind: 'hero', isPlayer: false, id: memberId, recruitedFrom: rec.fromChapter,
      name: rec.name, archetype: rec.archetype, art: rec.art,
      element: rec.element || 'none',
      skills: rec.skills.slice(0, 2),
      runes: [],
      traits: (rec.traits || []).map(tid => DATA.TRAITS[tid]).filter(Boolean),
      limit: arch.limit,
      maxHp: rec.hp, hp: rec.hp,
      atk: rec.atk, def: rec.def, spd: rec.spd,
      maxMp: rec.mp, mp: rec.mp,
      tick: 0, statuses: [], side: 'party',
    };
  }

  function buildParty() {
    return state.player.party
      .map(id => buildUnit(id))
      .filter(Boolean)
      .slice(0, 3);
  }

  function buildEnemyUnit(spec, index) {
    return {
      kind: 'enemy', id: 'e' + index, name: spec.name, art: spec.art,
      element: spec.element || 'none',
      maxHp: spec.hp, hp: spec.hp,
      atk: spec.atk, def: spec.def, spd: spec.spd,
      maxMp: 999, mp: 999,
      tick: 0, statuses: [], side: 'enemy', isBoss: !!spec.isBoss,
      buffs: spec.buffs || null, // attached chapter-boss buffs
    };
  }

  /* ============ Boss list (wave-based) ============ */
  function renderBosses() {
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
              <span>${w.label}${w.enemies.length > 1 ? ' × ' + w.enemies.length : ''}</span>
            </div>`).join('')}
        </div>
        <div class="boss-reward">Награда: <b>${b.reward.gold}◈</b> · <b>${b.reward.silver}◇</b> · ${b.reward.exp} опыта</div>
        <button class="btn-primary"><span class="btn-text">В бой (${totalEnemies} врагов)</span></button>`;
      card.querySelector('.boss-art').innerHTML = SVG[b.art] ? SVG[b.art]() : '';
      card.querySelector('button').addEventListener('click', () => startWaveBossFight(b));
      list.appendChild(card);
    });
    syncResources();
  }

  /* ============ Menu / Hub ============ */
  function renderMenu() {
    renderTopBar();
    // Update hub tags
    const chap = DATA.chapters[0];
    const compl = state.player.story.completed[chap.id];
    $('#hub-story-tag').textContent = compl ? 'глава ✓' : 'Глава 1';
    $('#hub-boss-tag').textContent  = DATA.bosses.length + ' владык';
    // Wire icons (idempotent)
    SVG.inject('.hub-card .hub-card-icon[data-icon="story"]', SVG.iconHubStory());
    SVG.inject('.hub-card .hub-card-icon[data-icon="boss"]',  SVG.iconHubBoss());
    SVG.inject('.hub-card .hub-card-icon[data-icon="shop"]',  SVG.iconHubShop());
  }

  /* ============ Story screen (chapter list) ============ */
  function renderStory() {
    syncResources();
    const wrap = $('#story-chapters');
    wrap.innerHTML = '';
    DATA.chapters.forEach(ch => {
      const completed = !!state.player.story.completed[ch.id];
      const generalsAlive = ch.generals.filter(g => !state.player.story.defeated[g.id] && !state.player.story.recruited[g.id]).length;
      const card = document.createElement('div');
      card.className = 'chapter-card' + (completed ? ' completed' : '');
      card.innerHTML = `
        <div class="chapter-num">Глава ${ch.number}</div>
        <div class="chapter-name">${ch.name}</div>
        <div class="chapter-sub">${ch.subtitle}</div>
        <div class="chapter-progress">
          ${completed ? '<b>Глава завершена</b>' : `Генералов в строю: <b>${generalsAlive}</b> из ${ch.generals.length}`}
        </div>
        <button class="btn-primary"><span class="btn-text">${completed ? 'Прохождение ✓' : 'Открыть'}</span></button>`;
      card.querySelector('button').addEventListener('click', () => {
        state.currentChapter = ch.id;
        showScreen('chapter');
      });
      wrap.appendChild(card);
    });
  }

  /* ============ Chapter board ============ */
  function renderChapter() {
    syncResources();
    const ch = DATA.chapters.find(c => c.id === state.currentChapter) || DATA.chapters[0];
    $('#chapter-title').textContent = `Глава ${ch.number}. ${ch.name}`;
    $('#chapter-intro').innerHTML   = `<div class="chapter-intro-title">${ch.subtitle}</div><p>${ch.intro}</p>`;

    // Generals
    const gWrap = $('#chapter-generals');
    gWrap.innerHTML = '';
    ch.generals.forEach(g => {
      const defeated  = !!state.player.story.defeated[g.id];
      const recruited = !!state.player.story.recruited[g.id];
      const card = document.createElement('div');
      card.className = 'general-card ' + (recruited ? 'recruited' : defeated ? 'defeated' : 'alive');
      const elGl = DATA.ELEMENTS[g.element] || DATA.ELEMENTS.none;
      card.innerHTML = `
        <div class="general-art"></div>
        <div class="general-name">${g.name}</div>
        <div class="general-title">${g.title}</div>
        <div class="general-element"><span class="el-glyph" style="color:${elGl.color}">${elGl.glyph}</span> ${elGl.ru}</div>
        <p class="general-intro">${g.intro}</p>
        <div class="general-state">
          ${recruited ? '<b class="state-rec">В отряде</b>'
            : defeated  ? '<b class="state-def">Сражён</b>'
            : '<b class="state-aliv">Защищает Лорда</b>'}
        </div>
        <button class="btn-primary ${recruited || defeated ? 'is-done' : ''}" ${recruited || defeated ? 'disabled' : ''}>
          <span class="btn-text">${recruited || defeated ? 'Уже сражён' : 'Вызвать на дуэль'}</span>
        </button>`;
      card.querySelector('.general-art').innerHTML = SVG[g.art] ? SVG[g.art]() : SVG.bossSkeleton();
      const btn = card.querySelector('button');
      if (!recruited && !defeated) {
        btn.addEventListener('click', () => startGeneralFight(ch, g));
      }
      gWrap.appendChild(card);
    });

    // Boss block
    const bWrap = $('#chapter-boss-wrap');
    bWrap.innerHTML = '';
    const bossUnlocked = ch.generals.every(g =>
      state.player.story.defeated[g.id] || state.player.story.recruited[g.id]);
    const buffsActive = Object.entries(ch.boss.buffsFromGenerals)
      .filter(([gid]) => !state.player.story.defeated[gid] && !state.player.story.recruited[gid])
      .map(([, b]) => b);
    const completed = !!state.player.story.completed[ch.id];
    const bossCard = document.createElement('div');
    bossCard.className = 'boss-board-card';
    bossCard.innerHTML = `
      <div class="boss-board-art"></div>
      <div class="boss-board-name">${ch.boss.name}</div>
      <div class="boss-board-element"><span class="el-glyph" style="color:${(DATA.ELEMENTS[ch.boss.element]||DATA.ELEMENTS.none).color}">${(DATA.ELEMENTS[ch.boss.element]||DATA.ELEMENTS.none).glyph}</span> ${(DATA.ELEMENTS[ch.boss.element]||DATA.ELEMENTS.none).ru}</div>
      <div class="boss-board-buffs">
        ${buffsActive.length ? buffsActive.map(b => `
            <div class="buff-row"><b>${b.name}.</b> ${b.desc}</div>`).join('')
          : '<div class="buff-row buff-none">Все печати сломаны. Лорд уязвим.</div>'}
      </div>
      <div class="boss-board-reward">Награда: <b>${ch.boss.reward.gold}◈</b> · <b>${ch.boss.reward.silver}◇</b> · ${ch.boss.reward.exp} опыта</div>
      <button class="btn-primary" ${bossUnlocked && !completed ? '' : 'disabled'}>
        <span class="btn-text">${completed ? 'Глава пройдена ✓' : bossUnlocked ? 'Войти в Тарн-Морг' : 'Сначала разбей печати'}</span>
      </button>`;
    bossCard.querySelector('.boss-board-art').innerHTML = SVG[ch.boss.art] ? SVG[ch.boss.art]() : SVG.bossLich();
    const bbtn = bossCard.querySelector('button');
    if (bossUnlocked && !completed) bbtn.addEventListener('click', () => startChapterBossFight(ch));
    bWrap.appendChild(bossCard);
  }

  /* ============ Start fights ============ */
  function healPartyFull() {
    // Heroes recover between fights.
    state.player.partyHp = null;
  }

  function startWaveBossFight(boss) {
    healPartyFull();
    const party = buildParty();
    initCombat({
      party, type: 'wave',
      meta: { boss, waveIdx: 0 },
      title: boss.name,
      log: `Ты бросаешь вызов <b>${boss.name}</b> — впереди ${boss.waves.length} волн(ы).`,
    });
    beginWave(0);
  }

  function startGeneralFight(chapter, general) {
    healPartyFull();
    const party = buildParty();
    const enemy = buildEnemyUnit({
      name: general.name, art: general.art, hp: general.baseHp,
      atk: general.atk, def: general.def, spd: general.spd, element: general.element,
      isBoss: true,
    }, 0);
    initCombat({
      party, type: 'general',
      meta: { chapter, general },
      title: 'Дуэль с ' + general.name,
      log: `<b>${general.name}</b> выходит на дуэль. ${general.intro}`,
      enemies: [enemy],
    });
    placeOnTimeline();
    runTimeline();
  }

  function startChapterBossFight(chapter) {
    healPartyFull();
    const party = buildParty();
    // Combine all alive-general buffs
    const buffs = Object.entries(chapter.boss.buffsFromGenerals)
      .filter(([gid]) => !state.player.story.defeated[gid] && !state.player.story.recruited[gid])
      .map(([, b]) => b);
    const merged = { atkBonus: 0, defBonus: 0, critImmune: false, lifestealPct: 0, onHitFire: false };
    buffs.forEach(b => {
      merged.atkBonus    += b.atkBonus || 0;
      merged.defBonus    += b.defBonus || 0;
      merged.critImmune  = merged.critImmune || !!b.critImmune;
      merged.lifestealPct += b.lifestealPct || 0;
      merged.onHitFire   = merged.onHitFire || !!b.onHitFire;
    });
    const enemy = buildEnemyUnit({
      name: chapter.boss.name, art: chapter.boss.art, hp: chapter.boss.baseHp,
      atk: chapter.boss.atk + merged.atkBonus,
      def: chapter.boss.def + merged.defBonus,
      spd: chapter.boss.spd, element: chapter.boss.element, isBoss: true,
      buffs: merged,
    }, 0);
    initCombat({
      party, type: 'chapterboss',
      meta: { chapter },
      title: chapter.boss.name,
      log: `<b>${chapter.boss.name}</b> поднимается с трона. ${buffs.length ? 'Его поддерживают печати уцелевших генералов.' : 'Без печатей его сила меркнет.'}`,
      enemies: [enemy],
    });
    placeOnTimeline();
    runTimeline();
  }

  /* ============ Init / wave handling ============ */
  function initCombat({ party, enemies = [], type, meta, title, log }) {
    state.combat = {
      type, meta,
      party, enemies,
      limit: 0,
      lock: true, over: false,
      active: null, target: null,
      log: [],
    };
    $('#fight-title').textContent = title;
    $('#combat-log').innerHTML = '';
    pushLog(log);
    // Wave pill
    if (type === 'wave') {
      $('#wave-pill').textContent = `волна 1 / ${meta.boss.waves.length}`;
    } else {
      $('#wave-pill').textContent = type === 'general' ? 'дуэль' : 'глава';
    }
    renderParty();
    renderEnemies();
    renderTimeline();
    renderLimit();
    renderCmdPanel(null);
    showScreen('fight');
  }

  function beginWave(idx) {
    const c = state.combat;
    if (!c) return;
    const wave = c.meta.boss.waves[idx];
    c.meta.waveIdx = idx;
    c.enemies = wave.enemies.map((e, i) => buildEnemyUnit({ ...e, isBoss: !!wave.isBoss }, i));
    c.lock = true;
    $('#wave-pill').textContent = `волна ${idx + 1} / ${c.meta.boss.waves.length}`;
    pushLog(`<i>Волна ${idx + 1}: ${wave.label}.</i>`, 'wave');
    placeOnTimeline();
    renderEnemies();
    renderTimeline();
    showWaveOverlay(`Волна ${idx + 1}`, wave.label, () => {
      c.lock = false;
      runTimeline();
    });
  }

  function placeOnTimeline() {
    const c = state.combat;
    const all = [...c.party, ...c.enemies];
    // Pre-fill ticks based on spd for a fair start (faster goes first)
    const maxSpd = Math.max(...all.map(u => u.spd), 1);
    all.forEach(u => { u.tick = (u.spd / maxSpd) * 30; });
  }

  function showWaveOverlay(label, title, done) {
    const ov = $('#wave-overlay');
    $('#wave-overlay-label').textContent = label;
    $('#wave-overlay-title').textContent = title;
    ov.classList.add('show');
    setTimeout(() => { ov.classList.remove('show'); setTimeout(() => done && done(), 350); }, 1100);
  }

  /* ============ Timeline loop ============ */
  function runTimeline() {
    const c = state.combat;
    if (!c || c.over) return;
    if (c.lock) return;
    // Advance every unit's tick until someone reaches TIMELINE_GOAL
    let safety = 2000;
    while (safety-- > 0) {
      // Check victory/defeat first
      if (c.party.every(u => u.hp <= 0)) return finishEncounter(false);
      if (c.enemies.every(u => u.hp <= 0)) return onEnemiesCleared();

      const candidates = [...c.party, ...c.enemies].filter(u => u.hp > 0);
      let next = null;
      candidates.forEach(u => { if (!next || u.tick > next.tick) next = u; });
      if (next && next.tick >= TIMELINE_GOAL) {
        c.active = next;
        renderTimeline();
        return takeTurn(next);
      }
      // advance all
      candidates.forEach(u => { u.tick += Math.max(1, u.spd) * 0.6; });
    }
  }

  function takeTurn(unit) {
    const c = state.combat;
    if (!c || c.over) return;
    // If skipped (freeze), just consume turn
    if (hasStatus(unit, 'freeze')) {
      pushLog(`<b>${unit.name}</b> заморожен и теряет ход.`, 'cold');
      endTurn(unit);
      return;
    }
    // Apply DoT before action
    runDots(unit);
    if (unit.hp <= 0) { endTurn(unit); return; }
    if (unit.side === 'party') {
      c.lock = true;
      renderCmdPanel(unit);
    } else {
      // Small pause then AI act
      renderCmdPanel(null);
      setTimeout(() => aiAct(unit), 480);
    }
  }

  function endTurn(actor) {
    const c = state.combat;
    actor.tick = 0;
    // Tick down statuses
    actor.statuses = actor.statuses.map(s => ({ ...s, dur: s.dur - 1 })).filter(s => s.dur > 0);
    // Rune post-turn bonuses on party
    if (actor.side === 'party' && actor.runes) {
      actor.runes.forEach(r => {
        if (r.postTurnMp) actor.mp = Math.min(actor.maxMp, actor.mp + r.postTurnMp);
      });
    }
    renderParty();
    renderEnemies();
    renderTimeline();
    renderLimit();
    if (c.party.every(u => u.hp <= 0)) return finishEncounter(false);
    if (c.enemies.every(u => u.hp <= 0)) return onEnemiesCleared();
    c.lock = false;
    setTimeout(runTimeline, 200);
  }

  function onEnemiesCleared() {
    const c = state.combat;
    if (c.type === 'wave') {
      const next = c.meta.waveIdx + 1;
      if (next >= c.meta.boss.waves.length) return finishEncounter(true);
      // partial heal between waves
      c.party.forEach(u => {
        const heal = Math.floor(u.maxHp * 0.4);
        u.hp = Math.min(u.maxHp, u.hp + heal);
        u.statuses = [];
      });
      pushLog(`Партия переводит дыхание (+40% ❤).`, 'heal');
      renderParty();
      setTimeout(() => beginWave(next), 500);
    } else {
      finishEncounter(true);
    }
  }

  /* ============ Skills / damage ============ */
  function hasStatus(u, id) { return u.statuses.some(s => s.id === id); }
  function applyStatus(u, id, customDur) {
    if (!id) return;
    const def = DATA.STATUSES[id]; if (!def) return;
    // Immunities (trait iron_will)
    if (u.traits && u.traits.some(t => t && t.immune && t.immune.includes(id))) {
      pushLog(`${u.name} устоял против «${def.ru}».`, '');
      return;
    }
    u.statuses = u.statuses.filter(s => s.id !== id);
    u.statuses.push({ id, dur: customDur || def.dur });
  }

  function runDots(unit) {
    unit.statuses.forEach(s => {
      const def = DATA.STATUSES[s.id];
      if (def && def.dotPct) {
        const dmg = Math.max(1, Math.floor(unit.maxHp * def.dotPct));
        unit.hp = Math.max(0, unit.hp - dmg);
        gainLimit(unit.side === 'party' ? 'taken' : 'dealt', dmg);
        pushLog(`<b>${unit.name}</b> теряет <b>${dmg}</b> от «${def.ru}».`, 'dmg-in');
      }
    });
  }

  function rollDamage(actor, target, opts) {
    const { power = 1.0, element = 'none', critChance = 0.12, critMult = 1.8, variance = 0.35, isBasic = false } = opts || {};
    let atkBase = actor.atk * power;
    // Trait: night_hunter +20% vs boss
    if (actor.traits && actor.traits.some(t => t && t.dmgVsBoss) && target.isBoss) {
      const bonus = actor.traits.find(t => t && t.dmgVsBoss).dmgVsBoss;
      atkBase *= (1 + bonus);
    }
    // Trait: arcane_blood +15% elemental damage
    if (element !== 'none' && actor.traits && actor.traits.some(t => t && t.elemDmgPct)) {
      const bonus = actor.traits.find(t => t && t.elemDmgPct).elemDmgPct;
      atkBase *= (1 + bonus);
    }
    // Rune onAttack flags / bonusVsStatus
    if (actor.runes) {
      actor.runes.forEach(r => {
        if (r.bonusVsStatus) {
          Object.entries(r.bonusVsStatus).forEach(([sid, mult]) => {
            if (hasStatus(target, sid)) atkBase *= mult;
          });
        }
      });
    }
    // Status: target wet vs element
    if (hasStatus(target, 'wet')) {
      const wet = DATA.STATUSES.wet;
      if (element === 'lightning') atkBase *= wet.vsLightning;
      else if (element === 'ice')   atkBase *= wet.vsIce;
      else if (element === 'fire')  atkBase *= wet.vsFire;
    }
    // Shock: takeMult
    if (hasStatus(target, 'shock')) atkBase *= DATA.STATUSES.shock.takeMult;
    // Curse on attacker reduces dmg
    if (hasStatus(actor, 'curse')) atkBase *= DATA.STATUSES.curse.atkMult;

    const def = target.def;
    let base = Math.max(1, atkBase - def * 0.5);
    const v = base * variance;
    let dmg = base + (Math.random() * v - v / 2);

    let crit = false;
    // Berserker low-hp crit
    let critC = critChance;
    if (actor.traits && actor.traits.some(t => t && t.critLowHp) &&
        actor.hp / actor.maxHp <= (actor.traits.find(t => t && t.critLowHp).critLowHpAt || 0.35)) {
      critC = Math.max(critC, actor.traits.find(t => t && t.critLowHp).critLowHp);
    }
    if (Math.random() < critC) {
      if (!(target.buffs && target.buffs.critImmune)) {
        crit = true;
        dmg *= critMult;
      }
    }
    // Target guard / defend mitigation
    if (hasStatus(target, 'guard')) dmg *= (1 - DATA.STATUSES.guard.mitigate);
    // Guardian trait on any ally with allyMitigate
    if (target.side === 'party') {
      const partyMit = state.combat.party
        .filter(u => u !== target && u.hp > 0 && u.traits)
        .reduce((acc, ally) => {
          const t = ally.traits.find(t => t && t.allyMitigate);
          return t ? acc + t.allyMitigate : acc;
        }, 0);
      if (partyMit > 0) dmg *= (1 - Math.min(0.5, partyMit));
    }
    return { dmg: Math.max(1, Math.floor(dmg)), crit, isBasic, element };
  }

  function gainLimit(kind, raw) {
    const c = state.combat;
    if (!c) return;
    if (kind === 'dealt')      c.limit = Math.min(LIMIT_MAX, c.limit + raw * 0.10 + 1);
    else if (kind === 'taken') c.limit = Math.min(LIMIT_MAX, c.limit + raw * 0.20 + 1);
    renderLimit();
  }

  function applyDamageTo(target, hit, actor) {
    target.hp = Math.max(0, target.hp - hit.dmg);
    // Lifesteal — from runes
    if (actor && actor.runes) {
      actor.runes.forEach(r => {
        if (r.lifestealPct && actor.hp > 0) {
          const h = Math.floor(hit.dmg * r.lifestealPct);
          actor.hp = Math.min(actor.maxHp, actor.hp + h);
        }
      });
    }
    // Lifesteal — from traits
    if (actor && actor.traits) {
      actor.traits.forEach(t => {
        if (t && t.lifestealPct && actor.hp > 0) {
          const h = Math.floor(hit.dmg * t.lifestealPct);
          actor.hp = Math.min(actor.maxHp, actor.hp + h);
        }
      });
    }
    // Boss buff lifesteal
    if (actor && actor.buffs && actor.buffs.lifestealPct && actor.hp > 0) {
      const h = Math.floor(hit.dmg * actor.buffs.lifestealPct);
      actor.hp = Math.min(actor.maxHp, actor.hp + h);
    }
    // Thorns (rune)
    if (target.runes) {
      target.runes.forEach(r => {
        if (r.thornsPct && actor && actor.hp > 0) {
          const t = Math.floor(hit.dmg * r.thornsPct);
          actor.hp = Math.max(0, actor.hp - t);
          pushLog(`Шипы возвращают <b>${t}</b> по <b>${actor.name}</b>.`, 'crit');
        }
      });
    }
    // Fury burst trait — actor gains atk briefly if crit was taken (apply as transient buff)
    if (hit.crit && target.traits && target.traits.some(t => t && t.furyOnCrit)) {
      const bonus = target.traits.find(t => t && t.furyOnCrit).furyOnCrit;
      target.atk = Math.floor(target.atk * (1 + bonus));
      pushLog(`<b>${target.name}</b> вспыхивает яростью (+${Math.round(bonus*100)}% к атаке).`, 'crit');
    }
    // Limit gauge
    if (target.side === 'party') gainLimit('taken', hit.dmg);
    if (actor && actor.side === 'party') gainLimit('dealt', hit.dmg);
  }

  function doAttack(actor, target, skillDef, opts = {}) {
    const skill = skillDef || DATA.SKILLS.basic_attack;
    const power = opts.power || skill.power || 1.0;
    const element = opts.element || skill.element || 'none';
    const baseCrit = (skill.critChance != null) ? skill.critChance : 0.12;
    const isBasic = skill.id === 'basic_attack';
    const hit = rollDamage(actor, target, {
      power, element, critChance: baseCrit, critMult: 1.8,
      variance: 0.35, isBasic,
    });
    applyDamageTo(target, hit, actor);

    const elGl = DATA.ELEMENTS[element] || DATA.ELEMENTS.none;
    const elementTag = element !== 'none' ? ` <span style="color:${elGl.color}">${elGl.glyph}</span>` : '';
    const verb = hit.crit ? '<i>наносит критический</i>' : 'бьёт';
    pushLog(`<b>${actor.name}</b> ${verb} удар${elementTag} по <b>${target.name}</b> на <b>${hit.dmg}</b>.`,
            actor.side === 'party' ? (hit.crit ? 'crit' : '') : 'dmg-in');

    // Apply skill status
    if (skill.applies) applyStatus(target, skill.applies);
    if (skill.appliesIfWet && hasStatus(target, skill.appliesIfWet === 'freeze' ? 'wet' : skill.appliesIfWet)) {
      // appliesIfWet means: if target is wet, apply named status
      if (hasStatus(target, 'wet')) applyStatus(target, skill.appliesIfWet);
    }
    // Element default status (e.g. fire->burn) for skills without explicit applies — only with mod chance
    if (!skill.applies && element !== 'none' && elGl.applies) {
      if (Math.random() < 0.35) applyStatus(target, elGl.applies);
    }
    // Boss buff onHitFire
    if (actor.buffs && actor.buffs.onHitFire && Math.random() < 0.4) applyStatus(target, 'burn');
    // Rune onAttack
    if (actor.runes) {
      actor.runes.forEach(r => {
        if (r.onAttack && r.onAttack.applies && Math.random() < (r.onAttack.chance || 1)) {
          applyStatus(target, r.onAttack.applies);
        }
        if (r.freezeWet && hasStatus(target, 'wet') && Math.random() < r.freezeWet) {
          applyStatus(target, 'freeze');
          pushLog(`«Мокрый» <b>${target.name}</b> примерзает на месте.`, 'cold');
        }
        if (r.basicMpRegen && isBasic && actor.side === 'party') {
          actor.mp = Math.min(actor.maxMp, actor.mp + r.basicMpRegen);
        }
      });
    }
    // Push back on timeline
    if (skill.pushBack) target.tick = Math.max(0, target.tick - skill.pushBack);
    if (skill.selfAdvance) actor.tick = Math.min(TIMELINE_GOAL - 1, actor.tick + skill.selfAdvance);
    if (skill.tauntTurns) applyStatus(actor, 'guard', skill.tauntTurns);
    // Basic limit gain
    if (skill.limitGain) gainLimit('dealt', skill.limitGain);

    if (target.hp <= 0) pushLog(`<b>${target.name}</b> повержен.`, 'crit');
  }

  function doHeal(actor, target, skill) {
    const heal = Math.floor((actor.atk + actor.maxMp / 4) * (skill.healPow || 1.0));
    target.hp = Math.min(target.maxHp, target.hp + heal);
    pushLog(`<b>${actor.name}</b> исцеляет <b>${target.name}</b> на <b>${heal}</b>.`, 'heal');
  }

  /* ============ Player commands ============ */
  function renderCmdPanel(unit) {
    const c = state.combat;
    const panel = $('#cmd-panel');
    if (!unit) { panel.classList.remove('active'); return; }
    panel.classList.add('active');
    $('#cmd-hero-name').textContent  = unit.name;
    $('#cmd-hero-mp').textContent    = unit.mp;
    $('#cmd-hero-mp-max').textContent = unit.maxMp;
    $('#potion-count').textContent   = state.player.potions;

    // Skill buttons from unit.skills (slot1, slot2)
    [0, 1].forEach(i => {
      const btn = $('#cmd-skill' + (i + 1));
      const sid = unit.skills[i];
      const sk = sid ? DATA.SKILLS[sid] : null;
      if (sk) {
        $('#cmd-skill' + (i + 1) + '-name').textContent = sk.ru;
        $('#cmd-skill' + (i + 1) + '-sub').textContent  = (sk.mp ? sk.mp + ' МП · ' : '') + (sk.desc || '');
        btn.disabled = unit.mp < (sk.mp || 0);
        btn.style.display = '';
      } else {
        btn.style.display = 'none';
      }
    });
    // Limit
    const lbDef = DATA.LIMITS[unit.limit];
    if (lbDef) {
      $('#cmd-limit-sub').textContent = c.limit >= LIMIT_MAX ? lbDef.ru : 'Заряд: ' + Math.floor(c.limit) + '%';
      $('#cmd-limit').disabled = c.limit < LIMIT_MAX;
    } else {
      $('#cmd-limit').disabled = true;
    }
  }

  function pickAliveEnemy() {
    const c = state.combat;
    return c.enemies.find(e => e.hp > 0) || null;
  }

  function pickWoundedAlly() {
    const c = state.combat;
    let pick = null, bestPct = 1;
    c.party.forEach(u => {
      if (u.hp <= 0) return;
      const p = u.hp / u.maxHp;
      if (p < bestPct) { bestPct = p; pick = u; }
    });
    return pick;
  }

  function executePlayerCommand(cmd) {
    const c = state.combat;
    const actor = c.active;
    if (!actor || actor.side !== 'party' || c.lock === false) {/* */}
    let consumed = false;

    if (cmd === 'attack') {
      const t = pickAliveEnemy(); if (!t) return;
      doAttack(actor, t, DATA.SKILLS.basic_attack);
      consumed = true;
    } else if (cmd === 'defend') {
      const sk = DATA.SKILLS.defend;
      applyStatus(actor, sk.applies);
      actor.mp = Math.min(actor.maxMp, actor.mp + (sk.mpGain || 0));
      pushLog(`<b>${actor.name}</b> встаёт в стойку защиты.`, 'heal');
      consumed = true;
    } else if (cmd === 'item') {
      if (state.player.potions <= 0) { toast('Нет зелий'); return; }
      state.player.potions -= 1;
      const heal = Math.floor(actor.maxHp * POTION_HEAL_PCT);
      actor.hp = Math.min(actor.maxHp, actor.hp + heal);
      pushLog(`<b>${actor.name}</b> выпивает зелье (+${heal} ❤).`, 'heal');
      saveSoon();
      consumed = true;
    } else if (cmd === 'skill1' || cmd === 'skill2') {
      const sid = actor.skills[cmd === 'skill1' ? 0 : 1];
      const sk = DATA.SKILLS[sid]; if (!sk) return;
      if (actor.mp < (sk.mp || 0)) { toast('Не хватает МП', true); return; }
      actor.mp -= (sk.mp || 0);
      runSkill(actor, sk);
      consumed = true;
    } else if (cmd === 'limit') {
      if (c.limit < LIMIT_MAX) return;
      const lb = DATA.LIMITS[actor.limit]; if (!lb) return;
      c.limit = 0;
      pushLog(`<i class="lb-cry">☼ ${actor.name}: «${lb.ru}»!</i>`, 'crit');
      runLimit(actor, lb);
      consumed = true;
    }

    if (consumed) {
      c.lock = true;
      renderCmdPanel(null);
      renderParty(); renderEnemies(); renderTimeline(); renderLimit();
      setTimeout(() => endTurn(actor), 350);
    }
  }

  function runSkill(actor, sk) {
    const c = state.combat;
    const tgt = sk.target;
    if (tgt === 'self') {
      if (sk.applies) applyStatus(actor, sk.applies);
      if (sk.mpGain)  actor.mp = Math.min(actor.maxMp, actor.mp + sk.mpGain);
      pushLog(`<b>${actor.name}</b>: ${sk.ru}.`, 'heal');
    } else if (tgt === 'enemy') {
      const target = pickAliveEnemy(); if (!target) return;
      doAttack(actor, target, sk);
    } else if (tgt === 'allEnemies') {
      c.enemies.filter(e => e.hp > 0).forEach(e => doAttack(actor, e, sk));
    } else if (tgt === 'ally') {
      const w = pickWoundedAlly() || actor;
      doHeal(actor, w, sk);
    } else if (tgt === 'allAllies') {
      if (sk.cleanseParty) {
        c.party.forEach(u => { if (u.hp > 0) u.statuses = u.statuses.filter(s => s.id === 'guard'); });
        pushLog(`<b>${actor.name}</b>: ${sk.ru}. Партия очищена.`, 'heal');
      }
      if (sk.applies) c.party.forEach(u => { if (u.hp > 0) applyStatus(u, sk.applies); });
    }
  }

  function runLimit(actor, lb) {
    const c = state.combat;
    if (lb.target === 'allEnemies') {
      c.enemies.filter(e => e.hp > 0).forEach(e => {
        // Exploit statuses: x2 if any negative status
        const opts = { ...lb };
        if (lb.exploitStatuses && e.statuses.some(s => s.id !== 'guard')) opts.power = (lb.power || 1) * 2;
        doAttack(actor, e, { ...lb, power: opts.power || lb.power, applies: lb.applies, element: lb.element, critChance: lb.critChance });
      });
    } else if (lb.target === 'allAllies') {
      c.party.forEach(u => {
        if (u.hp <= 0) return;
        if (lb.fullHeal) u.hp = u.maxHp;
        if (lb.cleanseParty) u.statuses = u.statuses.filter(s => s.id === 'guard');
      });
      pushLog(`Партия полностью исцелена!`, 'heal');
    }
  }

  /* ============ Enemy AI ============ */
  function aiAct(actor) {
    const c = state.combat;
    if (!c || c.over || actor.hp <= 0) return endTurn(actor);
    // Pick a target from party
    const targets = c.party.filter(u => u.hp > 0);
    if (!targets.length) return finishEncounter(false);
    const guard = targets.find(u => hasStatus(u, 'guard') && u.atk > 12);
    const target = guard || targets[Math.floor(Math.random() * targets.length)];

    // Element-flavored attack with low chance to apply matching status
    const sk = {
      power: actor.isBoss ? 1.05 : 0.95,
      element: actor.element || 'none',
      critChance: 0.10,
    };
    doAttack(actor, target, { id: 'enemy_strike', target: 'enemy', ...sk, applies: null });
    c.lock = true;
    renderParty(); renderEnemies(); renderTimeline(); renderLimit();
    setTimeout(() => endTurn(actor), 380);
  }

  /* ============ Renderers ============ */
  function renderParty() {
    const c = state.combat;
    const wrap = $('#party-side');
    wrap.innerHTML = '';
    c.party.forEach((u, i) => {
      const card = document.createElement('div');
      card.className = 'party-member ' + (u === c.active ? 'is-active' : '') + (u.hp <= 0 ? ' is-dead' : '');
      card.innerHTML = `
        <div class="pm-art"></div>
        <div class="pm-meta">
          <div class="pm-name">${u.name}</div>
          <div class="hp-bar"><div class="hp-fill" style="width:${(u.hp/u.maxHp)*100}%"></div><div class="hp-text">${u.hp}/${u.maxHp}</div></div>
          <div class="mp-bar"><div class="mp-fill" style="width:${(u.mp/u.maxMp)*100}%"></div><div class="mp-text">МП ${u.mp}/${u.maxMp}</div></div>
          <div class="pm-statuses">${renderStatusIcons(u)}</div>
        </div>`;
      const art = card.querySelector('.pm-art');
      art.innerHTML = SVG[u.art] ? SVG[u.art]() : SVG.heroMale();
      wrap.appendChild(card);
    });
  }

  function renderEnemies() {
    const c = state.combat;
    const wrap = $('#enemy-side');
    wrap.innerHTML = '';
    c.enemies.forEach((e, i) => {
      const card = document.createElement('div');
      card.className = 'enemy-member ' + (e === c.active ? 'is-active' : '') + (e.isBoss ? ' is-boss' : '') + (e.hp <= 0 ? ' is-dead' : '');
      card.innerHTML = `
        <div class="em-art"></div>
        <div class="em-meta">
          <div class="em-name">${e.name}</div>
          <div class="hp-bar"><div class="hp-fill enemy" style="width:${(e.hp/e.maxHp)*100}%"></div><div class="hp-text">${e.hp}/${e.maxHp}</div></div>
          <div class="em-statuses">${renderStatusIcons(e)}</div>
        </div>`;
      const art = card.querySelector('.em-art');
      art.innerHTML = SVG[e.art] ? SVG[e.art]() : SVG.bossSkeleton();
      wrap.appendChild(card);
    });
  }

  function renderStatusIcons(u) {
    return u.statuses.map(s => {
      const def = DATA.STATUSES[s.id]; if (!def) return '';
      return `<span class="st-icon" title="${def.ru} (${s.dur})" style="color:${def.color}">${def.icon}<sup>${s.dur}</sup></span>`;
    }).join('');
  }

  function renderTimeline() {
    const c = state.combat;
    const row = $('#timeline-icons');
    row.innerHTML = '';
    [...c.party, ...c.enemies].filter(u => u.hp > 0).forEach(u => {
      const pct = Math.min(100, (u.tick / TIMELINE_GOAL) * 100);
      const ic = document.createElement('div');
      ic.className = 'tl-icon ' + (u.side === 'party' ? 'tl-party' : 'tl-enemy') + (u === c.active ? ' active' : '');
      ic.style.left = pct + '%';
      const el = DATA.ELEMENTS[u.element] || DATA.ELEMENTS.none;
      ic.innerHTML = `<span class="tl-glyph" style="color:${el.color}">${el.glyph}</span><span class="tl-name">${u.name.split(' ')[0]}</span>`;
      row.appendChild(ic);
    });
  }

  function renderLimit() {
    const c = state.combat;
    $('#limit-fill').style.width = (c.limit / LIMIT_MAX * 100) + '%';
    $('#limit-pct').textContent  = Math.floor(c.limit) + '%';
  }

  function pushLog(html, cls = '') {
    const c = state.combat;
    const log = $('#combat-log');
    const line = document.createElement('div');
    line.className = 'log-line ' + cls;
    line.innerHTML = html;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
    if (c) c.log.push(html);
  }

  /* ============ End encounter ============ */
  function finishEncounter(victory) {
    const c = state.combat;
    if (!c || c.over) return;
    c.over = true;
    c.lock = true;
    renderCmdPanel(null);

    if (victory) {
      if (c.type === 'wave') {
        const r = c.meta.boss.reward;
        applyReward(r);
        pushLog(`<b>Победа!</b> +${r.gold}◈ · +${r.silver}◇ · +${r.exp} опыта.`, 'win');
        toast('Победа!');
        setTimeout(() => showScreen('bosses'), 1400);
      } else if (c.type === 'general') {
        const g = c.meta.general;
        pushLog(`<b>${g.name}</b> повержен. Решай его судьбу.`, 'win');
        // Show recruit overlay
        state.pendingRecruit = { chapter: c.meta.chapter, general: g };
        setTimeout(() => showRecruitOverlay(g), 600);
      } else if (c.type === 'chapterboss') {
        const ch = c.meta.chapter;
        applyReward(ch.boss.reward);
        state.player.story.completed[ch.id] = true;
        pushLog(`<b>${ch.boss.name}</b> повержен. Глава завершена.`, 'win');
        toast('Глава пройдена!');
        saveSoon();
        setTimeout(() => showScreen('story'), 1600);
      }
    } else {
      const lost = Math.min(state.player.gold, Math.floor(state.player.gold * 0.05));
      state.player.gold -= lost;
      pushLog(`Партия пала. Потеряно ${lost}◈.`, 'lose');
      toast('Поражение…', true);
      saveSoon();
      setTimeout(() => showScreen('menu'), 1400);
    }
    renderTopBar();
  }

  function applyReward(r) {
    state.player.gold   += r.gold || 0;
    state.player.silver += r.silver || 0;
    state.player.exp    += r.exp || 0;
    while (state.player.exp >= state.player.expToNext) {
      state.player.exp -= state.player.expToNext;
      state.player.level += 1;
      state.player.expToNext = Math.floor(state.player.expToNext * 1.5);
      pushLog(`<b>Уровень повышен!</b> Теперь ${state.player.level}.`, 'crit');
    }
    if (r.rune && DATA.RUNES[r.rune]) {
      state.player.inventoryRunes.push(r.rune);
      pushLog(`Получена руна: <b>${DATA.RUNES[r.rune].name}</b>.`, 'crit');
    }
    saveSoon();
    renderTopBar();
  }

  /* ============ Recruit overlay ============ */
  function showRecruitOverlay(general) {
    $('#recruit-title').textContent = `Подчинить ${general.name}?`;
    $('#recruit-body').innerHTML = `
      <p>${general.recruitDialog}</p>
      <div class="recruit-stats">
        <span>❤ ${general.baseHp}</span>
        <span>⚔ ${general.atk}</span>
        <span>🛡 ${general.def}</span>
        <span>⚡ ${general.spd}</span>
      </div>
      <div class="recruit-traits">
        Черты: ${general.recruitedTraits.map(tid => DATA.TRAITS[tid]?.name || tid).join(', ')}
      </div>
      <div class="recruit-skills">
        Навыки: ${general.recruitedSkills.map(sid => DATA.SKILLS[sid]?.ru || sid).join(', ')}
      </div>`;
    $('#recruit-overlay').classList.add('show');
  }

  function hideRecruitOverlay() { $('#recruit-overlay').classList.remove('show'); }

  function confirmRecruit() {
    const pend = state.pendingRecruit; if (!pend) return;
    const g = pend.general;
    state.player.story.recruited[g.id] = true;
    state.player.recruits[g.id] = {
      name: g.name, archetype: g.archetype, element: g.element, art: g.art,
      hp: g.baseHp, atk: g.atk, def: g.def, spd: g.spd, mp: g.mp,
      skills: g.recruitedSkills.slice(),
      traits: g.recruitedTraits.slice(),
      fromChapter: pend.chapter.id,
    };
    // Auto-add to party if there's room (up to 3)
    if (state.player.party.length < 3 && !state.player.party.includes(g.id)) {
      state.player.party.push(g.id);
    }
    applyReward(g.reward);
    toast(`${g.name} присоединился к отряду`);
    hideRecruitOverlay();
    state.pendingRecruit = null;
    saveSoon();
    setTimeout(() => { state.currentChapter = pend.chapter.id; showScreen('chapter'); }, 200);
  }

  function defeatGeneral() {
    const pend = state.pendingRecruit; if (!pend) return;
    const g = pend.general;
    state.player.story.defeated[g.id] = true;
    applyReward(g.reward);
    toast(`${g.name} сражён`);
    hideRecruitOverlay();
    state.pendingRecruit = null;
    saveSoon();
    setTimeout(() => { state.currentChapter = pend.chapter.id; showScreen('chapter'); }, 200);
  }

  /* ============ Character screen ============ */
  function renderCharacter() {
    renderTopBar();
    const p = state.player;
    const arch = DATA.ARCHETYPES[p.archetype] || DATA.ARCHETYPES.warrior;
    // Use archetype art if available, else gender portrait
    const artHtml = (SVG[arch.art] && SVG[arch.art]()) || (state.session.gender === 'female' ? SVG.heroFemale() : SVG.heroMale());
    $('#char-art').innerHTML = artHtml;
    $('#char-name-plate').textContent = state.session.username;
    $('#char-element-row').innerHTML  = `<span class="archetype-pill">${arch.ru}</span>`;
    // Compute effective stats
    const u = buildUnit('player');
    $('#stat-level').textContent  = p.level;
    $('#stat-exp').textContent    = `${p.exp} / ${p.expToNext}`;
    $('#exp-fill').style.width    = Math.min(100, (p.exp / p.expToNext) * 100) + '%';
    $('#stat-hp').textContent     = u.maxHp;
    $('#stat-atk').textContent    = u.atk;
    $('#stat-def').textContent    = u.def;
    $('#stat-spd').textContent    = u.spd;
    $('#stat-potions').textContent = p.potions;
    // Traits
    const trList = $('#trait-list');
    trList.innerHTML = '';
    p.traits.forEach(tid => {
      const t = DATA.TRAITS[tid]; if (!t) return;
      const row = document.createElement('div');
      row.className = 'trait-row';
      row.innerHTML = `<div class="trait-name">${t.name}</div><div class="trait-desc">${t.desc}</div>`;
      trList.appendChild(row);
    });
    // Equipment
    const eq = p.equipment;
    [['head','#eq-head'],['armor','#eq-armor'],['weapon','#eq-weapon'],['boots','#eq-boots']].forEach(([k, sel]) => {
      const el = $(sel); const slot = el.closest('.equip-slot');
      if (eq[k]) { el.textContent = eq[k]; slot.classList.add('has-item'); }
      else       { el.textContent = '—';   slot.classList.remove('has-item'); }
    });
    // Party tab
    renderPartyTab();
    // Runes tab
    renderRunesTab();
  }

  function renderPartyTab() {
    const wrap = $('#party-roster');
    wrap.innerHTML = '';
    const p = state.player;
    // Player as the first card
    const arch = DATA.ARCHETYPES[p.archetype] || DATA.ARCHETYPES.warrior;
    const meCard = document.createElement('div');
    meCard.className = 'party-card you' + (p.party.includes('player') ? ' active' : '');
    meCard.innerHTML = `
      <div class="party-art"></div>
      <div class="party-name">${state.session.username}</div>
      <div class="party-sub">${arch.ru} · Лвл ${p.level}</div>
      <div class="party-tags">${p.traits.map(t => `<span class="tag">${DATA.TRAITS[t]?.name||t}</span>`).join('')}</div>
      <button class="party-toggle" data-pid="player">${p.party.includes('player') ? 'В отряде' : 'Включить'}</button>`;
    meCard.querySelector('.party-art').innerHTML = SVG[arch.art] ? SVG[arch.art]() : SVG.heroMale();
    wrap.appendChild(meCard);
    // Recruits
    Object.entries(p.recruits).forEach(([id, rec]) => {
      const inParty = p.party.includes(id);
      const a = DATA.ARCHETYPES[rec.archetype] || DATA.ARCHETYPES.warrior;
      const card = document.createElement('div');
      card.className = 'party-card recruit ' + (inParty ? 'active' : '');
      card.innerHTML = `
        <div class="party-art"></div>
        <div class="party-name">${rec.name}</div>
        <div class="party-sub">${a.ru} · ${(DATA.ELEMENTS[rec.element]||DATA.ELEMENTS.none).ru}</div>
        <div class="party-tags">${rec.traits.map(t => `<span class="tag">${DATA.TRAITS[t]?.name||t}</span>`).join('')}</div>
        <button class="party-toggle" data-pid="${id}">${inParty ? 'В отряде ✓' : 'Включить'}</button>`;
      card.querySelector('.party-art').innerHTML = SVG[rec.art] ? SVG[rec.art]() : SVG.heroMale();
      wrap.appendChild(card);
    });
    // Wire toggles
    wrap.querySelectorAll('.party-toggle').forEach(btn => {
      btn.addEventListener('click', () => togglePartyMember(btn.dataset.pid));
    });
  }

  function togglePartyMember(id) {
    const p = state.player;
    const idx = p.party.indexOf(id);
    if (idx >= 0) {
      if (id === 'player') return toast('Главного героя не убрать из отряда', true);
      p.party.splice(idx, 1);
    } else {
      if (p.party.length >= 3) return toast('В отряде уже трое', true);
      p.party.push(id);
    }
    saveSoon();
    renderPartyTab();
  }

  function renderRunesTab() {
    const p = state.player;
    const wrap = $('#rune-equip');
    wrap.innerHTML = '';
    // Player slot grid
    const slotRow = document.createElement('div');
    slotRow.className = 'rune-slot-row';
    slotRow.innerHTML = `<div class="rune-owner">${state.session.username}</div><div class="rune-slots"></div>`;
    const slotsEl = slotRow.querySelector('.rune-slots');
    ['slot1','slot2','slot3'].forEach(slot => {
      const rid = p.runes[slot];
      const r = rid ? DATA.RUNES[rid] : null;
      const cell = document.createElement('div');
      cell.className = 'rune-slot ' + (r ? 'filled' : 'empty');
      cell.innerHTML = r
        ? `<div class="rune-icon"></div><div class="rune-name">${r.name}</div><div class="rune-desc">${r.desc}</div>`
        : `<div class="rune-empty-glyph">◇</div><div class="rune-name">Пустой слот</div>`;
      if (r) cell.querySelector('.rune-icon').innerHTML = SVG.runeIcon(rid);
      cell.addEventListener('click', () => onRuneSlotClick(slot));
      slotsEl.appendChild(cell);
    });
    wrap.appendChild(slotRow);

    // Inventory
    const inv = $('#rune-inventory');
    inv.innerHTML = '';
    p.inventoryRunes.forEach((rid, i) => {
      const r = DATA.RUNES[rid]; if (!r) return;
      const cell = document.createElement('div');
      cell.className = 'rune-inv-cell' + (state.runeUi.picked === i ? ' picked' : '');
      cell.innerHTML = `<div class="rune-icon"></div><div class="rune-name">${r.name}</div><div class="rune-desc">${r.desc}</div>`;
      cell.querySelector('.rune-icon').innerHTML = SVG.runeIcon(rid);
      cell.addEventListener('click', () => onRuneInvClick(i));
      inv.appendChild(cell);
    });
    if (!p.inventoryRunes.length) {
      inv.innerHTML = `<div class="rune-empty-msg">Свободных рун нет. Найди их в сюжетке или купи у торговца.</div>`;
    }
  }

  function onRuneInvClick(i) {
    state.runeUi.picked = state.runeUi.picked === i ? null : i;
    renderRunesTab();
  }
  function onRuneSlotClick(slot) {
    const p = state.player;
    if (state.runeUi.picked == null) {
      // Unequip
      if (p.runes[slot]) {
        p.inventoryRunes.push(p.runes[slot]);
        p.runes[slot] = null;
        saveSoon(); renderRunesTab();
      }
      return;
    }
    const rid = p.inventoryRunes[state.runeUi.picked];
    if (!rid) return;
    // If slot occupied, swap to inventory
    if (p.runes[slot]) p.inventoryRunes.push(p.runes[slot]);
    p.runes[slot] = rid;
    p.inventoryRunes.splice(state.runeUi.picked, 1);
    state.runeUi.picked = null;
    saveSoon(); renderRunesTab();
  }

  /* ============ Shop ============ */
  function renderShop() {
    renderTopBar();
    const extras = $('#shop-extras'); extras.innerHTML = '';
    const potion = document.createElement('div');
    potion.className = 'shop-extra';
    potion.innerHTML = `
      <div class="shop-extra-icon">🧪</div>
      <div class="shop-extra-body">
        <div class="shop-extra-name">Зелье исцеления</div>
        <div class="shop-extra-sub">Восстанавливает 50% здоровья в бою</div>
      </div>
      <div class="shop-price"><div class="res res-gold"><span class="res-icon">◈</span><span>${POTION_PRICE.gold}</span></div></div>
      <button class="shop-buy">Купить</button>`;
    potion.querySelector('.shop-buy').addEventListener('click', () => {
      if (state.player.gold < POTION_PRICE.gold) return toast('Не хватает золота', true);
      state.player.gold -= POTION_PRICE.gold;
      state.player.potions += 1;
      toast('Зелье добавлено');
      syncResources(); saveSoon(); renderShop();
    });
    extras.appendChild(potion);

    // Runes
    const runesWrap = $('#shop-runes');
    runesWrap.innerHTML = `<div class="shop-runes-title">Руны навыков</div><div class="shop-runes-grid"></div>`;
    const grid = runesWrap.querySelector('.shop-runes-grid');
    DATA.shopRunes.forEach(entry => {
      const r = DATA.RUNES[entry.runeId]; if (!r) return;
      const card = document.createElement('div');
      card.className = 'shop-rune';
      card.innerHTML = `
        <div class="shop-rune-icon"></div>
        <div class="shop-rune-name">${r.name}</div>
        <div class="shop-rune-desc">${r.desc}</div>
        <div class="shop-rune-foot">
          <div class="shop-price">
            ${entry.price.gold   ? `<div class="res res-gold"><span class="res-icon">◈</span><span>${entry.price.gold}</span></div>`   : ''}
            ${entry.price.silver ? `<div class="res res-silver"><span class="res-icon">◇</span><span>${entry.price.silver}</span></div>` : ''}
          </div>
          <button class="shop-buy">Купить</button>
        </div>`;
      card.querySelector('.shop-rune-icon').innerHTML = SVG.runeIcon(entry.runeId);
      card.querySelector('.shop-buy').addEventListener('click', () => {
        const p = state.player;
        if (p.gold < (entry.price.gold||0) || p.silver < (entry.price.silver||0))
          return toast('Не хватает монет', true);
        p.gold   -= (entry.price.gold   || 0);
        p.silver -= (entry.price.silver || 0);
        p.inventoryRunes.push(entry.runeId);
        toast(`Куплено: ${r.name}`);
        syncResources(); saveSoon(); renderShop();
      });
      grid.appendChild(card);
    });

    // Sets
    const wrap = $('#shop-sets'); wrap.innerHTML = '';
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
        </div>`;
      card.querySelector('.shop-buy').addEventListener('click', () => buySet(set));
      wrap.appendChild(card);
    });
  }

  function buySet(set) {
    const p = state.player;
    if (p.ownedSets.includes(set.id)) return;
    if (p.gold < set.price.gold || p.silver < set.price.silver) return toast('Не хватает монет', true);
    p.gold -= set.price.gold; p.silver -= set.price.silver;
    p.ownedSets.push(set.id);
    p.equipment = { ...set.items };
    toast(`Куплено: ${set.name}`);
    saveSoon(); renderShop();
  }

  /* ============ Logout ============ */
  function logout() {
    API.logout();
    state.session = null; state.player = null;
    $('#form-login').reset(); $('#form-register').reset();
    showBottomNav(false);
    showScreen('auth');
  }

  /* ============ Wiring ============ */
  function wireNav() {
    document.body.addEventListener('click', (e) => {
      const t = e.target.closest('[data-goto]');
      if (!t) return;
      showScreen(t.dataset.goto);
    });
    $('#btn-logout').addEventListener('click', logout);
    $('#fight-back-btn').addEventListener('click', () => {
      if (state.combat && !state.combat.over) {
        finishEncounter(false);
      } else {
        showScreen('menu');
      }
    });
  }

  function wireBottomNav() {
    SVG.inject('.bottom-nav .nav-icon[data-icon="hub"]',  SVG.iconNavHub());
    SVG.inject('.bottom-nav .nav-icon[data-icon="char"]', SVG.iconNavChar());
  }

  function wireCharacterTabs() {
    $$('.char-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.chartab;
        $$('.char-tab').forEach(t => t.classList.toggle('active', t === tab));
        $$('.char-tab-body').forEach(b => b.classList.toggle('active', b.dataset.tabbody === key));
      });
    });
  }

  function wireCmdPanel() {
    $$('#cmd-panel .cmd-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        executePlayerCommand(btn.dataset.cmd);
      });
    });
  }

  function wireRecruitOverlay() {
    $('#recruit-confirm').addEventListener('click', confirmRecruit);
    $('#recruit-cancel').addEventListener('click', defeatGeneral);
  }

  /* ============ Server status ============ */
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

  /* ============ Boot ============ */
  async function boot() {
    spawnEmbers();
    initAuth();
    wireNav();
    wireBottomNav();
    wireCharacterTabs();
    wireCmdPanel();
    wireRecruitOverlay();
    initServerStatus();

    await new Promise(r => setTimeout(r, 250));
    const session = API.currentSession();
    if (session) {
      state.session = session;
      try {
        const remote = await API.load();
        await enterGame(remote);
        return;
      } catch { API.logout(); }
    }
    showBottomNav(false);
    showScreen('auth');
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
