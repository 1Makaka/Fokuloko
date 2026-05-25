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
    bossSkeleton, bossWyrm, bossWitch, bossLich,
    minionSkelWarrior, minionImp, minionCultist, minionWraith,
    iconBossesCard, iconNavShop, iconNavChar, iconNavBattles,
    inject, injectAll,
  };
})();
