/* ================================================================
   Fokuloko — SVG art library
   Hand-drawn stylized fantasy art. Every call returns a *fresh*
   SVG string with rewritten gradient IDs so multiple instances on
   the same page never share <defs> (which previously caused
   invisible / mis-painted characters in fight + character tabs).
   ================================================================ */
const SVG = (() => {
  const xmlns = 'http://www.w3.org/2000/svg';

  // Shared palette
  const SKIN = '#d6a888';
  const SKIN_SH = '#a47659';
  const HAIR_M = '#3c2a1c';
  const HAIR_F = '#5a3a22';
  const LIP = '#a85949';
  const EYE = '#2b3a4a';

  /* ----- unique id rewriter ----- */
  let _uid = 0;
  function uniq(svg) {
    const map = new Map();
    const stamp = (++_uid).toString(36);
    return svg
      .replace(/id="([^"]+)"/g, (_, id) => {
        const nid = id + '_' + stamp;
        map.set(id, nid);
        return `id="${nid}"`;
      })
      .replace(/url\(#([^)]+)\)/g, (m, id) => (map.has(id) ? `url(#${map.get(id)})` : m))
      .replace(/href="#([^"]+)"/g, (m, id) => (map.has(id) ? `href="#${map.get(id)}"` : m));
  }
  const make = (s) => uniq(s.trim());

  /* =========================== HEROES =========================== */
  const heroMale = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="armorM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4a4e58"/><stop offset="0.5" stop-color="#2c303a"/><stop offset="1" stop-color="#1a1d24"/>
    </linearGradient>
    <linearGradient id="capeM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#7a1f1f"/><stop offset="1" stop-color="#3a0e0e"/>
    </linearGradient>
    <radialGradient id="faceM" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SH}"/>
    </radialGradient>
    <linearGradient id="goldM" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d889"/><stop offset="1" stop-color="#7a5a23"/>
    </linearGradient>
  </defs>
  <path d="M50 110 Q30 200 50 270 L150 270 Q170 200 150 110 Z" fill="url(#capeM)" opacity="0.95"/>
  <path d="M40 140 Q60 110 100 110 Q140 110 160 140 L160 230 Q140 250 100 250 Q60 250 40 230 Z" fill="url(#armorM)"/>
  <path d="M55 145 Q100 130 145 145" stroke="url(#goldM)" stroke-width="2" fill="none"/>
  <ellipse cx="100" cy="180" rx="22" ry="30" fill="#1a1d24"/>
  <path d="M100 155 L100 210 M85 175 L115 175" stroke="url(#goldM)" stroke-width="1.5" fill="none"/>
  <ellipse cx="46" cy="135" rx="22" ry="16" fill="url(#armorM)"/>
  <ellipse cx="154" cy="135" rx="22" ry="16" fill="url(#armorM)"/>
  <path d="M30 132 Q46 120 62 132" stroke="url(#goldM)" stroke-width="1.5" fill="none"/>
  <path d="M138 132 Q154 120 170 132" stroke="url(#goldM)" stroke-width="1.5" fill="none"/>
  <rect x="88" y="98" width="24" height="20" fill="${SKIN_SH}"/>
  <path d="M68 60 Q66 40 80 28 Q100 18 120 28 Q134 40 132 60 Q134 80 130 90 Q120 108 100 110 Q80 108 70 90 Q66 80 68 60 Z" fill="url(#faceM)"/>
  <path d="M66 60 Q60 30 80 22 Q102 14 122 24 Q138 34 134 64 Q130 50 120 46 Q110 56 96 50 Q82 56 76 50 Q70 56 66 60 Z" fill="${HAIR_M}"/>
  <path d="M78 62 Q86 58 92 62" stroke="#2a1808" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M108 62 Q114 58 122 62" stroke="#2a1808" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="85" cy="70" rx="4.2" ry="2.4" fill="#fff"/>
  <ellipse cx="115" cy="70" rx="4.2" ry="2.4" fill="#fff"/>
  <circle cx="86" cy="70" r="2" fill="${EYE}"/><circle cx="116" cy="70" r="2" fill="${EYE}"/>
  <circle cx="86" cy="69.5" r="0.6" fill="#fff"/><circle cx="116" cy="69.5" r="0.6" fill="#fff"/>
  <path d="M100 72 Q97 82 99 88 Q102 90 105 88 Q103 82 100 72 Z" fill="${SKIN_SH}" opacity="0.7"/>
  <path d="M92 94 Q100 96 108 94" stroke="${LIP}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M82 92 Q100 108 118 92 Q116 102 100 106 Q84 102 82 92 Z" fill="${HAIR_M}" opacity="0.85"/>
  <path d="M118 64 L122 78" stroke="#7a3030" stroke-width="1.4" fill="none" opacity="0.7"/>
