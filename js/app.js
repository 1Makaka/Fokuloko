/* ============================================================
   FOKULOKO — APP
   Навигация, инициализация, связывание UI.
   ============================================================ */

const App = (() => {

  function show(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + screenId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function toast(msg, kind = '') {
    const host = document.getElementById('toast-host');
    const el = document.createElement('div');
    el.className = 'toast' + (kind === 'bad' ? ' toast-bad' : kind === 'good' ? ' toast-good' : '');
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function refreshHeader() {
    const hero = Auth.getHero();
    if (!hero) return;
    document.getElementById('header-avatar').innerHTML = GameData.miniAvatar(hero.gender);
    document.getElementById('header-name').textContent = hero.name;
    document.getElementById('header-level').textContent = hero.level;
    document.getElementById('res-gold').textContent = hero.gold;
    document.getElementById('res-silver').textContent = hero.silver;
  }

  function refreshCharacter() {
    const hero = Auth.getHero();
    if (!hero) return;
    const calc = Character.fullStats(hero);
    Character.renderPortrait(hero, document.getElementById('character-portrait'));
    document.getElementById('char-name').textContent = hero.name;
    document.getElementById('char-class').textContent = hero.gender === 'female' ? 'Странница' : 'Странник';
    document.getElementById('stat-str').textContent = calc.stats.str;
    document.getElementById('stat-dex').textContent = calc.stats.dex;
    document.getElementById('stat-mag').textContent = calc.stats.mag;
    document.getElementById('stat-hp').textContent = `${calc.maxHP} / ${calc.maxHP}`;
    document.getElementById('stat-dmg').textContent = calc.damage;
    document.getElementById('stat-def').textContent = calc.defense;

    document.querySelectorAll('#equip-list .equip-slot').forEach(li => {
      const slot = li.dataset.slot;
      const id = hero.equipped[slot];
      li.querySelector('b').textContent = id ? GameData.items[id].name.replace('Комплект «', '').replace('»', '') : '—';
    });
  }

  function navigate(screen) {
    refreshHeader();
    if (screen === 'menu') show('menu');
    else if (screen === 'character') { refreshCharacter(); show('character'); }
    else if (screen === 'shop') { Shop.render(Auth.getHero(), document.getElementById('shop-grid')); show('shop'); }
    else if (screen === 'bosses') {
      document.getElementById('boss-battle-view').classList.add('hidden');
      document.getElementById('boss-list-view').classList.remove('hidden');
      Bosses.render();
      show('bosses');
    }
  }

  function setupAuthForms() {
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('form-' + tab.dataset.tab).classList.add('active');
      });
    });

    document.getElementById('form-login').addEventListener('submit', e => {
      e.preventDefault();
      const err = document.getElementById('login-error');
      err.textContent = '';
      try {
        Auth.login({
          name: document.getElementById('login-name').value,
          password: document.getElementById('login-pass').value
        });
        afterAuth();
      } catch (ex) {
        err.textContent = ex.message;
      }
    });

    document.getElementById('form-register').addEventListener('submit', e => {
      e.preventDefault();
      const err = document.getElementById('reg-error');
      err.textContent = '';
      try {
        Auth.register({
          name: document.getElementById('reg-name').value,
          password: document.getElementById('reg-pass').value,
          gender: document.querySelector('input[name="gender"]:checked').value
        });
        afterAuth();
        toast('Добро пожаловать в Фокулоко, ' + Auth.getHero().name + '!', 'good');
      } catch (ex) {
        err.textContent = ex.message;
      }
    });
  }

  function afterAuth() {
    refreshHeader();
    navigate('menu');
  }

  function setupNav() {
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      Auth.logout();
      show('auth');
    });

    // делегирование: магазин
    document.getElementById('shop-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-buy]');
      if (!btn) return;
      const hero = Auth.getHero();
      try {
        const item = Shop.buy(hero, btn.dataset.buy);
        Auth.saveHero(hero);
        toast(`Приобретено: ${item.name}`, 'good');
        Shop.render(hero, document.getElementById('shop-grid'));
        refreshHeader();
      } catch (ex) {
        toast(ex.message, 'bad');
      }
    });

    // делегирование: боссы
    document.getElementById('boss-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-boss]');
      if (!btn || btn.disabled) return;
      Battle.start(btn.dataset.boss, Auth.getHero());
    });

    Battle.bindActions();
  }

  function boot() {
    setupAuthForms();
    setupNav();
    if (Auth.getHero()) {
      afterAuth();
    } else {
      show('auth');
    }
  }

  return { boot, navigate, refreshHeader, toast };
})();

document.addEventListener('DOMContentLoaded', App.boot);
