/* ============================================================
   FOKULOKO — DATA LAYER
   Содержит SVG портреты, боссов, предметы магазина и формулы
   ============================================================ */

const GameData = {};

/* ---------- СНАРЯЖЕНИЕ ---------- */
GameData.items = {
  ironGuard: {
    id: 'ironGuard',
    name: 'Комплект «Железный Страж»',
    slot: 'armor',
    quality: 'common',
    flavor: 'Простая, но прочная кольчуга кузнецов Старого Гарна. Видавшая виды.',
    bonuses: { def: 8, hp: 30 },
    price: { gold: 120, silver: 60 },
    emblem: 'armor-iron'
  },
  hunterBlade: {
    id: 'hunterBlade',
    name: 'Комплект «Клинок Охотника»',
    slot: 'weapon',
    quality: 'common',
    flavor: 'Лёгкий меч, выкованный из стали лесных рудокопов. Быстр в умелых руках.',
    bonuses: { dmg: 6, dex: 3 },
    price: { gold: 90, silver: 80 },
    emblem: 'weapon-blade'
  }
};

GameData.itemList = Object.values(GameData.items);

/* ---------- БОССЫ ---------- */
GameData.bosses = [
  {
    id: 'gloom_wolf',
    name: 'Сумеречный Волк',
    title: 'Страж Чёрной Чащи',
    emoji: '🐺',
    hp: 80,
    dmg: 9,
    minLevel: 1,
    reward: { gold: 50, silver: 20, xp: 30 }
  },
  {
    id: 'bone_knight',
    name: 'Костяной Рыцарь',
    title: 'Падший защитник Эльдмура',
    emoji: '💀',
    hp: 160,
    dmg: 14,
    minLevel: 2,
    reward: { gold: 110, silver: 45, xp: 65 }
  },
  {
    id: 'ash_drake',
    name: 'Пепельный Дрейк',
    title: 'Дитя угасших вулканов',
    emoji: '🐉',
    hp: 280,
    dmg: 22,
    minLevel: 4,
    reward: { gold: 240, silver: 100, xp: 150 }
  }
];

/* ---------- ФОРМУЛЫ ---------- */
GameData.calc = {
  maxHP: (hero) => 100 + (hero.stats.str * 4) + (hero.equipBonus.hp || 0),
  damage: (hero) => hero.stats.str + Math.floor(hero.stats.dex / 2) + 2 + (hero.equipBonus.dmg || 0),
  defense: (hero) => Math.floor(hero.stats.str / 4) + (hero.equipBonus.def || 0),
  xpToNext: (lvl) => 60 + lvl * 40
};

/* ============================================================
   SVG-ПОРТРЕТЫ ПЕРСОНАЖЕЙ
   Реалистичный фэнтези-стиль: подробный шейдинг градиентами,
   тени, индивидуальные черты. Скейл — высота 480px.
   ============================================================ */

GameData.portraits = {};

/* --- общая палитра для одежды (зависит от снаряжения) --- */
function _armorColors(eq) {
  const armor = (eq && typeof eq === 'object') ? eq.armor : eq;
  if (armor === 'ironGuard') {
    return {
      cloth: '#6a7480',     // стальной серый
      clothDark: '#3a4250',
      trim: '#c9ad6b',
      leather: '#3a2a1a'
    };
  }
  return {
    cloth: '#3d2a1f',       // обычная коричневая туника
    clothDark: '#241612',
    trim: '#5a4028',
    leather: '#2a1a10'
  };
}

function _hasArmor(eq, id) {
  if (eq && typeof eq === 'object') return eq.armor === id;
  return eq === id;
}

function _hasWeapon(eq, id) {
  if (eq && typeof eq === 'object') return eq.weapon === id;
  return eq === id;
}

function _weaponSVG(eq, x, y) {
  if (!_hasWeapon(eq, 'hunterBlade')) return '';
  // меч в правой руке героя (правый край)
  return `
    <g transform="translate(${x},${y}) rotate(15)">
      <rect x="-3" y="-110" width="6" height="110" fill="url(#bladeGrad)" stroke="#1a1a1a" stroke-width="0.4"/>
      <rect x="-18" y="0" width="36" height="5" rx="1" fill="#5a4028" stroke="#1a1408" stroke-width="0.5"/>
      <rect x="-3" y="3" width="6" height="22" fill="#2a1810" stroke="#1a0e08" stroke-width="0.4"/>
      <circle cx="0" cy="28" r="4" fill="#c9ad6b" stroke="#5a4028" stroke-width="0.6"/>
    </g>
  `;
}