</svg>`);

  const heroFemale = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="armorF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#5a4a6a"/><stop offset="0.5" stop-color="#3a2e48"/><stop offset="1" stop-color="#221830"/>
    </linearGradient>
    <linearGradient id="capeF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4a2466"/><stop offset="1" stop-color="#1d0d30"/>
    </linearGradient>
    <radialGradient id="faceF" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#e8c2a4"/><stop offset="1" stop-color="#b48a6c"/>
    </radialGradient>
    <linearGradient id="goldF" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d889"/><stop offset="1" stop-color="#7a5a23"/>
    </linearGradient>
  </defs>
  <path d="M48 110 Q26 200 48 270 L152 270 Q174 200 152 110 Z" fill="url(#capeF)" opacity="0.95"/>
  <path d="M58 80 Q42 160 64 240 L80 250 Q70 170 76 70 Z" fill="${HAIR_F}"/>
  <path d="M142 80 Q158 160 136 240 L120 250 Q130 170 124 70 Z" fill="${HAIR_F}"/>
  <path d="M44 142 Q66 112 100 112 Q134 112 156 142 L154 230 Q132 250 100 250 Q68 250 46 230 Z" fill="url(#armorF)"/>
  <path d="M80 160 Q100 145 120 160 Q124 178 100 200 Q76 178 80 160 Z" fill="#1a1024"/>
  <path d="M80 160 Q100 145 120 160" stroke="url(#goldF)" stroke-width="1.6" fill="none"/>
  <path d="M30 138 Q44 120 64 130 Q56 146 42 150 Z" fill="url(#armorF)"/>
  <path d="M170 138 Q156 120 136 130 Q144 146 158 150 Z" fill="url(#armorF)"/>
  <rect x="90" y="100" width="20" height="18" fill="#b48a6c"/>
  <path d="M70 60 Q70 36 86 28 Q100 22 114 28 Q130 36 130 60 Q132 82 124 94 Q114 106 100 108 Q86 106 76 94 Q68 82 70 60 Z" fill="url(#faceF)"/>
  <path d="M70 56 Q66 28 90 22 Q102 16 118 24 Q138 32 132 60 Q126 48 116 50 Q108 60 94 56 Q82 60 74 56 Q72 60 70 56 Z" fill="${HAIR_F}"/>
  <path d="M80 64 Q88 60 94 64" stroke="#3a1f12" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M106 64 Q112 60 120 64" stroke="#3a1f12" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="86" cy="72" rx="4.4" ry="2.8" fill="#fff"/>
  <ellipse cx="114" cy="72" rx="4.4" ry="2.8" fill="#fff"/>
  <circle cx="87" cy="72" r="2.2" fill="#3d6b4f"/><circle cx="115" cy="72" r="2.2" fill="#3d6b4f"/>
  <circle cx="87" cy="71" r="0.7" fill="#fff"/><circle cx="115" cy="71" r="0.7" fill="#fff"/>
  <path d="M82 70 L80 68 M90 70 L92 68 M110 70 L108 68 M118 70 L120 68" stroke="#2a1408" stroke-width="0.9"/>
  <path d="M100 76 Q98 84 100 90 Q102 88 100 76 Z" fill="${SKIN_SH}" opacity="0.55"/>
  <path d="M92 96 Q100 93 108 96 Q100 102 92 96 Z" fill="${LIP}"/>
  <path d="M92 96 Q100 99 108 96" stroke="#7a3525" stroke-width="0.8" fill="none"/>
  <ellipse cx="80" cy="86" rx="5" ry="3" fill="#c46868" opacity="0.25"/>
  <ellipse cx="120" cy="86" rx="5" ry="3" fill="#c46868" opacity="0.25"/>
  <path d="M74 44 Q100 36 126 44 L124 50 Q100 42 76 50 Z" fill="url(#goldF)"/>
  <circle cx="100" cy="44" r="3" fill="#8b6cc4"/>
</svg>`);

  /* Compact circular portrait for the top bar — its own SVG, NOT nested */
  const portrait = (gender) => {
    const isF = gender === 'female';
    return make(`
<svg xmlns="${xmlns}" viewBox="0 0 80 80" width="100%" height="100%">
  <defs>
    <radialGradient id="pFace" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="${isF ? '#e8c2a4' : SKIN}"/>
      <stop offset="1" stop-color="${isF ? '#b48a6c' : SKIN_SH}"/>
    </radialGradient>
  </defs>
  <circle cx="40" cy="40" r="40" fill="#1a1224"/>
  <!-- shoulders -->
  <path d="M10 80 Q10 56 40 50 Q70 56 70 80 Z" fill="${isF ? '#3a2e48' : '#2c303a'}"/>
  <!-- hair back -->
  ${isF ? `<path d="M18 50 Q14 80 26 80 Q22 60 26 36 Z" fill="${HAIR_F}"/>
           <path d="M62 50 Q66 80 54 80 Q58 60 54 36 Z" fill="${HAIR_F}"/>` : ''}
  <!-- head -->
  <path d="M22 32 Q22 14 40 10 Q58 14 58 32 Q58 46 50 52 L30 52 Q22 46 22 32 Z" fill="url(#pFace)"/>
  <!-- hair front -->
  ${isF
    ? `<path d="M22 30 Q20 10 40 6 Q60 10 58 32 Q54 22 46 22 Q40 28 32 22 Q26 22 22 30 Z" fill="${HAIR_F}"/>`
    : `<path d="M22 30 Q18 12 40 6 Q60 10 58 32 Q56 18 50 16 Q42 22 34 18 Q28 18 22 30 Z" fill="${HAIR_M}"/>`}
  <!-- eyes -->
  <ellipse cx="32" cy="34" rx="2.2" ry="1.5" fill="#fff"/>
  <ellipse cx="48" cy="34" rx="2.2" ry="1.5" fill="#fff"/>
  <circle cx="32" cy="34" r="1" fill="${isF ? '#3d6b4f' : EYE}"/>
  <circle cx="48" cy="34" r="1" fill="${isF ? '#3d6b4f' : EYE}"/>
  <!-- mouth -->
  ${isF ? `<path d="M36 44 Q40 42 44 44 Q40 47 36 44 Z" fill="${LIP}"/>`
        : `<path d="M36 44 Q40 45 44 44" stroke="${LIP}" stroke-width="1" fill="none"/>`}
</svg>`);
  };

  /* =========================== BOSSES =========================== */
  const bossSkeleton = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <radialGradient id="bone" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#e8e0c8"/><stop offset="1" stop-color="#7a705a"/>
    </radialGradient>
  </defs>
  <path d="M50 110 Q30 200 60 270 L140 270 Q170 200 150 110 Z" fill="#1a1a24" opacity="0.9"/>
  <path d="M60 250 L70 270 L80 250 M90 255 L100 275 L110 255 M120 250 L130 270 L140 250" fill="#0a0a14"/>
  <path d="M65 130 Q70 200 80 240 L120 240 Q130 200 135 130 Z" fill="url(#bone)" opacity="0.95"/>
  <path d="M70 145 Q100 158 130 145 M68 160 Q100 175 132 160 M68 180 Q100 195 132 180 M70 200 Q100 215 130 200" stroke="#2a2418" stroke-width="2" fill="none"/>
  <line x1="100" y1="130" x2="100" y2="235" stroke="#2a2418" stroke-width="3"/>
  <path d="M30 140 Q50 118 70 138 Q60 158 40 155 Z" fill="#3a2a18"/>
  <path d="M170 140 Q150 118 130 138 Q140 158 160 155 Z" fill="#3a2a18"/>
  <path d="M68 70 Q66 40 100 32 Q134 40 132 70 Q134 90 124 100 Q120 108 110 110 L90 110 Q80 108 76 100 Q66 90 68 70 Z" fill="url(#bone)"/>
  <ellipse cx="82" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <ellipse cx="118" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <circle cx="82" cy="72" r="3" fill="#b03a3a"/><circle cx="118" cy="72" r="3" fill="#b03a3a"/>
  <circle cx="82" cy="72" r="6" fill="#b03a3a" opacity="0.4"/><circle cx="118" cy="72" r="6" fill="#b03a3a" opacity="0.4"/>
  <path d="M100 84 L96 96 L104 96 Z" fill="#0a0a0a"/>
  <rect x="84" y="98" width="32" height="10" fill="#0a0a0a"/>
  <path d="M86 98 L86 108 M92 98 L92 108 M98 98 L98 108 M104 98 L104 108 M110 98 L110 108" stroke="url(#bone)" stroke-width="1.6"/>
  <path d="M70 40 L74 28 L82 38 L90 22 L100 36 L110 22 L118 38 L126 28 L130 40 Z" fill="#3a2a18"/>
  <circle cx="100" cy="32" r="2.4" fill="#b03a3a"/>
  <path d="M30 130 L20 70 L26 130 Z" fill="#4a4e58"/>
  <rect x="20" y="128" width="14" height="6" fill="#3a2a18"/>
