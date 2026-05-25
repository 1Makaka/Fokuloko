/* ============================================================
   FOKULOKO — SHOP
   Рендер лавки, покупка, авто-экипировка.
   ============================================================ */

const Shop = (() => {

  function qualityLabel(q) {
    if (q === 'common') return 'обычное';
    if (q === 'rare') return 'редкое';
    return q;
  }

  function bonusLabel(key) {
    return {
      def: 'Защита',
      hp: 'Здоровье',
      dmg: 'Урон',
      dex: 'Ловкость',
      str: 'Сила',
      mag: 'Магия'
    }[key] || key;
  }

  function canAfford(hero, item) {
    return hero.gold >= item.price.gold && hero.silver >= item.price.silver;
  }

  function buy(hero, itemId) {
    const item = GameData.items[itemId];
    if (!item) throw new Error('Нет такого товара.');
    if (hero.owned.includes(itemId)) throw new Error('Это уже у тебя есть.');
    if (!canAfford(hero, item)) throw new Error('Недостаточно средств.');
    hero.gold -= item.price.gold;
    hero.silver -= item.price.silver;
    hero.owned.push(itemId);
    // авто-экипировка в свободный слот
    if (!hero.equipped[item.slot]) {
      hero.equipped[item.slot] = itemId;
    }
    return item;
  }

  function render(hero, container) {
    container.innerHTML = '';
    GameData.itemList.forEach(item => {
      const owned = hero.owned.includes(item.id);
      const affordable = canAfford(hero, item);
      const el = document.createElement('div');
      el.className = 'shop-item';
      el.innerHTML = `
        <div class="item-quality-band">${qualityLabel(item.quality)}</div>
        <div class="item-emblem">${GameData.itemEmblem(item.emblem)}</div>
        <h3>${item.name}</h3>
        <p class="item-flavor">«${item.flavor}»</p>
        <div class="item-bonuses">
          ${Object.entries(item.bonuses).map(([k, v]) =>
            `<div class="bonus-row"><span>${bonusLabel(k)}</span><b>+${v}</b></div>`
          ).join('')}
        </div>
        <div class="item-price">
          <span class="price-gold">${item.price.gold} ⚜ золота</span>
          <span class="price-silver">${item.price.silver} ◈ серебра</span>
        </div>
        <button class="btn-buy ${owned ? 'owned' : ''}"
                ${owned || !affordable ? 'disabled' : ''}
                data-buy="${item.id}">
          ${owned ? '✓ В сундуке героя' : (affordable ? 'Купить' : 'Не хватает средств')}
        </button>
      `;
      container.appendChild(el);
    });
  }

  return { render, buy };
})();