/* --- мужчина --- */
GameData.portraits.male = function(equipped) {
  const c = _armorColors(equipped);
  return `
<svg viewBox="0 0 300 500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skinM" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#e8c4a0"/>
      <stop offset="55%" stop-color="#c8a07c"/>
      <stop offset="100%" stop-color="#7a5238"/>
    </linearGradient>
    <linearGradient id="hairM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="#3a241a"/>
      <stop offset="100%" stop-color="#1a0e08"/>
    </linearGradient>
    <linearGradient id="clothM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="${c.cloth}"/>
      <stop offset="100%" stop-color="${c.clothDark}"/>
    </linearGradient>
    <linearGradient id="leatherM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="${c.leather}"/>
      <stop offset="100%" stop-color="#160a06"/>
    </linearGradient>
    <linearGradient id="bladeGrad" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stop-color="#8a8e94"/>
      <stop offset="50%" stop-color="#e0e4ea"/>
      <stop offset="100%" stop-color="#5a5e64"/>
    </linearGradient>
    <radialGradient id="cheekM" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#b06850" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#b06850" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- плащ за спиной -->
  <path d="M60 250 Q40 350 70 460 L120 470 L100 280 Z" fill="${c.clothDark}" opacity="0.85"/>
  <path d="M240 250 Q260 350 230 460 L180 470 L200 280 Z" fill="${c.clothDark}" opacity="0.85"/>

  <!-- ноги -->
  <path d="M120 380 L110 480 L140 480 L145 380 Z" fill="url(#leatherM)"/>
  <path d="M155 380 L160 480 L190 480 L180 380 Z" fill="url(#leatherM)"/>
  <!-- сапоги -->
  <path d="M105 470 L145 470 L148 488 L102 488 Z" fill="#1a0e08" stroke="#000" stroke-width="0.5"/>
  <path d="M155 470 L195 470 L198 488 L152 488 Z" fill="#1a0e08" stroke="#000" stroke-width="0.5"/>

  <!-- пояс -->
  <rect x="105" y="365" width="90" height="18" fill="url(#leatherM)" stroke="#0a0604" stroke-width="0.6"/>
  <rect x="143" y="365" width="14" height="18" fill="${c.trim}" stroke="#0a0604" stroke-width="0.6"/>

  <!-- торс / туника -->
  <path d="M95 220 Q90 240 95 275 L100 370 L200 370 L205 275 Q210 240 205 220
           Q175 200 150 200 Q125 200 95 220 Z" fill="url(#clothM)" stroke="#0a0604" stroke-width="0.8"/>
  <!-- складки -->
  <path d="M120 250 L125 360" stroke="#000" stroke-width="0.8" opacity="0.4"/>
  <path d="M150 245 L150 365" stroke="#000" stroke-width="0.8" opacity="0.4"/>
  <path d="M180 250 L175 360" stroke="#000" stroke-width="0.8" opacity="0.4"/>
  <!-- V-вырез -->
  <path d="M140 195 L150 235 L160 195 Z" fill="url(#skinM)" stroke="#0a0604" stroke-width="0.6"/>
  <!-- кайма -->
  <path d="M95 220 Q125 200 150 200 Q175 200 205 220" fill="none" stroke="${c.trim}" stroke-width="2"/>

  <!-- руки -->
  <path d="M95 225 L78 320 L92 330 L110 235 Z" fill="url(#clothM)" stroke="#0a0604" stroke-width="0.7"/>
  <path d="M205 225 L222 320 L208 330 L190 235 Z" fill="url(#clothM)" stroke="#0a0604" stroke-width="0.7"/>
  <!-- кисти -->
  <ellipse cx="83" cy="335" rx="11" ry="14" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.6"/>
  <ellipse cx="217" cy="335" rx="11" ry="14" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.6"/>

  <!-- наплечники (если железо) -->
  ${_hasArmor(equipped, 'ironGuard') ? `
    <path d="M85 215 Q75 245 92 250 L120 235 L115 210 Q100 205 85 215 Z" fill="#8a929c" stroke="#1a1e24" stroke-width="0.8"/>
    <path d="M215 215 Q225 245 208 250 L180 235 L185 210 Q200 205 215 215 Z" fill="#8a929c" stroke="#1a1e24" stroke-width="0.8"/>
    <path d="M85 215 Q75 245 92 250" fill="none" stroke="#dadfe6" stroke-width="1.2" opacity="0.6"/>
    <path d="M215 215 Q225 245 208 250" fill="none" stroke="#dadfe6" stroke-width="1.2" opacity="0.6"/>
  ` : ''}

  <!-- шея -->
  <path d="M138 175 L138 210 L162 210 L162 175 Z" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.6"/>
  <ellipse cx="150" cy="206" rx="14" ry="4" fill="#000" opacity="0.25"/>

  <!-- голова -->
  <ellipse cx="150" cy="140" rx="42" ry="50" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.7"/>
  <!-- скулы тенью -->
  <path d="M112 145 Q118 175 142 182" fill="none" stroke="#7a4828" stroke-width="2" opacity="0.35"/>
  <path d="M188 145 Q182 175 158 182" fill="none" stroke="#7a4828" stroke-width="2" opacity="0.35"/>
  <!-- щёки -->
  <ellipse cx="120" cy="158" rx="8" ry="6" fill="url(#cheekM)"/>
  <ellipse cx="180" cy="158" rx="8" ry="6" fill="url(#cheekM)"/>

  <!-- волосы -->
  <path d="M108 110 Q100 80 130 75 Q150 65 175 75 Q200 78 192 115
           L188 100 Q170 92 150 92 Q130 92 112 105 Z" fill="url(#hairM)" stroke="#0a0604" stroke-width="0.8"/>
  <!-- пряди -->
  <path d="M115 110 Q130 100 145 105" fill="none" stroke="#1a0e08" stroke-width="1.5" opacity="0.7"/>
  <path d="M155 105 Q175 100 188 112" fill="none" stroke="#1a0e08" stroke-width="1.5" opacity="0.7"/>

  <!-- брови -->
  <path d="M124 132 Q132 128 142 132" fill="none" stroke="#1a0e08" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M158 132 Q168 128 176 132" fill="none" stroke="#1a0e08" stroke-width="2.2" stroke-linecap="round"/>

  <!-- глаза -->
  <ellipse cx="133" cy="142" rx="6" ry="3.5" fill="#fff" stroke="#3a2418" stroke-width="0.6"/>
  <ellipse cx="167" cy="142" rx="6" ry="3.5" fill="#fff" stroke="#3a2418" stroke-width="0.6"/>
  <circle cx="134" cy="143" r="2.4" fill="#3a5a4a"/>
  <circle cx="168" cy="143" r="2.4" fill="#3a5a4a"/>
  <circle cx="134.5" cy="142.5" r="0.9" fill="#fff"/>
  <circle cx="168.5" cy="142.5" r="0.9" fill="#fff"/>

  <!-- нос -->
  <path d="M148 148 Q145 165 144 172 Q150 175 156 172 Q155 165 152 148"
        fill="none" stroke="#7a4828" stroke-width="1.5" opacity="0.55" stroke-linecap="round"/>

  <!-- рот -->
  <path d="M138 178 Q150 183 162 178" fill="none" stroke="#5a2818" stroke-width="2" stroke-linecap="round"/>
  <path d="M138 178 Q150 176 162 178" fill="none" stroke="#3a1408" stroke-width="0.8" opacity="0.7"/>

  <!-- борода/щетина -->
  <path d="M118 170 Q150 195 182 170 Q175 185 150 192 Q125 185 118 170 Z"
        fill="#1a0e08" opacity="0.45"/>

  <!-- уши -->
  <ellipse cx="108" cy="145" rx="5" ry="9" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.6"/>
  <ellipse cx="192" cy="145" rx="5" ry="9" fill="url(#skinM)" stroke="#5a3820" stroke-width="0.6"/>

  <!-- меч если оружие -->
  ${_weaponSVG(equipped, 220, 360)}
</svg>`;
};