</svg>`);

  const bossWyrm = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="scale" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d5a3d"/><stop offset="1" stop-color="#0e1d1a"/>
    </linearGradient>
    <radialGradient id="fire" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd266"/><stop offset="1" stop-color="#a02020"/>
    </radialGradient>
  </defs>
  <path d="M40 100 Q10 140 30 200 Q50 170 70 160 Z" fill="#1a2418" stroke="#0a0e08" stroke-width="2"/>
  <path d="M160 100 Q190 140 170 200 Q150 170 130 160 Z" fill="#1a2418" stroke="#0a0e08" stroke-width="2"/>
  <path d="M30 130 L50 155 M40 170 L60 168" stroke="#0a0e08" stroke-width="1.4" fill="none"/>
  <path d="M170 130 L150 155 M160 170 L140 168" stroke="#0a0e08" stroke-width="1.4" fill="none"/>
  <path d="M60 170 Q100 130 140 170 Q160 220 100 260 Q40 220 60 170 Z" fill="url(#scale)"/>
  <g fill="#5a7a4a" opacity="0.5">
    <circle cx="80" cy="190" r="3"/><circle cx="100" cy="200" r="3"/><circle cx="120" cy="190" r="3"/>
    <circle cx="90" cy="215" r="3"/><circle cx="110" cy="215" r="3"/>
    <circle cx="100" cy="235" r="3"/>
  </g>
  <path d="M70 110 Q100 70 130 110 Q135 145 100 150 Q65 145 70 110 Z" fill="url(#scale)"/>
  <path d="M76 90 L70 50 L86 80 Z" fill="#5a4a32"/>
  <path d="M124 90 L130 50 L114 80 Z" fill="#5a4a32"/>
  <ellipse cx="86" cy="110" rx="5" ry="6" fill="#ffd266"/>
  <ellipse cx="114" cy="110" rx="5" ry="6" fill="#ffd266"/>
  <ellipse cx="86" cy="110" rx="1.2" ry="5" fill="#0a0a0a"/>
  <ellipse cx="114" cy="110" rx="1.2" ry="5" fill="#0a0a0a"/>
  <circle cx="92" cy="138" r="2" fill="#0a0a0a"/><circle cx="108" cy="138" r="2" fill="#0a0a0a"/>
  <path d="M82 144 L86 152 L90 144 M94 146 L98 154 L102 146 M106 144 L110 152 L114 144" fill="#e8e0c8"/>
  <path d="M82 150 Q60 165 50 180 Q70 170 90 158 Z" fill="url(#fire)" opacity="0.85"/>
  <circle cx="55" cy="175" r="6" fill="url(#fire)" opacity="0.6"/>
</svg>`);

  const bossWitch = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a1f5a"/><stop offset="1" stop-color="#120824"/>
    </linearGradient>
    <radialGradient id="orb" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#bce8ff"/><stop offset="0.5" stop-color="#3a78c8"/><stop offset="1" stop-color="#0a1430"/>
    </radialGradient>
  </defs>
  <path d="M50 130 L30 270 L170 270 L150 130 Q100 110 50 130 Z" fill="url(#robe)"/>
  <path d="M50 130 Q100 110 150 130" stroke="#5a3a8a" stroke-width="2" fill="none"/>
  <path d="M58 80 Q40 180 60 260 Q70 200 76 80 Z" fill="#1a0a24"/>
  <path d="M142 80 Q160 180 140 260 Q130 200 124 80 Z" fill="#1a0a24"/>
  <path d="M72 60 Q72 30 100 22 Q128 30 128 60 Q130 86 122 96 Q110 110 100 110 Q90 110 78 96 Q70 86 72 60 Z" fill="#dcd0e0"/>
  <ellipse cx="86" cy="74" rx="9" ry="5" fill="#3a1f5a" opacity="0.6"/>
  <ellipse cx="114" cy="74" rx="9" ry="5" fill="#3a1f5a" opacity="0.6"/>
  <circle cx="86" cy="74" r="3" fill="#8b6cc4"/><circle cx="114" cy="74" r="3" fill="#8b6cc4"/>
  <circle cx="86" cy="74" r="1" fill="#fff"/><circle cx="114" cy="74" r="1" fill="#fff"/>
  <path d="M100 82 Q97 92 100 96 Q103 92 100 82 Z" fill="#a8a0b0"/>
  <path d="M92 100 Q100 96 108 100 Q100 106 92 100 Z" fill="#5a1f3a"/>
  <path d="M60 60 Q60 20 100 12 Q140 20 140 60 Q140 50 100 44 Q60 50 60 60 Z" fill="#1a0824"/>
  <line x1="160" y1="60" x2="170" y2="270" stroke="#3a2418" stroke-width="4"/>
  <circle cx="158" cy="56" r="14" fill="url(#orb)"/>
  <circle cx="158" cy="56" r="14" fill="none" stroke="#8b6cc4" stroke-width="1.5" opacity="0.7"/>
  <circle cx="153" cy="51" r="3" fill="#fff" opacity="0.6"/>
