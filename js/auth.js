/* ============================================================
   FOKULOKO — AUTH
   Псевдо-онлайн: аккаунты хранятся в localStorage.
   Имитирует серверный реестр + сессию текущего героя.
   ============================================================ */

const Auth = (() => {
  const ACCOUNTS_KEY = 'fokuloko.accounts';
  const SESSION_KEY = 'fokuloko.session';

  function loadAccounts() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveAccounts(acc) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc));
  }

  // простой хеш — не криптография, но и не plaintext в storage
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return h.toString(16);
  }

  function buildHero(name, gender) {
    return {
      name,
      gender,
      level: 1,
      xp: 0,
      stats: { str: 10, dex: 10, mag: 10 },
      hp: 100,
      gold: 25,
      silver: 10,
      equipped: { armor: null, weapon: null },
      owned: [],
      defeatedBosses: []
    };
  }

  return {
    register({ name, password, gender }) {
      const accounts = loadAccounts();
      const key = name.trim().toLowerCase();
      if (!key) throw new Error('Введи имя героя.');
      if (key.length < 2) throw new Error('Имя слишком коротко.');
      if (password.length < 3) throw new Error('Тайное слово слишком короткое.');
      if (accounts[key]) throw new Error('Герой с таким именем уже бродит по миру.');
      accounts[key] = {
        passHash: hash(password),
        hero: buildHero(name.trim(), gender)
      };
      saveAccounts(accounts);
      this.setSession(key);
      return accounts[key].hero;
    },

    login({ name, password }) {
      const accounts = loadAccounts();
      const key = name.trim().toLowerCase();
      const acc = accounts[key];
      if (!acc) throw new Error('Такого героя нет в наших свитках.');
      if (acc.passHash !== hash(password)) throw new Error('Тайное слово не совпадает.');
      this.setSession(key);
      return acc.hero;
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    },

    setSession(key) {
      localStorage.setItem(SESSION_KEY, key);
    },

    currentKey() {
      return localStorage.getItem(SESSION_KEY);
    },

    getHero() {
      const key = this.currentKey();
      if (!key) return null;
      const accounts = loadAccounts();
      return accounts[key]?.hero || null;
    },

    saveHero(hero) {
      const key = this.currentKey();
      if (!key) return;
      const accounts = loadAccounts();
      if (!accounts[key]) return;
      accounts[key].hero = hero;
      saveAccounts(accounts);
    }
  };
})();