/* --- женщина --- */
GameData.portraits.female = function(equipped) {
  const c = _armorColors(equipped);
  return `
<svg viewBox="0 0 300 500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skinF" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#f6dcc0"/>
      <stop offset="55%" stop-color="#deb494"/>
      <stop offset="100%" stop-color="#8a5a3e"/>
    </linearGradient>
    <linearGradient id="hairF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="#6a2818"/>
      <stop offset="50%" stop-color="#4a180c"/>
      <stop offset="100%" stop-color="#1a0604"/>
    </linearGradient>
    <linearGradient id="clothF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="${c.cloth}"/>
      <stop offset="100%" stop-color="${c.clothDark}"/>
    </linearGradient>
    <linearGradient id="leatherF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="${c.leather}"/>
      <stop offset="100%" stop-color="#160a06"/>
    </linearGradient>
    <linearGradient id="bladeGrad" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stop-color="#8a8e94"/>
      <stop offset="50%" stop-color="#e0e4ea"/>
      <stop offset="100%" stop-color="#5a5e64"/>
    </linearGradient>
    <radialGradient id="cheekF" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c87858" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#c87858" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lipF" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#a8382a"/>
      <stop offset="100%" stop-color="#6a1a10"/>
    </radialGradient>
  </defs>

  <!-- волосы за плечами -->
  <path d="M95 145 Q70 240 85 360 L120 370 L115 200 Z" fill="url(#hairF)"/>
  <path d="M205 145 Q230 240 215 360 L180 370 L185 200 Z" fill="url(#hairF)"/>

  <!-- плащ -->
  <path d="M65 250 Q48 350 78 460 L122 470 L102 280 Z" fill="${c.clothDark}" opacity="0.85"/>
  <path d="M235 250 Q252 350 222 460 L178 470 L198 280 Z" fill="${c.clothDark}" opacity="0.85"/>

  <!-- ноги -->
  <path d="M122 380 L112 480 L142 480 L147 380 Z" fill="url(#leatherF)"/>
  <path d="M153 380 L158 480 L188 480 L178 380 Z" fill="url(#leatherF)"/>
  <path d="M107 470 L147 470 L150 488 L104 488 Z" fill="#1a0e08" stroke="#000" stroke-width="0.5"/>
  <path d="M153 470 L193 470 L196 488 L150 488 Z" fill="#1a0e08" stroke="#000" stroke-width="0.5"/>

  <!-- пояс -->
  <rect x="105" y="365" width="90" height="16" fill="url(#leatherF)" stroke="#0a0604" stroke-width="0.6"/>
  <ellipse cx="150" cy="373" rx="9" ry="6" fill="${c.trim}" stroke="#0a0604" stroke-width="0.6"/>

  <!-- торс (приталенный) -->
  <path d="M100 225 Q92 250 98 280 L108 365 L192 365 L202 280 Q208 250 200 225
           Q175 205 150 205 Q125 205 100 225 Z" fill="url(#clothF)" stroke="#0a0604" stroke-width="0.8"/>
  <!-- талия линия -->
  <path d="M105 305 Q150 318 195 305" fill="none" stroke="#000" stroke-width="0.8" opacity="0.4"/>
  <!-- складки юбки -->
  <path d="M125 320 L122 365" stroke="#000" stroke-width="0.8" opacity="0.35"/>
  <path d="M150 320 L150 365" stroke="#000" stroke-width="0.8" opacity="0.35"/>
  <path d="M175 320 L178 365" stroke="#000" stroke-width="0.8" opacity="0.35"/>
  <!-- декольте -->
  <path d="M135 205 Q150 240 165 205" fill="url(#skinF)" stroke="#0a0604" stroke-width="0.6"/>
  <!-- кайма -->
  <path d="M100 225 Q125 205 150 205 Q175 205 200 225" fill="none" stroke="${c.trim}" stroke-width="2"/>
  <path d="M135 205 Q150 240 165 205" fill="none" stroke="${c.trim}" stroke-width="1.5"/>

  <!-- руки -->
  <path d="M100 230 L82 322 L96 332 L114 240 Z" fill="url(#clothF)" stroke="#0a0604" stroke-width="0.7"/>
  <path d="M200 230 L218 322 L204 332 L186 240 Z" fill="url(#clothF)" stroke="#0a0604" stroke-width="0.7"/>
  <ellipse cx="87" cy="337" rx="10" ry="13" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.6"/>
  <ellipse cx="213" cy="337" rx="10" ry="13" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.6"/>

  <!-- наплечники если железо -->
  ${_hasArmor(equipped, 'ironGuard') ? `
    <path d="M90 220 Q80 248 96 252 L122 238 L118 215 Q103 210 90 220 Z" fill="#8a929c" stroke="#1a1e24" stroke-width="0.8"/>
    <path d="M210 220 Q220 248 204 252 L178 238 L182 215 Q197 210 210 220 Z" fill="#8a929c" stroke="#1a1e24" stroke-width="0.8"/>
    <path d="M90 220 Q80 248 96 252" fill="none" stroke="#dadfe6" stroke-width="1.2" opacity="0.6"/>
    <path d="M210 220 Q220 248 204 252" fill="none" stroke="#dadfe6" stroke-width="1.2" opacity="0.6"/>
  ` : ''}

  <!-- шея (тоньше) -->
  <path d="M140 180 L140 212 L160 212 L160 180 Z" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.6"/>
  <ellipse cx="150" cy="210" rx="12" ry="3" fill="#000" opacity="0.2"/>

  <!-- голова (более овальная, узкая) -->
  <ellipse cx="150" cy="140" rx="38" ry="48" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.7"/>
  <!-- скулы -->
  <path d="M115 148 Q122 178 144 184" fill="none" stroke="#8a5238" stroke-width="1.8" opacity="0.3"/>
  <path d="M185 148 Q178 178 156 184" fill="none" stroke="#8a5238" stroke-width="1.8" opacity="0.3"/>
  <ellipse cx="124" cy="160" rx="8" ry="7" fill="url(#cheekF)"/>
  <ellipse cx="176" cy="160" rx="8" ry="7" fill="url(#cheekF)"/>

  <!-- волосы — чёлка и верх -->
  <path d="M114 110 Q100 75 140 70 Q160 60 185 72 Q210 78 198 130
           Q205 145 198 165 L186 155
           Q190 130 175 118 Q160 108 145 118 Q120 122 116 145
           L108 165 Q102 140 114 110 Z" fill="url(#hairF)" stroke="#0a0604" stroke-width="0.8"/>
  <!-- блик -->
  <path d="M130 90 Q145 80 165 82" fill="none" stroke="#a04020" stroke-width="2.5" opacity="0.55"/>
  <!-- передние пряди -->
  <path d="M118 130 Q108 175 102 220" fill="none" stroke="#3a0e08" stroke-width="6" opacity="0.85"/>
  <path d="M182 130 Q192 175 198 220" fill="none" stroke="#3a0e08" stroke-width="6" opacity="0.85"/>

  <!-- брови (тонкие) -->
  <path d="M126 130 Q133 126 144 130" fill="none" stroke="#3a0e08" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M156 130 Q167 126 174 130" fill="none" stroke="#3a0e08" stroke-width="1.8" stroke-linecap="round"/>

  <!-- глаза (большие, изумрудные) -->
  <ellipse cx="134" cy="142" rx="6.5" ry="4" fill="#fff" stroke="#3a2418" stroke-width="0.6"/>
  <ellipse cx="166" cy="142" rx="6.5" ry="4" fill="#fff" stroke="#3a2418" stroke-width="0.6"/>
  <circle cx="134" cy="143" r="2.8" fill="#3a8a5a"/>
  <circle cx="166" cy="143" r="2.8" fill="#3a8a5a"/>
  <circle cx="135" cy="142" r="1" fill="#fff"/>
  <circle cx="167" cy="142" r="1" fill="#fff"/>
  <!-- ресницы -->
  <path d="M128 139 L126 137 M132 138 L131 135 M136 138 L136 135 M140 139 L142 137" stroke="#1a0604" stroke-width="0.8" stroke-linecap="round"/>
  <path d="M160 139 L158 137 M164 138 L165 135 M168 138 L168 135 M172 139 L174 137" stroke="#1a0604" stroke-width="0.8" stroke-linecap="round"/>

  <!-- нос (миниатюрный) -->
  <path d="M150 150 Q146 165 144 172 Q150 174 156 172 Q154 165 150 150"
        fill="none" stroke="#a06848" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>

  <!-- губы -->
  <path d="M138 180 Q144 184 150 182 Q156 184 162 180
           Q158 188 150 188 Q142 188 138 180 Z" fill="url(#lipF)"/>
  <path d="M138 180 Q144 178 150 180 Q156 178 162 180" fill="none" stroke="#6a1a10" stroke-width="0.8"/>

  <!-- уши -->
  <ellipse cx="112" cy="143" rx="4" ry="8" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.5"/>
  <ellipse cx="188" cy="143" rx="4" ry="8" fill="url(#skinF)" stroke="#7a4830" stroke-width="0.5"/>
  <!-- серёжки -->
  <circle cx="112" cy="152" r="1.6" fill="${c.trim}"/>
  <circle cx="188" cy="152" r="1.6" fill="${c.trim}"/>

  <!-- меч -->
  ${_weaponSVG(equipped, 220, 360)}
</svg>`;
};