</svg>`);

  const bossLich = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="lichRobe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a3a3a"/><stop offset="1" stop-color="#040e14"/>
    </linearGradient>
  </defs>
  <path d="M40 130 L20 270 L180 270 L160 130 Q100 100 40 130 Z" fill="url(#lichRobe)"/>
  <path d="M40 130 Q100 100 160 130" stroke="#3a8a8a" stroke-width="2" fill="none"/>
  <path d="M100 110 L100 260" stroke="#4ad4d4" stroke-width="1" opacity="0.6"/>
  <path d="M72 68 Q70 36 100 28 Q130 36 128 68 Q130 90 120 100 L80 100 Q70 90 72 68 Z" fill="#d0d4c8"/>
  <ellipse cx="84" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <ellipse cx="116" cy="74" rx="8" ry="9" fill="#0a0a0a"/>
  <circle cx="84" cy="74" r="2.4" fill="#4ad4d4"/><circle cx="116" cy="74" r="2.4" fill="#4ad4d4"/>
  <circle cx="84" cy="74" r="5" fill="#4ad4d4" opacity="0.45"/><circle cx="116" cy="74" r="5" fill="#4ad4d4" opacity="0.45"/>
  <path d="M100 84 L96 96 L104 96 Z" fill="#0a0a0a"/>
  <rect x="84" y="100" width="32" height="6" fill="#0a0a0a"/>
  <path d="M86 100 L86 106 M92 100 L92 106 M98 100 L98 106 M104 100 L104 106 M110 100 L110 106" stroke="#d0d4c8" stroke-width="1.4"/>
  <path d="M70 50 L60 30 L78 42 L100 28 L122 42 L140 30 L130 50" fill="none" stroke="#3a8a8a" stroke-width="3"/>
  <circle cx="100" cy="30" r="3" fill="#4ad4d4"/>
</svg>`);

  /* =========================== MINIONS =========================== */
  // Skeleton warrior — used in skeleton king's army
  const minionSkelWarrior = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <radialGradient id="b1" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#d8d0b8"/><stop offset="1" stop-color="#6a604a"/>
    </radialGradient>
  </defs>
  <path d="M70 140 Q72 200 80 240 L120 240 Q128 200 130 140 Z" fill="url(#b1)" opacity="0.95"/>
  <path d="M75 160 Q100 170 125 160 M73 180 Q100 190 127 180 M73 200 Q100 210 127 200" stroke="#2a2418" stroke-width="1.8" fill="none"/>
  <line x1="100" y1="138" x2="100" y2="235" stroke="#2a2418" stroke-width="2.4"/>
  <path d="M76 80 Q76 50 100 42 Q124 50 124 80 Q126 96 116 104 L84 104 Q74 96 76 80 Z" fill="url(#b1)"/>
  <ellipse cx="88" cy="82" rx="5" ry="6" fill="#0a0a0a"/>
  <ellipse cx="112" cy="82" rx="5" ry="6" fill="#0a0a0a"/>
  <circle cx="88" cy="82" r="1.5" fill="#b03a3a"/><circle cx="112" cy="82" r="1.5" fill="#b03a3a"/>
  <rect x="86" y="102" width="28" height="6" fill="#0a0a0a"/>
  <path d="M88 102 L88 108 M94 102 L94 108 M100 102 L100 108 M106 102 L106 108 M112 102 L112 108" stroke="url(#b1)"/>
  <!-- rusty helm -->
  <path d="M76 60 Q100 36 124 60 L124 50 Q100 30 76 50 Z" fill="#3a2a18"/>
  <!-- sword + small shield -->
  <path d="M148 110 L156 70 L160 110 Z" fill="#4a4e58"/>
  <rect x="146" y="108" width="14" height="5" fill="#3a2a18"/>
  <path d="M30 150 Q40 130 60 140 L60 200 Q40 210 30 200 Z" fill="#3a2a18" stroke="#7a5a23" stroke-width="1.5"/>
</svg>`);

  // Imp (small flying demon) — wyrm minions
  const minionImp = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <radialGradient id="impSkin" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#9a3030"/><stop offset="1" stop-color="#3a0a0a"/>
    </radialGradient>
  </defs>
  <!-- wings -->
  <path d="M50 110 Q10 130 30 200 Q60 170 80 160 Z" fill="#2a0a14" stroke="#0a0408" stroke-width="1.5"/>
  <path d="M150 110 Q190 130 170 200 Q140 170 120 160 Z" fill="#2a0a14" stroke="#0a0408" stroke-width="1.5"/>
  <!-- body -->
  <ellipse cx="100" cy="180" rx="38" ry="50" fill="url(#impSkin)"/>
  <ellipse cx="86" cy="190" rx="6" ry="14" fill="#2a0408" opacity="0.5"/>
  <!-- tail -->
  <path d="M120 220 Q140 240 150 270 L142 270 Q130 248 116 232 Z" fill="url(#impSkin)"/>
  <!-- head -->
  <path d="M70 110 Q70 70 100 60 Q130 70 130 110 Q130 140 100 145 Q70 140 70 110 Z" fill="url(#impSkin)"/>
  <!-- horns -->
  <path d="M76 80 L66 40 L82 70 Z" fill="#3a1a08"/>
  <path d="M124 80 L134 40 L118 70 Z" fill="#3a1a08"/>
  <!-- eyes -->
  <ellipse cx="86" cy="100" rx="5" ry="3" fill="#ffd266"/>
  <ellipse cx="114" cy="100" rx="5" ry="3" fill="#ffd266"/>
  <circle cx="86" cy="100" r="1.6" fill="#0a0a0a"/>
  <circle cx="114" cy="100" r="1.6" fill="#0a0a0a"/>
  <!-- teeth grin -->
  <path d="M82 124 Q100 138 118 124 Q100 132 82 124 Z" fill="#0a0a0a"/>
  <path d="M86 126 L86 132 M92 128 L92 134 M100 130 L100 136 M108 128 L108 134 M114 126 L114 132" stroke="#fff" stroke-width="1.2"/>
</svg>`);

  // Cultist (hooded follower) — witch's minions
  const minionCultist = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="cloak" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#2a1a3a"/><stop offset="1" stop-color="#0a0418"/>
    </linearGradient>
  </defs>
  <!-- robe -->
  <path d="M40 120 L20 270 L180 270 L160 120 Q100 100 40 120 Z" fill="url(#cloak)"/>
  <path d="M40 120 Q100 100 160 120" stroke="#5a3a8a" stroke-width="2" fill="none"/>
  <!-- hood -->
  <path d="M58 100 Q58 30 100 24 Q142 30 142 100 Q140 60 100 56 Q60 60 58 100 Z" fill="#0a0418"/>
  <!-- shadowed face -->
  <ellipse cx="100" cy="80" rx="22" ry="18" fill="#1a0a24"/>
  <ellipse cx="92" cy="78" rx="3" ry="2" fill="#8b6cc4"/>
  <ellipse cx="108" cy="78" rx="3" ry="2" fill="#8b6cc4"/>
  <!-- amulet -->
  <line x1="100" y1="120" x2="100" y2="150" stroke="#5a3a8a" stroke-width="1"/>
  <polygon points="100,138 108,150 100,162 92,150" fill="#8b6cc4" stroke="#3a1a5a" stroke-width="1"/>
  <!-- dagger -->
  <path d="M150 160 L154 200 L146 200 Z" fill="#c4cdd9"/>
  <rect x="144" y="158" width="12" height="4" fill="#3a2a18"/>
