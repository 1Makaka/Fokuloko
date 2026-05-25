/* ================================================================
   Fokuloko — SVG art library
   Hand-drawn stylized fantasy portraits, bosses and menu icons.
   ================================================================ */
const SVG = (() => {
  const xmlns = 'http://www.w3.org/2000/svg';

  // Skin & hair tones (warm cinematic)
  const SKIN = '#d6a888';
  const SKIN_SH = '#a47659';
  const HAIR_M = '#3c2a1c';
  const HAIR_F = '#5a3a22';
  const LIP = '#a85949';
  const EYE = '#2b3a4a';

  /* Realistic-ish male warrior portrait + body */
  const heroMale = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280" preserveAspectRatio="xMidYMax meet">
  <defs>
    <linearGradient id="armorM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4a4e58"/>
      <stop offset="0.5" stop-color="#2c303a"/>
      <stop offset="1" stop-color="#1a1d24"/>
    </linearGradient>
    <linearGradient id="capeM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#7a1f1f"/>
      <stop offset="1" stop-color="#3a0e0e"/>
    </linearGradient>
    <radialGradient id="faceM" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="${SKIN}"/>
      <stop offset="1" stop-color="${SKIN_SH}"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d889"/>
      <stop offset="1" stop-color="#7a5a23"/>
    </linearGradient>
  </defs>
  <!-- Cape -->
  <path d="M50 110 Q30 200 50 270 L150 270 Q170 200 150 110 Z" fill="url(#capeM)" opacity="0.95"/>
  <path d="M50 110 Q30 200 50 270" stroke="#2a0808" stroke-width="2" fill="none"/>
  <path d="M150 110 Q170 200 150 270" stroke="#2a0808" stroke-width="2" fill="none"/>
  <!-- Shoulders & chest plate -->
  <path d="M40 140 Q60 110 100 110 Q140 110 160 140 L160 230 Q140 250 100 250 Q60 250 40 230 Z" fill="url(#armorM)"/>
  <path d="M55 145 Q100 130 145 145" stroke="url(#gold)" stroke-width="2" fill="none"/>
  <ellipse cx="100" cy="180" rx="22" ry="30" fill="#1a1d24"/>
  <path d="M100 155 L100 210 M85 175 L115 175" stroke="url(#gold)" stroke-width="1.5" fill="none"/>
  <!-- Pauldrons -->
  <ellipse cx="46" cy="135" rx="22" ry="16" fill="url(#armorM)"/>
  <ellipse cx="154" cy="135" rx="22" ry="16" fill="url(#armorM)"/>
  <path d="M30 132 Q46 120 62 132" stroke="url(#gold)" stroke-width="1.5" fill="none"/>
  <path d="M138 132 Q154 120 170 132" stroke="url(#gold)" stroke-width="1.5" fill="none"/>
  <!-- Neck -->
  <rect x="88" y="98" width="24" height="20" fill="${SKIN_SH}"/>
  <path d="M88 105 Q100 110 112 105" stroke="#7a4a32" stroke-width="1" fill="none"/>
  <!-- Head shape -->
  <path d="M68 60 Q66 40 80 28 Q100 18 120 28 Q134 40 132 60 Q134 80 130 90 Q120 108 100 110 Q80 108 70 90 Q66 80 68 60 Z" fill="url(#faceM)"/>
  <!-- Hair -->
  <path d="M66 60 Q60 30 80 22 Q102 14 122 24 Q138 34 134 64 Q130 50 120 46 Q110 56 96 50 Q82 56 76 50 Q70 56 66 60 Z" fill="${HAIR_M}"/>
  <!-- Brow & shadow under hair -->
  <path d="M74 56 Q100 50 126 56" stroke="#1a0e08" stroke-width="2" fill="none" opacity="0.6"/>
  <!-- Eyebrows -->
  <path d="M78 62 Q86 58 92 62" stroke="#2a1808" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M108 62 Q114 58 122 62" stroke="#2a1808" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <!-- Eyes -->
  <ellipse cx="85" cy="70" rx="4.2" ry="2.4" fill="#fff"/>
  <ellipse cx="115" cy="70" rx="4.2" ry="2.4" fill="#fff"/>
  <circle cx="86" cy="70" r="2" fill="${EYE}"/>
  <circle cx="116" cy="70" r="2" fill="${EYE}"/>
  <circle cx="86" cy="69.5" r="0.6" fill="#fff"/>
  <circle cx="116" cy="69.5" r="0.6" fill="#fff"/>
  <!-- Nose -->
  <path d="M100 72 Q97 82 99 88 Q102 90 105 88 Q103 82 100 72 Z" fill="${SKIN_SH}" opacity="0.7"/>
  <!-- Mouth & beard -->
  <path d="M92 94 Q100 96 108 94" stroke="${LIP}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M82 92 Q100 108 118 92 Q116 102 100 106 Q84 102 82 92 Z" fill="${HAIR_M}" opacity="0.85"/>
  <!-- Cheek shading -->
  <path d="M76 80 Q72 88 78 96" stroke="#7a4a32" stroke-width="1" fill="none" opacity="0.5"/>
  <path d="M124 80 Q128 88 122 96" stroke="#7a4a32" stroke-width="1" fill="none" opacity="0.5"/>
  <!-- Scar -->
  <path d="M118 64 L122 78" stroke="#7a3030" stroke-width="1.4" fill="none" opacity="0.7"/>
</svg>`;

  const heroFemale = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280" preserveAspectRatio="xMidYMax meet">
  <defs>
    <linearGradient id="armorF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#5a4a6a"/>
      <stop offset="0.5" stop-color="#3a2e48"/>
      <stop offset="1" stop-color="#221830"/>
    </linearGradient>
    <linearGradient id="capeF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4a2466"/>
      <stop offset="1" stop-color="#1d0d30"/>
    </linearGradient>
    <radialGradient id="faceF" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#e8c2a4"/>
      <stop offset="1" stop-color="#b48a6c"/>
    </radialGradient>
    <linearGradient id="goldF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d889"/>
      <stop offset="1" stop-color="#7a5a23"/>
    </linearGradient>
  </defs>
  <!-- Cape -->
  <path d="M48 110 Q26 200 48 270 L152 270 Q174 200 152 110 Z" fill="url(#capeF)" opacity="0.95"/>
  <!-- Long hair behind -->
  <path d="M58 80 Q42 160 64 240 L80 250 Q70 170 76 70 Z" fill="${HAIR_F}"/>
  <path d="M142 80 Q158 160 136 240 L120 250 Q130 170 124 70 Z" fill="${HAIR_F}"/>
  <!-- Body / armor -->
  <path d="M44 142 Q66 112 100 112 Q134 112 156 142 L154 230 Q132 250 100 250 Q68 250 46 230 Z" fill="url(#armorF)"/>
  <!-- Chest plate accent (heart shape) -->
  <path d="M80 160 Q100 145 120 160 Q124 178 100 200 Q76 178 80 160 Z" fill="#1a1024"/>
  <path d="M80 160 Q100 145 120 160" stroke="url(#goldF)" stroke-width="1.6" fill="none"/>
  <!-- Pauldrons -->
  <path d="M30 138 Q44 120 64 130 Q56 146 42 150 Z" fill="url(#armorF)"/>
  <path d="M170 138 Q156 120 136 130 Q144 146 158 150 Z" fill="url(#armorF)"/>
  <!-- Neck -->
  <rect x="90" y="100" width="20" height="18" fill="#b48a6c"/>
  <!-- Head -->
  <path d="M70 60 Q70 36 86 28 Q100 22 114 28 Q130 36 130 60 Q132 82 124 94 Q114 106 100 108 Q86 106 76 94 Q68 82 70 60 Z" fill="url(#faceF)"/>
  <!-- Front hair / bangs -->
  <path d="M70 56 Q66 28 90 22 Q102 16 118 24 Q138 32 132 60 Q126 48 116 50 Q108 60 94 56 Q82 60 74 56 Q72 60 70 56 Z" fill="${HAIR_F}"/>
  <path d="M82 58 Q90 64 100 60 Q110 64 120 58" stroke="#3a2418" stroke-width="0.8" fill="none" opacity="0.6"/>
  <!-- Eyebrows -->
  <path d="M80 64 Q88 60 94 64" stroke="#3a1f12" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M106 64 Q112 60 120 64" stroke="#3a1f12" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- Eyes (larger, gentler) -->
  <ellipse cx="86" cy="72" rx="4.4" ry="2.8" fill="#fff"/>
  <ellipse cx="114" cy="72" rx="4.4" ry="2.8" fill="#fff"/>
  <circle cx="87" cy="72" r="2.2" fill="#3d6b4f"/>
  <circle cx="115" cy="72" r="2.2" fill="#3d6b4f"/>
  <circle cx="87" cy="71" r="0.7" fill="#fff"/>
  <circle cx="115" cy="71" r="0.7" fill="#fff"/>
  <!-- Lashes -->
  <path d="M82 70 L80 68 M90 70 L92 68 M110 70 L108 68 M118 70 L120 68" stroke="#2a1408" stroke-width="0.9"/>
  <!-- Nose -->
  <path d="M100 76 Q98 84 100 90 Q102 88 100 76 Z" fill="${SKIN_SH}" opacity="0.55"/>
  <!-- Lips -->
  <path d="M92 96 Q100 93 108 96 Q100 102 92 96 Z" fill="${LIP}"/>
  <path d="M92 96 Q100 99 108 96" stroke="#7a3525" stroke-width="0.8" fill="none"/>
  <!-- Cheeks blush -->
  <ellipse cx="80" cy="86" rx="5" ry="3" fill="#c46868" opacity="0.25"/>
  <ellipse cx="120" cy="86" rx="5" ry="3" fill="#c46868" opacity="0.25"/>
  <!-- Circlet -->
  <path d="M74 44 Q100 36 126 44 L124 50 Q100 42 76 50 Z" fill="url(#goldF)"/>
  <circle cx="100" cy="44" r="3" fill="#8b6cc4"/>
</svg>`;

  /* Compact portrait (used as 48px avatar) — re-uses head detail */
  const portrait = (gender) => gender === 'female'
    ? `<svg xmlns="${xmlns}" viewBox="60 20 80 100">${heroFemale()}</svg>`
    : `<svg xmlns="${xmlns}" viewBox="60 20 80 100">${heroMale()}</svg>`;

  /* Boss SVGs */
  const bossSkeleton = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280">
  <defs>
    <radialGradient id="bone" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#e8e0c8"/>
      <stop offset="1" stop-color="#7a705a"/>
    </radialGradient>
  </defs>
  <!-- Tattered cape -->
  <path d="M50 110 Q30 200 60 270 L140 270 Q170 200 150 110 Z" fill="#1a1a24" opacity="0.9"/>
  <path d="M60 250 L70 270 L80 250 M90 255 L100 275 L110 255 M120 250 L130 270 L140 250" fill="#0a0a14"/>
  <!-- Ribcage -->
  <path d="M65 130 Q70 200 80 240 L120 240 Q130 200 135 130 Z" fill="url(#bone)" opacity="0.95"/>
  <path d="M70 145 Q100 158 130 145 M68 160 Q100 175 132 160 M68 180 Q100 195 132 180 M70 200 Q100 215 130 200" stroke="#2a2418" stroke-width="2" fill="none"/>
  <line x1="100" y1="130" x2="100" y2="235" stroke="#2a2418" stroke-width="3"/>
  <!-- Pauldrons (rusty) -->
  <path d="M30 140 Q50 118 70 138 Q60 158 40 155 Z" fill="#3a2a18"/>
  <path d="M170 140 Q150 118 130 138 Q140 158 160 155 Z" fill="#3a2a18"/>
  <!-- Skull -->
  <path d="M68 70 Q66 40 100 32 Q134 40 132 70 Q134 90 124 100 Q120 108 110 110 L90 110 Q80 108 76 100 Q66 90 68 70 Z" fill="url(#bone)"/>
  <!-- Eye sockets -->
  <ellipse cx="82" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <ellipse cx="118" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <circle cx="82" cy="72" r="3" fill="#b03a3a"/>
  <circle cx="118" cy="72" r="3" fill="#b03a3a"/>
  <circle cx="82" cy="72" r="6" fill="#b03a3a" opacity="0.4"/>
  <circle cx="118" cy="72" r="6" fill="#b03a3a" opacity="0.4"/>
  <!-- Nose hole -->
  <path d="M100 84 L96 96 L104 96 Z" fill="#0a0a0a"/>
  <!-- Teeth -->
  <rect x="84" y="98" width="32" height="10" fill="#0a0a0a"/>
  <path d="M86 98 L86 108 M92 98 L92 108 M98 98 L98 108 M104 98 L104 108 M110 98 L110 108" stroke="url(#bone)" stroke-width="1.6"/>
  <!-- Crown -->
  <path d="M70 40 L74 28 L82 38 L90 22 L100 36 L110 22 L118 38 L126 28 L130 40 Z" fill="#3a2a18"/>
  <circle cx="100" cy="32" r="2.4" fill="#b03a3a"/>
  <!-- Sword -->
  <path d="M30 130 L20 70 L26 130 Z" fill="#4a4e58"/>
  <rect x="20" y="128" width="14" height="6" fill="#3a2a18"/>
</svg>`;

  const bossWyrm = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280">
  <defs>
    <linearGradient id="scale" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d5a3d"/>
      <stop offset="1" stop-color="#0e1d1a"/>
    </linearGradient>
    <radialGradient id="fire" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd266"/>
      <stop offset="1" stop-color="#a02020"/>
    </radialGradient>
  </defs>
  <!-- Wings -->
  <path d="M40 100 Q10 140 30 200 Q50 170 70 160 Z" fill="#1a2418" stroke="#0a0e08" stroke-width="2"/>
  <path d="M160 100 Q190 140 170 200 Q150 170 130 160 Z" fill="#1a2418" stroke="#0a0e08" stroke-width="2"/>
  <path d="M30 130 L50 155 M40 170 L60 168" stroke="#0a0e08" stroke-width="1.4" fill="none"/>
  <path d="M170 130 L150 155 M160 170 L140 168" stroke="#0a0e08" stroke-width="1.4" fill="none"/>
  <!-- Body coils -->
  <path d="M60 170 Q100 130 140 170 Q160 220 100 260 Q40 220 60 170 Z" fill="url(#scale)"/>
  <!-- Scales pattern -->
  <g fill="#5a7a4a" opacity="0.5">
    <circle cx="80" cy="190" r="3"/><circle cx="100" cy="200" r="3"/><circle cx="120" cy="190" r="3"/>
    <circle cx="90" cy="215" r="3"/><circle cx="110" cy="215" r="3"/>
    <circle cx="100" cy="235" r="3"/>
  </g>
  <!-- Head (snout) -->
  <path d="M70 110 Q100 70 130 110 Q135 145 100 150 Q65 145 70 110 Z" fill="url(#scale)"/>
  <!-- Horns -->
  <path d="M76 90 L70 50 L86 80 Z" fill="#5a4a32"/>
  <path d="M124 90 L130 50 L114 80 Z" fill="#5a4a32"/>
  <!-- Eyes glowing -->
  <ellipse cx="86" cy="110" rx="5" ry="6" fill="#ffd266"/>
  <ellipse cx="114" cy="110" rx="5" ry="6" fill="#ffd266"/>
  <ellipse cx="86" cy="110" rx="1.2" ry="5" fill="#0a0a0a"/>
  <ellipse cx="114" cy="110" rx="1.2" ry="5" fill="#0a0a0a"/>
  <!-- Nostrils -->
  <circle cx="92" cy="138" r="2" fill="#0a0a0a"/>
  <circle cx="108" cy="138" r="2" fill="#0a0a0a"/>
  <!-- Teeth -->
  <path d="M82 144 L86 152 L90 144 M94 146 L98 154 L102 146 M106 144 L110 152 L114 144" fill="#e8e0c8"/>
  <!-- Fire breath -->
  <path d="M82 150 Q60 165 50 180 Q70 170 90 158 Z" fill="url(#fire)" opacity="0.85"/>
  <circle cx="55" cy="175" r="6" fill="url(#fire)" opacity="0.6"/>
</svg>`;

  const bossWitch = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280">
  <defs>
    <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a1f5a"/>
      <stop offset="1" stop-color="#120824"/>
    </linearGradient>
    <radialGradient id="orb" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#bce8ff"/>
      <stop offset="0.5" stop-color="#3a78c8"/>
      <stop offset="1" stop-color="#0a1430"/>
    </radialGradient>
  </defs>
  <!-- Robe -->
  <path d="M50 130 L30 270 L170 270 L150 130 Q100 110 50 130 Z" fill="url(#robe)"/>
  <path d="M50 130 Q100 110 150 130" stroke="#5a3a8a" stroke-width="2" fill="none"/>
  <!-- Hair (long, wild) -->
  <path d="M58 80 Q40 180 60 260 Q70 200 76 80 Z" fill="#1a0a24"/>
  <path d="M142 80 Q160 180 140 260 Q130 200 124 80 Z" fill="#1a0a24"/>
  <!-- Face (pale) -->
  <path d="M72 60 Q72 30 100 22 Q128 30 128 60 Q130 86 122 96 Q110 110 100 110 Q90 110 78 96 Q70 86 72 60 Z" fill="#dcd0e0"/>
  <!-- Eye shadow -->
  <ellipse cx="86" cy="74" rx="9" ry="5" fill="#3a1f5a" opacity="0.6"/>
  <ellipse cx="114" cy="74" rx="9" ry="5" fill="#3a1f5a" opacity="0.6"/>
  <!-- Eyes glowing -->
  <circle cx="86" cy="74" r="3" fill="#8b6cc4"/>
  <circle cx="114" cy="74" r="3" fill="#8b6cc4"/>
  <circle cx="86" cy="74" r="1" fill="#fff"/>
  <circle cx="114" cy="74" r="1" fill="#fff"/>
  <!-- Nose -->
  <path d="M100 82 Q97 92 100 96 Q103 92 100 82 Z" fill="#a8a0b0"/>
  <!-- Lips dark -->
  <path d="M92 100 Q100 96 108 100 Q100 106 92 100 Z" fill="#5a1f3a"/>
  <!-- Hood -->
  <path d="M60 60 Q60 20 100 12 Q140 20 140 60 Q140 50 100 44 Q60 50 60 60 Z" fill="#1a0824"/>
  <!-- Staff & orb -->
  <line x1="160" y1="60" x2="170" y2="270" stroke="#3a2418" stroke-width="4"/>
  <circle cx="158" cy="56" r="14" fill="url(#orb)"/>
  <circle cx="158" cy="56" r="14" fill="none" stroke="#8b6cc4" stroke-width="1.5" opacity="0.7"/>
  <circle cx="153" cy="51" r="3" fill="#fff" opacity="0.6"/>
</svg>`;

  const bossLich = () => `
<svg xmlns="${xmlns}" viewBox="0 0 200 280">
  <defs>
    <linearGradient id="lichRobe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a3a3a"/>
      <stop offset="1" stop-color="#040e14"/>
    </linearGradient>
  </defs>
  <path d="M40 130 L20 270 L180 270 L160 130 Q100 100 40 130 Z" fill="url(#lichRobe)"/>
  <path d="M40 130 Q100 100 160 130" stroke="#3a8a8a" stroke-width="2" fill="none"/>
  <!-- Spine glow -->
  <path d="M100 110 L100 260" stroke="#4ad4d4" stroke-width="1" opacity="0.6"/>
  <!-- Skull head -->
  <path d="M72 68 Q70 36 100 28 Q130 36 128 68 Q130 90 120 100 L80 100 Q70 90 72 68 Z" fill="#d0d4c8"/>
  <ellipse cx="84" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <ellipse cx="116" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <circle cx="84" cy="74" r="2.4" fill="#4ad4d4"/>
  <circle cx="116" cy="74" r="2.4" fill="#4ad4d4"/>
  <circle cx="84" cy="74" r="5" fill="#4ad4d4" opacity="0.45"/>
  <circle cx="116" cy="74" r="5" fill="#4ad4d4" opacity="0.45"/>
  <path d="M100 84 L96 96 L104 96 Z" fill="#0a0a0a"/>
  <rect x="84" y="100" width="32" height="6" fill="#0a0a0a"/>
  <path d="M86 100 L86 106 M92 100 L92 106 M98 100 L98 106 M104 100 L104 106 M110 100 L110 106" stroke="#d0d4c8" stroke-width="1.4"/>
  <!-- Crown / horns -->
  <path d="M70 50 L60 30 L78 42 L100 28 L122 42 L140 30 L130 50" fill="none" stroke="#3a8a8a" stroke-width="3"/>
  <circle cx="100" cy="30" r="3" fill="#4ad4d4"/>
</svg>`;

  /* Menu card icons */
  const iconBossesCard = () => `
<svg xmlns="${xmlns}" viewBox="0 0 140 140">
  <defs>
    <radialGradient id="cgls" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#b03a3a" stop-opacity="0.3"/><stop offset="1" stop-color="transparent"/></radialGradient>
  </defs>
  <circle cx="70" cy="70" r="60" fill="url(#cgls)"/>
  <!-- Crossed swords + skull -->
  <g stroke="#d9b367" stroke-width="3" fill="#3a2a18">
    <path d="M30 30 L70 70 L100 100 L110 110 L100 110 L100 100 L70 70 Z"/>
    <path d="M110 30 L70 70 L40 100 L30 110 L40 110 L40 100 L70 70 Z"/>
  </g>
  <g>
    <ellipse cx="70" cy="62" rx="22" ry="24" fill="#e8e0c8"/>
    <ellipse cx="60" cy="60" rx="5" ry="6" fill="#0a0a0a"/>
    <ellipse cx="80" cy="60" rx="5" ry="6" fill="#0a0a0a"/>
    <circle cx="60" cy="60" r="2" fill="#b03a3a"/>
    <circle cx="80" cy="60" r="2" fill="#b03a3a"/>
    <path d="M70 72 L66 80 L74 80 Z" fill="#0a0a0a"/>
    <rect x="58" y="82" width="24" height="4" fill="#0a0a0a"/>
  </g>
</svg>`;

  const iconCharacterCard = () => `
<svg xmlns="${xmlns}" viewBox="0 0 140 140">
  <defs>
    <radialGradient id="charGlow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#d9b367" stop-opacity="0.3"/><stop offset="1" stop-color="transparent"/></radialGradient>
  </defs>
  <circle cx="70" cy="70" r="60" fill="url(#charGlow)"/>
  <!-- Shield -->
  <path d="M70 22 L106 36 L106 78 Q106 110 70 122 Q34 110 34 78 L34 36 Z" fill="#2a2032" stroke="#d9b367" stroke-width="2.5"/>
  <path d="M70 40 L94 50 L94 78 Q94 100 70 110 Q46 100 46 78 L46 50 Z" fill="#1a1224"/>
  <!-- Heroic crest -->
  <path d="M70 56 L82 76 L78 84 L70 80 L62 84 L58 76 Z" fill="#d9b367"/>
  <circle cx="70" cy="68" r="4" fill="#b03a3a"/>
</svg>`;

  const iconShopCard = () => `
<svg xmlns="${xmlns}" viewBox="0 0 140 140">
  <defs>
    <radialGradient id="shopGlow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#d9b367" stop-opacity="0.3"/><stop offset="1" stop-color="transparent"/></radialGradient>
  </defs>
  <circle cx="70" cy="70" r="60" fill="url(#shopGlow)"/>
  <!-- Awning -->
  <path d="M22 50 L118 50 L108 70 L32 70 Z" fill="#7a1f1f"/>
  <path d="M32 70 L40 50 L48 70 L56 50 L64 70 L72 50 L80 70 L88 50 L96 70 L104 50 L112 70" stroke="#3a0e0e" stroke-width="1.5" fill="none"/>
  <!-- Stand body -->
  <rect x="30" y="70" width="80" height="48" fill="#3a2a18"/>
  <rect x="30" y="70" width="80" height="4" fill="#d9b367"/>
  <!-- Items on counter -->
  <circle cx="50" cy="86" r="6" fill="#f6d889"/>
  <circle cx="50" cy="86" r="6" fill="none" stroke="#7a5a23" stroke-width="1.5"/>
  <rect x="64" y="80" width="14" height="12" fill="#4a4e58" stroke="#1a1d24" stroke-width="1"/>
  <path d="M90 78 L100 88 L96 92 L86 82 Z" fill="#c4cdd9"/>
  <!-- Hanging sign -->
  <rect x="58" y="32" width="24" height="14" fill="#3a2a18" stroke="#d9b367" stroke-width="1.5"/>
  <text x="70" y="42" font-family="Cinzel, serif" font-size="9" fill="#d9b367" text-anchor="middle" font-weight="700">SHOP</text>
</svg>`;

  /* Public API: injects given SVG into element by selector or element */
  function inject(target, svgString) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) el.innerHTML = svgString;
  }
  function injectAll(selector, svgString) {
    document.querySelectorAll(selector).forEach(el => el.innerHTML = svgString);
  }

  return {
    heroMale, heroFemale, portrait,
    bossSkeleton, bossWyrm, bossWitch, bossLich,
    iconBossesCard, iconCharacterCard, iconShopCard,
    inject, injectAll,
  };
})();