/* --- мини-аватар (круглый, для шапки) --- */
GameData.miniAvatar = function(gender) {
  if (gender === 'female') {
    return `
<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="mavF" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#f6dcc0"/>
      <stop offset="100%" stop-color="#8a5a3e"/>
    </radialGradient>
  </defs>
  <rect width="60" height="60" fill="#1a0e1e"/>
  <path d="M14 14 Q20 6 30 6 Q40 6 46 14 Q50 24 48 36 L42 32 Q44 22 38 18 Q30 14 22 18 Q16 22 18 32 L12 36 Q10 24 14 14 Z" fill="#3a0e08"/>
  <circle cx="30" cy="32" r="14" fill="url(#mavF)"/>
  <circle cx="25" cy="32" r="1.8" fill="#3a8a5a"/>
  <circle cx="35" cy="32" r="1.8" fill="#3a8a5a"/>
  <path d="M26 40 Q30 42 34 40" fill="none" stroke="#a8382a" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M14 50 Q30 42 46 50 L46 60 L14 60 Z" fill="#3d2a1f"/>
</svg>`;
  }
  return `
<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="mavM" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#e8c4a0"/>
      <stop offset="100%" stop-color="#7a5238"/>
    </radialGradient>
  </defs>
  <rect width="60" height="60" fill="#1a0e1e"/>
  <path d="M16 18 Q22 10 30 10 Q38 10 44 18 Q48 26 46 34 L42 28 Q40 22 30 22 Q20 22 18 28 L14 34 Q12 26 16 18 Z" fill="#1a0e08"/>
  <circle cx="30" cy="32" r="14" fill="url(#mavM)"/>
  <circle cx="25" cy="32" r="1.8" fill="#3a5a4a"/>
  <circle cx="35" cy="32" r="1.8" fill="#3a5a4a"/>
  <path d="M26 40 Q30 41 34 40" fill="none" stroke="#5a2818" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M22 42 Q30 47 38 42" fill="none" stroke="#1a0e08" stroke-width="2.5" opacity="0.6"/>
  <path d="M14 50 Q30 42 46 50 L46 60 L14 60 Z" fill="#3d2a1f"/>
</svg>`;
};