</svg>`);

  // Wraith (ghostly spirit) — lich's minions
  const minionWraith = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="wraith" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9ce8e8" stop-opacity="0.85"/>
      <stop offset="0.6" stop-color="#3a8a8a" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#0a1820" stop-opacity="0.0"/>
    </linearGradient>
  </defs>
  <path d="M50 100 Q40 200 60 270 Q80 250 80 270 Q100 250 100 270 Q120 250 120 270 Q140 250 140 270 Q160 200 150 100 Q140 60 100 50 Q60 60 50 100 Z" fill="url(#wraith)"/>
  <ellipse cx="100" cy="100" rx="32" ry="38" fill="rgba(20,40,60,0.6)"/>
  <ellipse cx="88" cy="98" rx="6" ry="7" fill="#0a0a0a"/>
  <ellipse cx="112" cy="98" rx="6" ry="7" fill="#0a0a0a"/>
  <circle cx="88" cy="98" r="2.4" fill="#4ad4d4"/><circle cx="112" cy="98" r="2.4" fill="#4ad4d4"/>
  <circle cx="88" cy="98" r="5" fill="#4ad4d4" opacity="0.4"/>
  <circle cx="112" cy="98" r="5" fill="#4ad4d4" opacity="0.4"/>
  <path d="M90 124 Q100 134 110 124 Q100 130 90 124 Z" fill="#0a0a0a"/>
</svg>`);

  /* =========================== ICONS =========================== */
  const iconBossesCard = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 140 140" width="100%" height="100%">
  <defs>
    <radialGradient id="cgls" cx="0.5" cy="0.5" r="0.6">
      <stop offset="0" stop-color="#b03a3a" stop-opacity="0.3"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <circle cx="70" cy="70" r="60" fill="url(#cgls)"/>
  <g stroke="#d9b367" stroke-width="3" fill="#3a2a18">
    <path d="M30 30 L70 70 L100 100 L110 110 L100 110 L100 100 L70 70 Z"/>
    <path d="M110 30 L70 70 L40 100 L30 110 L40 110 L40 100 L70 70 Z"/>
  </g>
  <ellipse cx="70" cy="62" rx="22" ry="24" fill="#e8e0c8"/>
  <ellipse cx="60" cy="60" rx="5" ry="6" fill="#0a0a0a"/>
  <ellipse cx="80" cy="60" rx="5" ry="6" fill="#0a0a0a"/>
  <circle cx="60" cy="60" r="2" fill="#b03a3a"/><circle cx="80" cy="60" r="2" fill="#b03a3a"/>
  <path d="M70 72 L66 80 L74 80 Z" fill="#0a0a0a"/>
  <rect x="58" y="82" width="24" height="4" fill="#0a0a0a"/>
</svg>`);

  /* =========================== HERO ARCHETYPES =========================== */
  /* Used for party heroes — distinct silhouettes per class. */
  const heroWarrior = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="warArm" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#5a4e58"/><stop offset="0.5" stop-color="#3c303a"/><stop offset="1" stop-color="#1a1d24"/>
    </linearGradient>
    <linearGradient id="warGold" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6d889"/><stop offset="1" stop-color="#7a5a23"/>
    </linearGradient>
    <radialGradient id="warFace" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SH}"/>
    </radialGradient>
  </defs>
  <path d="M44 140 Q66 110 100 110 Q134 110 156 140 L154 230 Q132 250 100 250 Q68 250 46 230 Z" fill="url(#warArm)"/>
  <path d="M55 150 Q100 132 145 150" stroke="url(#warGold)" stroke-width="2.5" fill="none"/>
  <path d="M30 132 Q46 118 62 132 L60 154 Q44 156 32 152 Z" fill="url(#warArm)"/>
  <path d="M170 132 Q154 118 138 132 L140 154 Q156 156 168 152 Z" fill="url(#warArm)"/>
  <rect x="88" y="98" width="24" height="22" fill="${SKIN_SH}"/>
  <path d="M70 60 Q70 32 100 24 Q130 32 130 60 Q132 86 122 96 Q110 110 100 110 Q90 110 78 96 Q68 86 70 60 Z" fill="url(#warFace)"/>
  <path d="M68 60 Q60 30 90 22 Q108 18 122 24 Q138 32 134 64 Q126 50 116 50 Q100 60 86 50 Q72 56 68 60 Z" fill="${HAIR_M}"/>
  <ellipse cx="86" cy="72" rx="3.6" ry="2" fill="#fff"/>
  <ellipse cx="114" cy="72" rx="3.6" ry="2" fill="#fff"/>
  <circle cx="87" cy="72" r="1.8" fill="${EYE}"/><circle cx="115" cy="72" r="1.8" fill="${EYE}"/>
  <path d="M92 96 Q100 100 108 96" stroke="${LIP}" stroke-width="1.6" fill="none"/>
  <path d="M70 46 Q100 32 130 46 L130 38 Q100 24 70 38 Z" fill="url(#warGold)"/>
  <!-- big shield + sword -->
  <path d="M20 150 Q26 130 50 138 L50 220 Q26 230 20 210 Z" fill="#3a2a18" stroke="url(#warGold)" stroke-width="1.6"/>
  <path d="M30 168 L40 168 M35 158 L35 200" stroke="url(#warGold)" stroke-width="1.6"/>
  <path d="M170 110 L178 60 L182 110 L182 200 L178 220 L174 200 Z" fill="#c4cdd9" stroke="#3a2a18" stroke-width="1.2"/>
  <rect x="168" y="108" width="16" height="6" fill="#3a2a18"/>
</svg>`);

  const heroRogue = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="rogCloak" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#2a2032"/><stop offset="1" stop-color="#0a0814"/>
    </linearGradient>
    <radialGradient id="rogFace" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SH}"/>
    </radialGradient>
  </defs>
  <path d="M40 110 Q24 200 50 270 L150 270 Q176 200 160 110 Z" fill="url(#rogCloak)" opacity="0.95"/>
  <path d="M58 130 Q100 115 142 130 L138 230 Q100 248 62 230 Z" fill="#1a1224"/>
  <path d="M70 110 Q70 60 100 50 Q130 60 130 110 Q130 130 100 132 Q70 130 70 110 Z" fill="#0a0610"/>
  <path d="M82 88 Q86 80 92 84" stroke="#bce8ff" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M108 88 Q112 80 118 84" stroke="#bce8ff" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="84" cy="90" rx="4" ry="3" fill="#bce8ff" opacity="0.7"/>
  <ellipse cx="116" cy="90" rx="4" ry="3" fill="#bce8ff" opacity="0.7"/>
  <circle cx="84" cy="90" r="1.6" fill="#0a0a0a"/>
  <circle cx="116" cy="90" r="1.6" fill="#0a0a0a"/>
  <path d="M88 110 Q100 116 112 110 Q108 114 100 116 Q92 114 88 110 Z" fill="#0a0610"/>
  <!-- daggers -->
  <path d="M30 160 L20 130 L36 158 Z" fill="#c4cdd9"/>
  <rect x="26" y="156" width="14" height="4" fill="#3a2a18"/>
  <path d="M170 160 L180 130 L164 158 Z" fill="#c4cdd9"/>
  <rect x="160" y="156" width="14" height="4" fill="#3a2a18"/>
  <!-- hood point -->
  <path d="M60 50 Q100 16 140 50 Q120 38 100 38 Q80 38 60 50 Z" fill="#0a0610"/>
</svg>`);

  const heroMage = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="mgRobe" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#3a2266"/><stop offset="1" stop-color="#0a0420"/>
    </linearGradient>
    <radialGradient id="mgOrb" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffe8a8"/><stop offset="0.5" stop-color="#d56a1f"/><stop offset="1" stop-color="#4a1808"/>
    </radialGradient>
    <radialGradient id="mgFace" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SH}"/>
    </radialGradient>
  </defs>
  <path d="M40 130 L20 270 L180 270 L160 130 Q100 110 40 130 Z" fill="url(#mgRobe)"/>
  <path d="M40 130 Q100 110 160 130" stroke="#8b6cc4" stroke-width="2" fill="none"/>
  <path d="M62 80 Q60 50 100 42 Q140 50 138 80 Q140 100 130 110 L70 110 Q60 100 62 80 Z" fill="#1a0a24"/>
  <ellipse cx="100" cy="78" rx="20" ry="18" fill="url(#mgFace)"/>
  <ellipse cx="92" cy="74" rx="3" ry="2" fill="#3d6b4f"/>
  <ellipse cx="108" cy="74" rx="3" ry="2" fill="#3d6b4f"/>
  <path d="M96 90 Q100 92 104 90" stroke="${LIP}" stroke-width="1.4" fill="none"/>
  <!-- pointy hat -->
  <path d="M60 50 L100 0 L140 50 Q100 30 60 50 Z" fill="#1a0a24"/>
  <circle cx="100" cy="12" r="3" fill="#8b6cc4"/>
  <!-- staff with fireball orb -->
  <line x1="156" y1="80" x2="172" y2="270" stroke="#3a2418" stroke-width="4"/>
  <circle cx="156" cy="76" r="16" fill="url(#mgOrb)"/>
  <circle cx="156" cy="76" r="16" fill="none" stroke="#d56a1f" stroke-width="1.5" opacity="0.7"/>
  <circle cx="150" cy="70" r="3" fill="#fff" opacity="0.6"/>
  <!-- fire flicker -->
  <path d="M148 60 Q156 50 164 60 Q158 70 154 64 Z" fill="#ffd266" opacity="0.7"/>
</svg>`);

  const heroHealer = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="heRobe" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#e8d8b8"/><stop offset="1" stop-color="#8a7a55"/>
    </linearGradient>
    <radialGradient id="heHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff5d8" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#f6d889" stop-opacity="0.0"/>
    </radialGradient>
    <radialGradient id="heFace" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#e8c2a4"/><stop offset="1" stop-color="#b48a6c"/>
    </radialGradient>
  </defs>
  <circle cx="100" cy="44" r="34" fill="url(#heHalo)"/>
  <path d="M44 130 L24 270 L176 270 L156 130 Q100 110 44 130 Z" fill="url(#heRobe)"/>
  <path d="M100 130 L100 270" stroke="#7a1f1f" stroke-width="3"/>
  <path d="M86 168 L114 168" stroke="#7a1f1f" stroke-width="3"/>
  <ellipse cx="100" cy="74" rx="22" ry="22" fill="url(#heFace)"/>
  <ellipse cx="92" cy="72" rx="3" ry="2" fill="#3a4a5a"/>
  <ellipse cx="108" cy="72" rx="3" ry="2" fill="#3a4a5a"/>
  <path d="M94 86 Q100 88 106 86" stroke="${LIP}" stroke-width="1.4" fill="none"/>
  <!-- hair tied back -->
  <path d="M78 56 Q100 36 122 56 Q116 46 100 44 Q84 46 78 56 Z" fill="${HAIR_F}"/>
  <!-- staff with cross -->
  <line x1="40" y1="80" x2="36" y2="270" stroke="#3a2418" stroke-width="3"/>
  <rect x="32" y="60" width="10" height="32" fill="#f6d889" stroke="#7a5a23"/>
  <rect x="22" y="70" width="30" height="10" fill="#f6d889" stroke="#7a5a23"/>
</svg>`);

  /* =========================== GENERALS =========================== */
  const generalFireMage = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="gfRobe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7a1f1f"/><stop offset="1" stop-color="#1a0408"/>
    </linearGradient>
    <radialGradient id="gfFire" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff0b0"/><stop offset="0.5" stop-color="#e25656"/><stop offset="1" stop-color="#3a0808"/>
    </radialGradient>
  </defs>
  <path d="M36 140 L18 270 L182 270 L164 140 Q100 116 36 140 Z" fill="url(#gfRobe)"/>
  <path d="M36 140 Q100 116 164 140" stroke="#f6d889" stroke-width="2" fill="none"/>
  <path d="M60 90 Q60 50 100 40 Q140 50 140 90 Q142 110 130 122 L70 122 Q58 110 60 90 Z" fill="#1a0408"/>
  <!-- face in hood -->
  <ellipse cx="100" cy="88" rx="22" ry="22" fill="#3a1a08"/>
  <ellipse cx="92" cy="84" rx="4" ry="3" fill="#ffd266"/>
  <ellipse cx="108" cy="84" rx="4" ry="3" fill="#ffd266"/>
  <circle cx="92" cy="84" r="1.6" fill="#0a0a0a"/>
  <circle cx="108" cy="84" r="1.6" fill="#0a0a0a"/>
  <!-- burning scars -->
  <path d="M88 96 Q100 102 112 96" stroke="#e25656" stroke-width="1.6" fill="none"/>
  <!-- horns -->
  <path d="M68 60 L62 32 L80 56 Z" fill="#3a1a08"/>
  <path d="M132 60 L138 32 L120 56 Z" fill="#3a1a08"/>
  <!-- flame in hand -->
  <circle cx="158" cy="170" r="22" fill="url(#gfFire)"/>
  <path d="M148 160 Q158 140 168 160 Q162 154 158 160 Z" fill="#ffd266"/>
  <circle cx="44" cy="180" r="10" fill="url(#gfFire)" opacity="0.6"/>
  <!-- floating embers -->
  <circle cx="40" cy="130" r="2.4" fill="#ffd266"/>
  <circle cx="160" cy="110" r="2" fill="#ffd266"/>
  <circle cx="120" cy="140" r="1.8" fill="#ffd266"/>
</svg>`);

  const generalIceGuard = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="giArm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9bc4d8"/><stop offset="0.5" stop-color="#4a6e88"/><stop offset="1" stop-color="#0e1a28"/>
    </linearGradient>
    <linearGradient id="giShield" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dce8f4"/><stop offset="1" stop-color="#6a8aa8"/>
    </linearGradient>
    <radialGradient id="giFace" cx="0.5" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#e8d8d0"/><stop offset="1" stop-color="#9aa0a8"/>
    </radialGradient>
  </defs>
  <path d="M44 140 Q66 112 100 112 Q134 112 156 140 L154 230 Q132 250 100 250 Q68 250 46 230 Z" fill="url(#giArm)"/>
  <path d="M55 150 Q100 134 145 150" stroke="#dce8f4" stroke-width="2" fill="none"/>
  <ellipse cx="46" cy="138" rx="20" ry="14" fill="url(#giArm)"/>
  <ellipse cx="154" cy="138" rx="20" ry="14" fill="url(#giArm)"/>
  <rect x="88" y="98" width="24" height="20" fill="#9aa0a8"/>
  <path d="M70 60 Q70 32 100 24 Q130 32 130 60 Q132 86 122 96 Q110 110 100 110 Q90 110 78 96 Q68 86 70 60 Z" fill="url(#giFace)"/>
  <!-- frosted hair -->
  <path d="M64 52 Q56 22 90 18 Q104 14 118 22 Q138 28 134 60 Q130 44 118 44 Q102 54 88 46 Q76 48 64 52 Z" fill="#dce8f4"/>
  <ellipse cx="86" cy="72" rx="4" ry="2.4" fill="#fff"/>
  <ellipse cx="114" cy="72" rx="4" ry="2.4" fill="#fff"/>
  <circle cx="87" cy="72" r="1.8" fill="#3a6688"/>
  <circle cx="115" cy="72" r="1.8" fill="#3a6688"/>
  <path d="M94 96 Q100 92 106 96" stroke="${LIP}" stroke-width="1.4" fill="none"/>
  <!-- giant shield on left -->
  <path d="M14 140 Q22 116 50 124 L50 230 Q22 240 14 218 Z" fill="url(#giShield)" stroke="#1a2638" stroke-width="2"/>
  <path d="M28 170 L40 170 M34 158 L34 200" stroke="#1a2638" stroke-width="1.6"/>
  <!-- ice spike crown -->
  <path d="M76 30 L82 12 L88 30 M96 28 L100 8 L104 28 M114 30 L118 12 L124 30" stroke="#bce8ff" stroke-width="3" fill="none"/>
  <!-- icicle accents -->
  <path d="M40 230 L36 250 L44 234 Z" fill="#bce8ff"/>
  <path d="M160 230 L164 250 L156 234 Z" fill="#bce8ff"/>