/* --- эмблемы предметов в магазине --- */
GameData.itemEmblem = function(emblem) {
  if (emblem === 'armor-iron') {
    return `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="armorG" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stop-color="#b8c0c8"/>
      <stop offset="100%" stop-color="#4a5258"/>
    </linearGradient>
  </defs>
  <path d="M30 22 L50 14 L70 22 L72 50 Q72 76 50 88 Q28 76 28 50 Z"
        fill="url(#armorG)" stroke="#1a1e24" stroke-width="2"/>
  <path d="M50 14 L50 88" stroke="#1a1e24" stroke-width="1.2" opacity="0.5"/>
  <circle cx="50" cy="42" r="8" fill="#c9ad6b" stroke="#5a4028" stroke-width="1.5"/>
  <path d="M46 42 L50 38 L54 42 L50 48 Z" fill="#5a4028"/>
  <path d="M34 30 Q38 50 38 70" fill="none" stroke="#1a1e24" stroke-width="1" opacity="0.4"/>
  <path d="M66 30 Q62 50 62 70" fill="none" stroke="#1a1e24" stroke-width="1" opacity="0.4"/>
</svg>`;
  }
  // weapon
  return `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bladeG" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stop-color="#8a8e94"/>
      <stop offset="50%" stop-color="#e8ecf2"/>
      <stop offset="100%" stop-color="#5a5e64"/>
    </linearGradient>
  </defs>
  <g transform="translate(50 50) rotate(-30)">
    <path d="M-4 -38 L4 -38 L4 18 L0 24 L-4 18 Z" fill="url(#bladeG)" stroke="#1a1e24" stroke-width="1.2"/>
    <rect x="-16" y="18" width="32" height="4" rx="1" fill="#5a4028" stroke="#1a1408" stroke-width="1"/>
    <rect x="-3" y="22" width="6" height="18" fill="#2a1810" stroke="#1a0e08" stroke-width="0.8"/>
    <circle cx="0" cy="44" r="5" fill="#c9ad6b" stroke="#5a4028" stroke-width="1.2"/>
  </g>
</svg>`;
};