</svg>`);

  const generalShadowRogue = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 200 280" width="100%" height="100%">
  <defs>
    <linearGradient id="gsCloak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a0a24"/><stop offset="1" stop-color="#040208"/>
    </linearGradient>
  </defs>
  <!-- swirling shadow base -->
  <path d="M32 110 Q14 200 36 270 L164 270 Q186 200 168 110 Q140 100 100 102 Q60 100 32 110 Z" fill="url(#gsCloak)"/>
  <path d="M50 130 Q100 116 150 130 L146 240 Q100 256 54 240 Z" fill="#0a0418"/>
  <!-- hood with deep shadow -->
  <path d="M58 60 Q58 18 100 10 Q142 18 142 60 Q142 110 100 116 Q58 110 58 60 Z" fill="#040208"/>
  <!-- glowing purple eyes -->
  <ellipse cx="84" cy="74" rx="4" ry="3" fill="#8b6cc4"/>
  <ellipse cx="116" cy="74" rx="4" ry="3" fill="#8b6cc4"/>
  <circle cx="84" cy="74" r="1.6" fill="#fff"/>
  <circle cx="116" cy="74" r="1.6" fill="#fff"/>
  <circle cx="84" cy="74" r="6" fill="#8b6cc4" opacity="0.35"/>
  <circle cx="116" cy="74" r="6" fill="#8b6cc4" opacity="0.35"/>
  <!-- shadow wisps -->
  <path d="M40 90 Q20 110 30 140 Q40 124 50 122 Z" fill="#8b6cc4" opacity="0.2"/>
  <path d="M160 90 Q180 110 170 140 Q160 124 150 122 Z" fill="#8b6cc4" opacity="0.2"/>
  <!-- twin daggers -->
  <path d="M28 156 L18 130 L36 156 Z" fill="#c4cdd9"/>
  <rect x="22" y="154" width="14" height="4" fill="#3a2a18"/>
  <path d="M172 156 L182 130 L164 156 Z" fill="#c4cdd9"/>
  <rect x="164" y="154" width="14" height="4" fill="#3a2a18"/>
  <!-- belt with tools -->
  <rect x="60" y="170" width="80" height="6" fill="#3a2a18"/>
  <circle cx="72" cy="173" r="2.4" fill="#8b6cc4"/>
  <circle cx="128" cy="173" r="2.4" fill="#8b6cc4"/>
</svg>`);

  /* =========================== ELEMENT GLYPHS =========================== */
  const elementGlyph = (elem) => {
    const e = ({
      fire:      { c: '#e25656', d: 'M16 4 Q22 14 22 20 Q22 28 16 28 Q10 28 10 20 Q10 14 16 4 Z' },
      water:     { c: '#4a8ad4', d: 'M16 4 Q22 14 22 22 Q22 28 16 28 Q10 28 10 22 Q10 14 16 4 Z' },
      lightning: { c: '#f6d889', d: 'M18 4 L8 18 L14 18 L12 28 L24 14 L18 14 Z' },
      ice:       { c: '#bce8ff', d: 'M16 6 L16 26 M8 10 L24 22 M24 10 L8 22' },
      shadow:    { c: '#8b6cc4', d: 'M16 6 Q24 10 22 18 Q20 26 12 26 Q4 22 6 14 Q8 8 16 6 Z' },
      none:      { c: '#c4cdd9', d: 'M8 8 L24 24 M24 8 L8 24' },
    })[elem] || { c: '#c4cdd9', d: 'M8 8 L24 24' };
    return make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <path d="${e.d}" fill="${e.c}" stroke="${e.c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);
  };

  /* =========================== RUNE / HUB / STORY ICONS =========================== */
  const runeIcon = (runeId) => {
    const elem = {
      rune_fire: 'fire', rune_water: 'water', rune_lightning: 'lightning', rune_ice: 'ice',
      rune_vampire: 'shadow', rune_thorns: 'none', rune_swift: 'none', rune_arcane: 'none',
    }[runeId] || 'none';
    const c = ({ fire: '#e25656', water: '#4a8ad4', lightning: '#f6d889', ice: '#bce8ff', shadow: '#8b6cc4', none: '#c4cdd9' })[elem];
    return make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <polygon points="16,4 28,12 24,28 8,28 4,12" fill="#1a1224" stroke="${c}" stroke-width="1.8"/>
  <circle cx="16" cy="17" r="6" fill="${c}" opacity="0.65"/>
  <circle cx="14" cy="15" r="1.6" fill="#fff" opacity="0.7"/>
</svg>`);
  };

  const iconNavHub = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <rect x="4" y="4" width="11" height="11" fill="#3a2a18" stroke="#d9b367" stroke-width="1.4"/>
  <rect x="17" y="4" width="11" height="11" fill="#3a2a18" stroke="#d9b367" stroke-width="1.4"/>
  <rect x="4" y="17" width="11" height="11" fill="#3a2a18" stroke="#d9b367" stroke-width="1.4"/>
  <rect x="17" y="17" width="11" height="11" fill="#3a2a18" stroke="#d9b367" stroke-width="1.4"/>
  <circle cx="9.5" cy="9.5" r="2" fill="#d9b367"/>
  <circle cx="22.5" cy="9.5" r="2" fill="#d9b367"/>
  <circle cx="9.5" cy="22.5" r="2" fill="#d9b367"/>
  <circle cx="22.5" cy="22.5" r="2" fill="#d9b367"/>
</svg>`);

  const iconHubStory = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 64 64" width="100%" height="100%">
  <defs>
    <linearGradient id="bk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a2a18"/><stop offset="1" stop-color="#1a1208"/>
    </linearGradient>
  </defs>
  <path d="M10 8 L34 8 L34 56 L10 56 Q6 50 6 32 Q6 14 10 8 Z" fill="url(#bk)" stroke="#d9b367" stroke-width="1.6"/>
  <path d="M30 8 L54 8 L58 14 L58 56 L30 56 Z" fill="url(#bk)" stroke="#d9b367" stroke-width="1.6"/>
  <path d="M30 8 L30 56" stroke="#1a0a08" stroke-width="1.4"/>
  <path d="M14 18 L26 18 M14 24 L26 24 M14 30 L26 30" stroke="#d9b367" stroke-width="1.2" opacity="0.6"/>
  <path d="M38 18 L52 18 M38 24 L52 24 M38 30 L52 30 M38 36 L52 36" stroke="#d9b367" stroke-width="1.2" opacity="0.6"/>
  <path d="M22 42 L42 42 L46 50 L18 50 Z" fill="#7a1f1f" stroke="#d9b367" stroke-width="1.4"/>
  <circle cx="32" cy="46" r="2" fill="#f6d889"/>
</svg>`);

  const iconHubBoss = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 64 64" width="100%" height="100%">
  <defs>
    <radialGradient id="bgC" cx="0.5" cy="0.5" r="0.6">
      <stop offset="0" stop-color="#b03a3a" stop-opacity="0.4"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="26" fill="url(#bgC)"/>
  <ellipse cx="32" cy="28" rx="14" ry="16" fill="#e8e0c8"/>
  <ellipse cx="26" cy="26" rx="3" ry="4" fill="#0a0a0a"/>
  <ellipse cx="38" cy="26" rx="3" ry="4" fill="#0a0a0a"/>
  <circle cx="26" cy="26" r="1.4" fill="#b03a3a"/>
  <circle cx="38" cy="26" r="1.4" fill="#b03a3a"/>
  <path d="M30 36 L28 42 L36 42 L34 36 Z" fill="#0a0a0a"/>
  <rect x="24" y="43" width="16" height="3" fill="#0a0a0a"/>
  <path d="M22 16 L18 8 L26 14 L32 4 L38 14 L46 8 L42 16" fill="none" stroke="#d9b367" stroke-width="2"/>
</svg>`);

  const iconHubShop = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 64 64" width="100%" height="100%">
  <path d="M8 24 L56 24 L52 32 L12 32 Z" fill="#7a1f1f" stroke="#d9b367" stroke-width="1.4"/>
  <rect x="12" y="32" width="40" height="22" fill="#3a2a18" stroke="#d9b367" stroke-width="1.4"/>
  <rect x="12" y="32" width="40" height="3" fill="#d9b367" opacity="0.6"/>
  <circle cx="22" cy="44" r="4" fill="#f6d889"/>
  <text x="22" y="47" text-anchor="middle" font-size="6" fill="#3a2a18" font-family="serif">◈</text>
  <rect x="32" y="38" width="8" height="12" fill="#4a4e58" stroke="#1a1d24"/>
  <rect x="42" y="40" width="6" height="10" fill="#8b6cc4" stroke="#3a1a5a"/>
</svg>`);

  /* Compact icons for bottom navigation */
  const iconNavShop = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <path d="M4 12 L28 12 L26 17 L6 17 Z" fill="#7a1f1f"/>
  <rect x="6" y="17" width="20" height="11" fill="#3a2a18"/>
  <rect x="6" y="17" width="20" height="1.5" fill="#d9b367"/>
  <circle cx="12" cy="22" r="2" fill="#f6d889"/>
  <rect x="17" y="20" width="4" height="5" fill="#4a4e58" stroke="#1a1d24" stroke-width="0.6"/>
</svg>`);

  const iconNavChar = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <path d="M16 4 L26 7 L26 18 Q26 25 16 28 Q6 25 6 18 L6 7 Z" fill="#2a2032" stroke="#d9b367" stroke-width="1.5"/>
  <path d="M16 9 L22 11 L22 18 Q22 23 16 25 Q10 23 10 18 L10 11 Z" fill="#1a1224"/>
  <circle cx="16" cy="16" r="3" fill="#d9b367"/>
  <path d="M16 19 L13 25 L19 25 Z" fill="#d9b367"/>
</svg>`);

  const iconNavBattles = () => make(`
<svg xmlns="${xmlns}" viewBox="0 0 32 32" width="100%" height="100%">
  <g stroke="#d9b367" stroke-width="2" fill="#3a2a18" stroke-linecap="round">
    <path d="M6 6 L20 20 M20 20 L24 24 L24 26 L22 26 L22 24 L20 20"/>
    <path d="M26 6 L12 20 M12 20 L8 24 L8 26 L10 26 L10 24 L12 20"/>
  </g>
  <circle cx="16" cy="16" r="2" fill="#b03a3a"/>
</svg>`);

  /* ----- DOM helpers ----- */
  function inject(target, svgString) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) el.innerHTML = svgString;
  }
  function injectAll(selector, svgString) {
    document.querySelectorAll(selector).forEach(el => el.innerHTML = svgString);
  }

  return {
    heroMale, heroFemale, portrait,
    heroWarrior, heroRogue, heroMage, heroHealer,
    generalFireMage, generalIceGuard, generalShadowRogue,
    bossSkeleton, bossWyrm, bossWitch, bossLich,
    minionSkelWarrior, minionImp, minionCultist, minionWraith,
    elementGlyph, runeIcon,
    iconBossesCard, iconNavShop, iconNavChar, iconNavBattles,
    iconNavHub, iconHubStory, iconHubBoss, iconHubShop,
    inject, injectAll,
  };
})();
