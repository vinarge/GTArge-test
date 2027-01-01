/* GTArge - [NIEUW] de stadsrand in 3D: een zichtbare omheining op de plek waar de stad ophoudt (de botsgrens in roads.js, 6 eenheden binnen de kaartrand).
   De Kets: golvende sprookjesmuur met torentjes en paddenstoelen. Tilly: bakstenen fabrieksmuur met graffiti en prikkeldraad. Eindje: wit beton en staal met lichtsnoeren.
   Per stad afgewisseld met kippengaas met prikkeldraad, bouwhekken en houten weidehekken; waar wat staat is GT.RANDPLAN in roads.js.
   Uitvalswegen krijgen een poort, een doodlopende weg krijgt dichte deuren en boven water loopt de muur door met een rooster eronder. */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE, R = GT.r3d, hx = R.hx, mulc = R.mulc, PI = Math.PI, PI2 = PI * 2, INK = '#2b2632', WIT = '#fffaf0';

  /* ---------- graffiti: acht eigen muurschilderingen op één plaat, zonder namen. Onderwerpen uit een textiel- en spoorstad: kruik, schaap, duif, locomotief, snoek, weefsel, monster en bier ---------- */
  let plaat = null, grMat = null;
  function graffiti() {
    if (plaat) return plaat;
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), rnd = GT.seeded(77); g.lineCap = g.lineJoin = 'round';
    const pad = (P, dicht) => { g.beginPath(); P.forEach((p, i) => (p.length > 4 ? g.bezierCurveTo(...p) : p.length > 2 ? g.quadraticCurveTo(...p) : i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (dicht !== 0) g.closePath(); };
    const vul = (kl, lw) => { if (kl) { g.fillStyle = kl; g.fill(); } if (lw !== 0) { g.strokeStyle = INK; g.lineWidth = lw || 9; g.stroke(); } };
    const rond = (x, y, rx, ry, kl, lw, a) => { g.beginPath(); g.ellipse(x, y, rx, ry == null ? rx : ry, a || 0, 0, 7); vul(kl, lw); };
    const lijn = (P, kl, lw) => { pad(P, 0); g.strokeStyle = kl; g.lineWidth = lw; g.stroke(); };
    const oog = (x, y, r, dx, dy) => { rond(x, y, r, r, WIT, 7); rond(x + dx, y + (dy || 0), r * 0.42, r * 0.42, INK, 0); rond(x + dx - r * 0.14, y + (dy || 0) - r * 0.16, r * 0.13, null, WIT, 0); };
    /* ondergrond: gespoten vlak met rafelrand, twee kleuren en spetters */
    const fond = (k1, k2) => { for (let i = 0; i < 12; i++) { const x0 = 14 + rnd() * 34, x1 = 498 - rnd() * 34, y = 24 + i * 19; g.strokeStyle = k1; g.lineCap = 'butt'; g.lineWidth = 22; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + (rnd() - 0.5) * 5); g.stroke(); for (const [x, s] of [[x0, -1], [x1, 1]]) for (let k = 0; k < 4; k++) { g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - 8 + k * 5); g.lineTo(x + s * rnd() * 16, y - 8 + k * 5); g.stroke(); } } g.lineCap = 'round'; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k2; pad([[0, 190], [120, 130, 250, 180], [390, 230, 512, 150], [512, 256], [0, 256]]); g.fill(); for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(30 + rnd() * 452, 30 + rnd() * 130, 1 + rnd() * rnd() * 6, 0, 7); g.fill(); } g.restore(); };
    /* zware oogleden: niemand op deze muur is nuchter */
    const lid = (x, y, r, kl, h) => { g.save(); g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.clip(); g.fillStyle = kl; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * (h || 0.95)); lijn([[x - r, y - r - 2 + r * (h || 0.95)], [x + r, y - r - 2 + r * (h || 0.95)]], INK, 7); g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); lijn([[x - r * 0.8, y + r + 7], [x, y + r + 13, x + r * 0.8, y + r + 6]], INK, 4); };
    const druip = (kl, L) => L.forEach((q) => lijn([[q[0], q[1]], [q[0], q[1] + q[2]]], kl, 7));
    const WERK = [
      () => {   // de kruik, die het niet meer kon ophouden
        fond('#ffb23e', '#f07a3a'); pad([[150, 210], [90, 150, 130, 96], [160, 74, 158, 50], [226, 50], [226, 74, 256, 96], [296, 150, 236, 210]]); vul('#a9673f', 11); rond(192, 50, 42, 12, '#7c4434', 10); pad([[262, 100], [318, 92, 308, 140], [300, 168, 268, 162]], 0); g.strokeStyle = INK; g.lineWidth = 26; g.stroke(); g.strokeStyle = '#a9673f'; g.lineWidth = 9; g.stroke();
        pad([[112, 150], [190, 176, 274, 148], [272, 168], [190, 196, 114, 170]]); vul('#3f6fb0', 7); oog(168, 112, 21, 7, 5); oog(218, 112, 21, 7, 5); lid(168, 112, 21, '#8f5433', 1.1); lid(218, 112, 21, '#8f5433', 0.8); lijn([[150, 84], [176, 88]], INK, 8); lijn([[236, 84], [210, 88]], INK, 8);
        pad([[238, 196], [330, 120, 388, 206], [366, 214], [322, 150, 250, 206]]); vul('#ffe23a', 7); rond(392, 216, 62, 13, '#ffe23a', 7); for (const q of [[420, 180], [360, 186], [446, 196]]) rond(q[0], q[1], 7, 9, '#ffe23a', 5); lijn([[164, 212], [158, 232]], INK, 12); lijn([[222, 212], [228, 232]], INK, 12);
      },
      () => {   // schaap met zonnebril, draad los
        fond('#3ac0c8', '#2a8aa8'); lijn([[196, 190], [194, 230]], INK, 15); lijn([[236, 196], [238, 230]], INK, 15); lijn([[296, 196], [294, 230]], INK, 15); lijn([[334, 190], [338, 230]], INK, 15); const W = [[170, 130, 40], [200, 92, 42], [254, 76, 46], [312, 88, 44], [350, 126, 42], [330, 168, 42], [272, 182, 44], [212, 172, 42]]; W.forEach((q) => rond(q[0], q[1], q[2] + 6, null, INK, 0)); W.forEach((q) => rond(q[0], q[1], q[2] - 3, null, '#fff4e0', 0)); rond(262, 128, 80, 56, '#fff4e0', 0); for (const q of [[220, 110], [280, 104], [320, 140], [250, 150], [300, 168]]) { g.beginPath(); g.arc(q[0], q[1], 13, 0.4, 5); g.strokeStyle = '#e6c8a0'; g.lineWidth = 6; g.stroke(); }
        pad([[108, 96], [150, 84, 172, 112], [176, 160, 138, 176], [100, 168, 96, 126]]); vul('#4a3f52', 10); rond(178, 108, 20, 9, '#4a3f52', 8, 0.5); pad([[92, 112], [166, 108], [162, 134], [136, 140, 132, 118], [124, 118], [120, 142, 96, 136]]); vul('#ff3f8a', 7); lijn([[104, 118], [112, 130]], WIT, 5); lijn([[142, 116], [150, 128]], WIT, 5); lijn([[112, 158], [126, 162, 138, 156]], WIT, 6); lijn([[112, 158], [72, 172]], INK, 15); lijn([[110, 159], [76, 171]], WIT, 7); rond(71, 172, 6, null, '#ff6a2a', 4); for (const q of [[58, 148, 9], [70, 120, 12], [52, 86, 16]]) rond(q[0], q[1], q[2], null, '#dff0e8', 5);
        lijn([[384, 138], [430, 110, 420, 160], [404, 208, 452, 196], [474, 188, 466, 150]], '#fff4e0', 9); rond(458, 130, 25, null, '#ff3f8a', 8); for (const k of [-12, 0, 12]) lijn([[440, 130 + k], [458, 118 + k, 476, 130 + k]], WIT, 4);
      },
      () => {   // duif met gouden ketting
        fond('#ff6fa8', '#c83f8a'); pad([[330, 150], [440, 120], [452, 150], [440, 176], [330, 196]]); vul('#5a6a92', 9); pad([[190, 92], [250, 96, 300, 130], [352, 170, 300, 214], [220, 236, 180, 196], [156, 160, 168, 110]]); vul('#8fa0c8', 11); pad([[232, 140], [310, 130, 372, 176], [310, 214, 246, 190]]); vul('#6f80aa', 8); lijn([[262, 160], [318, 168]], INK, 6); lijn([[262, 176], [306, 184]], INK, 6);
        rond(184, 82, 44, 42, '#8fa0c8', 11); pad([[146, 86], [98, 100], [148, 112]]); vul('#ffb23e', 9); oog(172, 76, 19, -6, 2); pad([[156, 60], [192, 54]], 0); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); pad([[160, 128], [184, 142, 222, 122], [230, 142], [188, 166, 160, 148]]); vul('#3ac08a', 7); lijn([[164, 142], [186, 178, 228, 134]], INK, 17); lijn([[164, 142], [186, 178, 228, 134]], '#ffd23f', 9); rond(190, 180, 19, null, '#ffd23f', 7); lijn([[182, 180], [198, 180]], INK, 5); lijn([[232, 222], [228, 238]], '#ffb23e', 9); lijn([[262, 222], [264, 238]], '#ffb23e', 9);
      },
      () => {   // locomotief die zijn adem als garen uitblaast
        fond('#7a5ad8', '#4a3aa0'); pad([[300, 74], [404, 74], [404, 196], [300, 196]]); vul('#c8402a', 11); pad([[290, 62], [416, 62], [416, 80], [290, 80]]); vul('#33303c', 9); pad([[322, 92], [382, 92], [382, 134], [322, 134]]); vul('#a9e0ee', 8); pad([[150, 110], [304, 110], [304, 196], [150, 196]]); vul('#e8503a', 11); rond(146, 152, 50, null, '#33303c', 11); oog(128, 140, 19, -5); oog(168, 140, 19, -5); lid(128, 140, 19, '#4a4652', 0.9); lid(168, 140, 19, '#4a4652', 0.9); pad([[112, 168], [146, 186, 182, 166], [176, 196, 146, 196], [118, 194, 112, 168]]); vul('#ffd23f', 6); for (const x of [130, 146, 162]) lijn([[x, 174], [x, 194]], INK, 4);
        pad([[196, 110], [190, 66], [236, 66], [230, 110]]); vul('#33303c', 9); for (const q of [[214, 42, 24], [252, 30, 19], [180, 32, 17]]) { rond(q[0], q[1], q[2], null, '#ffe98a', 7); lijn([[q[0] - q[2] * 0.6, q[1]], [q[0], q[1] - q[2] * 0.6, q[0] + q[2] * 0.6, q[1]]], '#e0a030', 4); } for (const x of [206, 268, 346]) { rond(x, 204, 27, null, '#ffd23f', 10); rond(x, 204, 8, null, INK, 0); } lijn([[206, 204], [346, 204]], INK, 9); lijn([[60, 236], [450, 236]], '#33303c', 9);
      },
      () => {   // snoek uit de gracht met een kunstgebit
        fond('#2f9a6a', '#1f6a5a'); pad([[376, 130], [470, 66, 456, 132], [470, 200, 376, 148]]); vul('#d8e04a', 9); pad([[240, 84], [300, 36, 330, 92]]); vul('#d8e04a', 9); pad([[60, 124], [150, 66, 260, 82], [350, 92, 390, 138], [330, 196, 230, 194], [140, 192, 60, 166], [120, 150]]); vul('#8fc84a', 11); for (const q of [[240, 118], [284, 112], [262, 148], [312, 140], [222, 160], [340, 128]]) rond(q[0], q[1], 9, 7, '#d8f07a', 0);
        pad([[56, 120], [126, 122], [176, 146], [124, 164], [56, 172], [64, 146]]); vul('#8a2a4a', 8); pad([[58, 120], [150, 128], [146, 140], [60, 134]]); vul('#ff8aa8', 5); pad([[58, 172], [146, 158], [142, 146], [60, 158]]); vul('#ff8aa8', 5); for (let i = 0; i < 6; i++) { pad([[62 + i * 13, 133], [73 + i * 13, 134], [73 + i * 13, 145], [62 + i * 13, 144]]); vul(WIT, 3.5); pad([[62 + i * 13, 160 - i * 1.4], [73 + i * 13, 158 - i * 1.4], [73 + i * 13, 149], [62 + i * 13, 149]]); vul(WIT, 3.5); } oog(176, 106, 19, -5, 4); lijn([[152, 84], [194, 90]], INK, 9); for (const q of [[40, 60, 9], [66, 42, 6], [44, 88, 5]]) rond(q[0], q[1], q[2], null, '#a9f0e0', 5);
      },
      () => {   // gezicht uit geweven banen
        fond('#f4ecd8', '#e8d8b0'); g.save(); pad([[256, 20], [372, 30, 366, 136], [346, 222, 256, 240], [166, 222, 146, 136], [140, 30, 256, 20]]); g.clip(); const K1 = ['#ff5a3a', '#2f6df0', '#ffd23f', '#1fb08a', '#ff7ab8']; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x + y) % 2 ? K1[x % 5] : K1[(y + 2) % 5]; const X = 136 + x * 27, Y = 14 + y * 27; g.fillRect(X, Y, 27, 27); g.fillStyle = 'rgba(28,20,36,.28)'; if ((x + y) % 2) { g.fillRect(X, Y, 5, 27); g.fillRect(X + 22, Y, 5, 27); } else { g.fillRect(X, Y, 27, 5); g.fillRect(X, Y + 22, 27, 5); } } g.restore(); pad([[256, 20], [372, 30, 366, 136], [346, 222, 256, 240], [166, 222, 146, 136], [140, 30, 256, 20]]); vul(null, 12);
        pad([[172, 108], [206, 78, 240, 108], [206, 134, 172, 108]]); vul(WIT, 9); rond(206, 107, 13, null, INK, 0); pad([[272, 108], [306, 78, 340, 108], [306, 134, 272, 108]]); vul(WIT, 9); rond(306, 107, 13, null, INK, 0); lijn([[256, 112], [240, 160], [264, 162]], INK, 9); pad([[212, 190], [238, 172, 256, 182], [276, 172, 302, 190], [256, 216, 212, 190]]); vul('#e8302a', 8);
        for (const [x, y, kl] of [[60, 70, '#ff5a3a'], [78, 130, '#2f6df0'], [54, 184, '#1fb08a'], [450, 66, '#ffd23f'], [434, 128, '#ff7ab8'], [456, 184, '#2f6df0']]) { lijn([[x, y], [(x + 256) / 2, y + 18, x < 256 ? 150 : 362, y + 4]], INK, 11); lijn([[x, y], [(x + 256) / 2, y + 18, x < 256 ? 150 : 362, y + 4]], kl, 5); rond(x, y, 16, null, kl, 7); }
      },
      () => {   // rattenkoning met een aangevreten dürüm
        fond('#ff8a5a', '#d8402f'); lijn([[330, 226], [440, 230, 440, 170], [440, 130, 476, 120]], INK, 21); lijn([[330, 226], [440, 230, 440, 170], [440, 130, 476, 120]], '#e89aa8', 10); for (const x of [150, 300]) { rond(x, 92, 37, 39, '#6f6878', 11); rond(x, 94, 19, 21, '#e89aa8', 6); } pad([[128, 250], [116, 150, 156, 104], [226, 50, 296, 104], [336, 150, 322, 250]]); vul('#6f6878', 11); pad([[184, 168], [226, 140, 268, 168], [286, 214, 226, 222], [166, 214, 184, 168]]); vul('#948c9e', 7); rond(226, 160, 17, 12, '#ff6f9c', 7); pad([[208, 196], [226, 198], [226, 226], [210, 222]]); vul('#ffe98a', 5); pad([[226, 198], [244, 196], [242, 222], [226, 226]]); vul('#ffe98a', 5);
        for (const x of [184, 266]) { oog(x, 126, 20, x < 200 ? 5 : -5, 3); rond(x + (x < 200 ? 5 : -5), 129, 9, null, '#e8302a', 4); } lijn([[158, 98], [204, 114]], INK, 11); lijn([[292, 98], [248, 114]], INK, 11); for (const k of [-1, 1]) for (const y of [-8, 4, 16]) lijn([[226 + k * 50, 190 + y * 0.5], [226 + k * 104, 184 + y * 1.5]], INK, 4); pad([[166, 78], [154, 24], [194, 48], [226, 14], [258, 48], [298, 24], [286, 78], [226, 62, 166, 78]]); vul('#ffd23f', 10); for (const x of [190, 226, 262]) rond(x, 62, 6, null, '#e8302a', 3);
        pad([[344, 190], [360, 92], [412, 98], [400, 200]]); vul('#e8d7a0', 10); pad([[352, 98], [362, 74, 378, 86], [394, 64, 402, 84], [424, 84, 418, 104]]); vul('#8a4a2a', 8); rond(374, 86, 7, 5, '#5fb04a', 3); rond(400, 90, 6, 5, '#e8302a', 3); lijn([[356, 130], [404, 136]], '#e2432f', 7); lijn([[352, 154], [402, 160]], '#e2432f', 7); pad([[312, 176], [340, 150, 374, 166], [380, 186, 360, 196], [330, 210, 312, 200]]); vul('#948c9e', 9);
      },
      () => {   // schuimende pul bier
        fond('#8dd84a', '#4aa83a'); g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.arc(330, 152, 42, -1.4, 1.4); g.stroke(); g.strokeStyle = '#cfe8f0'; g.lineWidth = 12; g.stroke(); pad([[170, 82], [336, 82], [326, 236], [182, 236]]); vul('#ffb52a', 11); g.fillStyle = '#ffe08a'; for (const x of [200, 242, 284]) g.fillRect(x, 112, 17, 108); for (const m of [9, 0]) for (const q of [[176, 74, 26], [212, 58, 31], [256, 50, 33], [300, 58, 31], [336, 76, 25], [192, 104, 18]]) rond(q[0], q[1], q[2] + m, null, m ? INK : WIT, 0); oog(226, 140, 17, 4, 3); oog(272, 140, 17, 4, 3); lid(226, 140, 17, '#ffb52a', 1.15); lid(272, 140, 17, '#ffb52a', 0.8); pad([[222, 178], [250, 168, 278, 176], [284, 206, 270, 240], [232, 240], [226, 206, 222, 178]]); vul('#c8e04a', 7); for (const q of [[242, 200], [258, 216], [246, 226]]) rond(q[0], q[1], 5, 4, '#e8502a', 3); for (const q of [[88, 80, 14], [110, 130, 9], [76, 170, 11], [428, 90, 12], [410, 200, 9], [446, 150, 8]]) rond(q[0], q[1], q[2], null, '#e8ffd0', 6);
      },
    ];
    WERK.forEach((f, n) => { g.save(); const X = (n % 2) * 512, Y = (n >> 1) * 256; g.beginPath(); g.rect(X + 3, Y + 3, 506, 250); g.clip(); g.translate(X, Y); f(); druip(n % 2 ? INK : WIT, [[60 + rnd() * 120, 226, 14 + rnd() * 10], [300 + rnd() * 150, 226, 12 + rnd() * 10]]); g.restore(); });
    const t = R.tex.mk(c, { mip: true, aniso: 4 }); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; R._graf = c; return (plaat = t);
  }

  /* ---------- gaas: twee herhalende plaatjes met doorzichtige mazen. Ver weg wordt het vanzelf een grijze waas in plaats van geflikker ---------- */
  const gaasMat = {};
  function gaas(soort) {
    if (gaasMat[soort]) return gaasMat[soort];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    if (soort === 'gaas') { g.lineWidth = 7; g.strokeStyle = '#4d5560'; const X = (d) => { g.beginPath(); for (const o of [-128, -64, 0, 64, 128]) { g.moveTo(o - 8 + d, -8 + d * 0.4); g.lineTo(o + 136 + d, 136 + d * 0.4); g.moveTo(o + 136 + d, -8 + d * 0.4); g.lineTo(o - 8 + d, 136 + d * 0.4); } g.stroke(); }; X(0); g.lineWidth = 3; g.strokeStyle = '#c3ccd4'; X(-1.5); }
    else { for (const [k, w] of [['#565d68', 7], ['#cdd3d9', 3]]) { g.fillStyle = k; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 16 - w / 2, 0, w, 128); g.fillRect(0, 64 - w / 2, 128, w); } }
    const t = R.tex.mk(c, { mip: true, aniso: 8, repeat: true }); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    return (gaasMat[soort] = R.toon.mat({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  }

  R.randBouw = function (K) {
    const { M, snij, litGeo, lamps, group } = K, W = M.pw, H = M.ph, id = M.id, rnd = GT.seeded(901), HALF = 46, gr = new R.Geo(), net = { gaas: new R.Geo(), bouw: new R.Geo() };
    /* vier zijden; plaatselijk loopt +x langs de muur en wijst +z de stad in */
    const Z = [{ k: 'n', x: 0, z: 0, a: 0, len: W }, { k: 'o', x: W, z: 0, a: PI / 2, len: H }, { k: 'z', x: W, z: H, a: PI, len: W }, { k: 'w', x: 0, z: H, a: -PI / 2, len: H }];
    const punt = (z, u, v) => [z.x + Math.cos(z.a) * u - Math.sin(z.a) * v, z.z + Math.sin(z.a) * u + Math.cos(z.a) * v];
    const plek = (z, u) => { const p = punt(z, u, 0), q = punt(z, Math.max(8, Math.min(z.len - 8, u)), 8), xf = [p[0], 0, p[1], z.a], f = (l) => G(l, q[0], q[1]); return { xf, g: f('big'), s: f('small'), d: f('deco'), lamp: (v, sterk, kl) => { const r = punt(z, u, v); lamps.push([r[0], 12, r[1], sterk, kl]); } }; };
    const G = K.G;
    const vlak = (o, x0, y0, x1, y1, z, kl, lit) => { o.d.at(...o.xf); o.d.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], hx(kl)); if (lit) { litGeo.at(...o.xf); litGeo.quad([x0, y0, z + 0.06], [x1, y0, z + 0.06], [x1, y1, z + 0.06], [x0, y1, z + 0.06], hx(lit)); } };
    const bol = (o, x, y, z, r, kl, lit) => { o.d.at(...o.xf); o.d.lathe(x, z, [[0, y - r * 1.2], [r, y - r * 0.2], [0, y + r * 1.1]], 4, kl, { flat: true }); if (lit) { litGeo.at(...o.xf); for (let k = 1; k < 5; k++) { const P = (q) => [x + Math.cos(q * PI / 3) * r, y + Math.sin(q * PI / 3) * r * 1.15, z + r]; litGeo.tri(P(0), P(k), P(k + 1), hx(lit)); } } };
    const waarschuw = (o, x0, x1, y0, y1, z, k1, k2, n) => { o.d.at(...o.xf); const st = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * st, b = a + st, s = 0; o.d.quad([a + s, y0, z], [b + s, y0, z], [b, y1, z], [a, y1, z], hx(i % 2 ? k1 : k2)); } };
    /* kap langs een golvende lijn: voorkant, bovenkant en onderrand; de kant buiten de stad ziet niemand */
    const kap = (o, P, dik, z0, z1, kl) => { const g = o.g.at(...o.xf), c = hx(kl), v = mulc(c, 0.9); for (let i = 0; i < P.length - 1; i++) { const [a, y] = P[i], [b, w] = P[i + 1]; g.quad([a, y, z1], [b, w, z1], [b, w + dik, z1], [a, y + dik, z1], v); g.quad([a, y + dik, z1], [b, w + dik, z1], [b, w + dik, z0], [a, y + dik, z0], c); } };
    const gevel = (o, P, z, kl) => { const g = o.g.at(...o.xf), c = hx(kl); for (let i = 0; i < P.length - 1; i++) g.quad([P[i][0], 0, z], [P[i + 1][0], 0, z], [P[i + 1][0], P[i + 1][1], z], [P[i][0], P[i][1], z], c); for (let i = 0; i < P.length - 1; i++) g.quad([P[i + 1][0], 0, -2], [P[i][0], 0, -2], [P[i][0], P[i][1] + 0.6, -2], [P[i + 1][0], P[i + 1][1] + 0.6, -2], mulc(c, 0.94)); };

    const STIJL = {
      kets: {
        stap: 46, elk: 6,
        muur(o, L, i) {
          const h = L / 2, n = 7, P = []; for (let k = 0; k <= n; k++) { const t = k / n; P.push([-h + L * t, 15.5 + 6.5 * (0.5 - 0.5 * Math.cos(t * PI2))]); }
          gevel(o, P, 3.6, '#f6e8c6'); kap(o, P, 2.2, -3.2, 4.8, '#c9503a'); o.g.at(...o.xf); o.g.box(-h, 0, 2, h, 3.6, 4.6, '#b58d72', { skip: 'bnew' });
          o.d.at(...o.xf); for (let k = 0; k < 3; k++) { const x = (rnd() - 0.5) * L * 0.7, y = 5.4 + rnd() * 7; for (const [a, b] of [[0, 0], [4.2, 0], [2.1, 1.9]]) o.d.quad([x + a, y + b, 3.67 + k * 0.05], [x + a + 3.8, y + b, 3.67 + k * 0.05], [x + a + 3.8, y + b + 1.5, 3.67 + k * 0.05], [x + a, y + b + 1.5, 3.67 + k * 0.05], hx(k % 2 ? '#d98a5f' : '#e3b184')); }
          if (i % 3 === 1) { o.d.at(...o.xf); for (let k = 0; k < 4; k++) o.d.blob(-h * 0.5 + k * 3.6, 4 + Math.sin(k * 1.3) * 3 + k * 1.4, 4, 2.9, 2.5, 1.3, k % 2 ? '#4f9a44' : '#62b04f', 0, 0.1, k); for (let k = 0; k < 3; k++) { const x = -h * 0.5 + 2 + k * 5, y = 6.5 + k * 2.2; vlak(o, x - 0.9, y - 0.9, x + 0.9, y + 0.9, 5.7, '#ff6f9c'); } }
        },
        paal(o, i, groot) {
          if (groot) return this.toren(o, 1, i); const { g, d, xf } = o; g.at(...xf); g.bevel(-4, 0, -4, 4, 20, 5.4, 0.8, '#ecd6a4'); g.at(...xf); g.bevel(-5, 19.6, -5, 5, 21.6, 6, 0.6, '#b58d72', { bottom: true });
          if (i % 2) { g.at(...xf); g.lathe(0, 0.5, [[2.6, 21.6], [2, 25], [2.3, 27]], 6, WIT); g.at(...xf); g.lathe(0, 0.5, [[2.2, 26.6], [7, 26.4], [6.6, 29], [4.2, 32], [0, 33.4]], 10, '#e4352b'); d.at(...xf); for (let k = 0; k < 4; k++) { const a = k * 0.95 + 0.15; d.blob(Math.cos(a) * 5.3, 29.9, 0.5 + Math.sin(a) * 5.3, 1.2, 0.9, 1.2, WIT, 0); } }
          else { g.at(...xf); g.lathe(0, 0.5, [[7.4, 21.2], [3.6, 25.4], [1.5, 31], [0, 35]], 4, '#4f6aa8', { flat: true }); bol(o, 0, 35.6, 0.5, 1.3, '#ffce3a'); vlak(o, -1.9, 10.4, 1.9, 16.2, 5.5, '#ffd98a', '#ffd27a'); vlak(o, -2.5, 9.6, 2.5, 10.4, 5.6, INK); vlak(o, -2.5, 16.2, 2.5, 17, 5.6, INK); }
        },
        toren(o, m, i) {
          const { g, d, xf } = o, r = 9.5 * m, h = 33 * m; g.at(...xf); g.lathe(0, -4, [[r + 1.2, 0], [r + 0.8, 3.6], [r, 4], [r * 0.92, h - 5], [r + 1.6, h - 2.4], [r + 1.6, h]], 12, '#f6e8c6'); g.at(...xf); g.lathe(0, -4, [[r + 4, h - 0.8], [r * 0.62, h + 9 * m], [r * 0.24, h + 20 * m], [0, h + 28 * m]], 12, i % 2 ? '#4f6aa8' : '#c9503a');
          o.s.at(...xf); o.s.lathe(0, -4, [[0.5, h + 26 * m], [0.4, h + 36 * m]], 5, INK); o.s.at(...xf); o.s.tri([0.4, h + 35.6 * m, -4], [0.4, h + 30 * m, -4], [10, h + 32.8 * m, -4], hx('#ffce3a')); o.s.tri([0.4, h + 30 * m, -4], [0.4, h + 35.6 * m, -4], [10, h + 32.8 * m, -4], hx('#ffce3a'));
          const zv = -4 + r * 0.97; d.at(...xf); for (const [b, kl, e] of [[3.4, '#8a5a3a', 0.5], [2.4, '#ffd98a', 0.75]]) { const P = [[-b, 15 * m], [b, 15 * m], [b, 21 * m], [b * 0.6, 23.6 * m], [0, 24.6 * m], [-b * 0.6, 23.6 * m], [-b, 21 * m]]; for (const G2 of b < 3 ? [d, litGeo] : [d]) { G2.at(...xf); for (let k = 1; k < P.length - 1; k++) G2.tri([P[0][0], P[0][1], zv + e + (G2 === litGeo ? 0.1 : 0)], [P[k][0], P[k][1], zv + e + (G2 === litGeo ? 0.1 : 0)], [P[k + 1][0], P[k + 1][1], zv + e + (G2 === litGeo ? 0.1 : 0)], hx(kl)); } }
          vlak(o, -0.35, 15 * m, 0.35, 24 * m, zv + 0.95, '#8a5a3a'); vlak(o, -2.4, 18.6 * m, 2.4, 19.3 * m, zv + 0.95, '#8a5a3a'); o.lamp(12, 1.2);
        },
        poort(o, L, open) {   // twee grote torens; open: wimpels over de weg, dicht: eikenhouten deuren
          const a = (k) => o.op(k * (L / 2 + 7)); for (const k of [-1, 1]) this.toren(a(k), 1.35, k > 0 ? 1 : 0); const h = L / 2;
          if (open) { const n = 14, Y = (t) => 52 - Math.sin(t * PI) * 10; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, x0 = -h + L * t, x1 = -h + L * u; o.d.at(...o.xf); o.d.quad2([x0, Y(t) - 0.5, 0], [x1, Y(u) - 0.5, 0], [x1, Y(u), 0], [x0, Y(t), 0], hx(INK)); const c = hx(['#e4352b', '#ffce3a', '#4f6aa8', WIT][i % 4]); o.d.tri([x0 + 1, Y(t) - 0.4, 0.05], [(x0 + x1) / 2, Y((t + u) / 2) - 8, 0.05], [x1 - 1, Y(u) - 0.4, 0.05], c); o.d.tri([x1 - 1, Y(u) - 0.4, -0.05], [(x0 + x1) / 2, Y((t + u) / 2) - 8, -0.05], [x0 + 1, Y(t) - 0.4, -0.05], c); } return; }
          const B = []; for (let k = 0; k <= 12; k++) { const t = k / 12; B.push([-h + L * t, 30 + Math.sin(t * PI) * 14]); } snij(o.g, o.xf, [[h, 0], ...B.slice().reverse(), [-h, 0]], -3, 1.6, '#9a5f36'); kap(o, B, 4, -4.6, 4, '#c9503a');
          for (let k = 1; k < 12; k++) vlak(o, B[k][0] - 0.4, 0, B[k][0] + 0.4, B[k][1] - 0.5, 1.66, k === 6 ? INK : '#6e4024'); for (const y of [9, 24]) { vlak(o, -h + 2, y, -2, y + 3, 1.74, INK); vlak(o, 2, y, h - 2, y + 3, 1.74, INK); } for (const k of [-1, 1]) { o.s.at(...o.xf); o.s.lathe(k * 6, 2.4, [[2.2, 15], [2.2, 17.6], [0, 18]], 8, '#ffce3a'); }
          balk(o, h);
        },
      },
      tilly: {
        stap: 52, elk: 5,
        muur(o, L, i) {
          const h = L / 2, kl = ['#a9523c', '#9c4836', '#b25f45'][i % 3], top = 24; o.g.at(...o.xf); o.g.box(-h, 0, -2, h, top, 3.2, kl, { skip: 'btew' }); o.g.at(...o.xf); o.g.box(-h, top, -3, h, top + 2, 4.4, '#b9b3aa', { skip: 'bnew' }); o.g.at(...o.xf); o.g.box(-h, 0, 2, h, 3.4, 4.2, '#8d8780', { skip: 'bnew' });
          o.d.at(...o.xf); for (let k = 0; k < 9; k++) { const x = -h + 5 + rnd() * (L - 14), y = 4.4 + Math.floor(rnd() * 9) * 2; o.d.quad([x, y, 3.24 + k * 0.03], [x + 4.4, y, 3.24 + k * 0.03], [x + 4.4, y + 1.5, 3.24 + k * 0.03], [x, y + 1.5, 3.24 + k * 0.03], hx(k % 2 ? '#c4745a' : '#843a2c')); }
          for (const y of [28.4, 31]) { o.d.at(...o.xf); o.d.quad2([-h, y, 2.2 + (y - 26) * 0.5], [h, y, 2.2 + (y - 26) * 0.5], [h, y + 0.35, 2.2 + (y - 26) * 0.5], [-h, y + 0.35, 2.2 + (y - 26) * 0.5], hx('#4a4650')); for (let x = -h + 3; x < h; x += 9) o.d.quad([x - 0.9, y - 0.7, 2.24 + (y - 26) * 0.5], [x - 0.5, y - 0.9, 2.24 + (y - 26) * 0.5], [x + 0.9, y + 1, 2.24 + (y - 26) * 0.5], [x + 0.5, y + 1.2, 2.24 + (y - 26) * 0.5], hx('#4a4650')); }
          if (i % 4 !== 3) { const n = (i * 5 + (i >> 3)) % 8, x0 = (n % 2) / 2 + 0.003, y0 = 1 - ((n >> 1) + 1) / 4 + 0.003, w = 0.494, v = 0.244, b = Math.min(h - 5, 19.5), y = 3.9; gr.at(...o.xf); gr.quad([-b, y, 3.56], [b, y, 3.56], [b, y + b, 3.56], [-b, y + b, 3.56], [1, 1, 1], [[x0, y0], [x0 + w, y0], [x0 + w, y0 + v], [x0, y0 + v]]); }
          else { o.s.at(...o.xf); o.s.bevel(-13, 0, 2.6, 13, 20.6, 4.4, 0.4, '#6d7480'); for (let y = 2; y < 19; y += 3) vlak(o, -12, y, 12, y + 0.7, 4.46, '#474d59'); waarschuw(o, -13, 13, 20.8, 23.2, 4.5, '#ffce3a', INK, 8); }   // dicht rolluik
        },
        paal(o, i, groot) {
          const { g, s, xf } = o; g.at(...xf); g.bevel(-3.6, 0, -4, 3.6, 27.5, 5.2, 0.6, '#b9b3aa'); waarschuw(o, -3, 3, 4, 8, 5.3, '#ffce3a', INK, 4); waarschuw(o, -3, 3, 8, 12, 5.3, INK, '#ffce3a', 4); s.at(...xf); s.box(-0.5, 27, 1, 0.5, 33, 1.8, '#4a4650');
          if (groot) { s.at(...xf); s.lathe(0, -1, [[1.1, 27], [0.8, 46]], 7, '#4a4650'); s.at(...xf); s.bevel(-5, 44, -1, 5, 48.5, 2.6, 0.5, '#6d7480', { bottom: true }); vlak(o, -4.2, 44.7, 4.2, 47.8, 2.7, '#fff3c4', '#fff0b0'); o.lamp(20, 1.5); }   // bouwlamp
        },
        poort(o, L, open) {
          for (const k of [-1, 1]) { const q = o.op(k * (L / 2 + 6)); q.g.at(...q.xf); q.g.bevel(-7, 0, -8, 7, 50, 5.4, 0.9, '#a9523c'); q.g.at(...q.xf); q.g.bevel(-8.4, 50, -9.4, 8.4, 53.4, 6, 0.7, '#b9b3aa', { bottom: true }); waarschuw(q, -6, 6, 5, 10, 5.5, '#ffce3a', INK, 6); waarschuw(q, -6, 6, 10, 15, 5.5, INK, '#ffce3a', 6); vlak(q, -3.6, 30, 3.6, 36, 5.5, '#fff3c4', '#fff0b0'); q.lamp(14, 1.3); }
          const h = L / 2; o.g.at(...o.xf); o.g.box(-h, 43, -3, h, 49, 1, '#5b6270', { skip: '' }); waarschuw(o, -h, h, 43.8, 48.2, 1.08, '#ffce3a', INK, 24); if (!open) { o.g.at(...o.xf); o.g.box(-h, 0, -2, h, 30, 1, '#6d7480'); balk(o, h); }
        },
      },
      eindje: {
        stap: 56, elk: 4,
        muur(o, L, i) {
          const h = L / 2, { g, s, xf } = o, t = i % 3; g.at(...xf); g.box(-h, 0, -2.6, h, 6, 4.4, '#d4d6da', { skip: 'bnew' });
          if (t === 2) {   // glazen bouwstenen in een wit frame
            g.at(...xf); g.box(-h, 6, -1.6, h, 22, 2, '#f3f2ee', { skip: 'btew' }); o.d.at(...xf); const n = 8; for (let y = 0; y < 3; y++) for (let x = 0; x < n; x++) { const a = -h + 5 + x * (L - 10) / n, b = a + (L - 10) / n - 0.7, c = 7.6 + y * 4.5; o.d.quad([a, c, 2.1], [b, c, 2.1], [b, c + 3.9, 2.1], [a, c + 3.9, 2.1], hx((x * 3 + y * 5) % 4 ? '#8fc4cf' : '#c8ecee')); if ((x * 3 + y * 5) % 4 === 0) { litGeo.at(...xf); litGeo.quad([a, c, 2.2], [b, c, 2.2], [b, c + 3.9, 2.2], [a, c + 3.9, 2.2], hx('#ffd27a')); } }
          } else {   // staande stalen lamellen
            const c = t ? '#b4623a' : '#3a3f4c'; g.at(...xf); g.box(-h, 6, -0.8, h, 22, 0.6, mulc(hx(c), 0.55), { skip: 'btew' }); s.at(...xf); for (let x = -h + 3; x < h - 1; x += 4.9) s.box(x, 6, 0.6, x + 2.3, 21.6, 2.4, c, { skip: 'bnt' });
          }
          g.at(...xf); g.box(-h, 21.6, -2.6, h, 24, 3.6, '#f3f2ee', { skip: 'new' }); const nk = ['#ff4a8a', '#2fb8d8', '#ffce3a'][Math.floor(i / 3) % 3]; vlak(o, -h, 22.1, h, 23.4, 3.7, nk, nk);   // lichtlijn
          if (L > 30) { const n = 10, Y = (q) => 43.5 - Math.sin(q * PI) * 10; for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, x0 = -h + L * a, x1 = -h + L * b; o.d.at(...xf); o.d.quad2([x0, Y(a) - 0.3, 2], [x1, Y(b) - 0.3, 2], [x1, Y(b) + 0.2, 2], [x0, Y(a) + 0.2, 2], hx(INK)); if (k) bol(o, x0, Y(a) - 2, 2, 1.35, k % 2 ? '#fff0b8' : '#ffd873', '#ffe08a'); } }
        },
        paal(o, i, groot) {
          const { g, s, xf } = o; g.at(...xf); g.bevel(-3.4, 0, -4, 3.4, 26, 5.2, 0.5, '#f3f2ee'); s.at(...xf); s.box(-0.9, 25, 1, 0.9, 45, 2.8, '#2f333e');
          if (groot) { s.at(...xf); s.bevel(-7, 30, 1.4, 7, 42, 3.2, 0.5, '#2f333e', { bottom: true }); const c = ['#ff4a8a', '#2fb8d8', '#ffce3a'][(i / 4 | 0) % 3]; vlak(o, -5.6, 31.4, 5.6, 40.6, 3.3, c, c); o.d.at(...xf); o.d.tri([-3, 33, 3.4], [3.6, 36, 3.4], [-3, 39, 3.4], hx(WIT)); o.lamp(14, 1.4); }
        },
        poort(o, L, open) {
          for (const k of [-1, 1]) { const q = o.op(k * (L / 2 + 6)); q.g.at(...q.xf); q.g.bevel(-6.4, 0, -8, 6.4, 52, 5.4, 0.7, '#f3f2ee'); for (const [y, c] of [[10, '#ff4a8a'], [20, '#ffce3a'], [30, '#2fb8d8'], [40, '#ff4a8a']]) vlak(q, -6, y, 6, y + 3, 5.5, c, c); q.lamp(14, 1.5); }
          const h = L / 2; o.g.at(...o.xf); o.g.box(-h, 46, -5, h, 51, 1.6, '#2f333e', { skip: '' }); for (let k = 0; k < 17; k++) bol(o, -h + 4 + k * (L - 8) / 16, 44.6, 0, 1.6, k % 2 ? '#fff0b8' : '#ffd873', '#ffe08a'); if (!open) { o.g.at(...o.xf); o.g.box(-h, 0, -2, h, 30, 1, '#3a3f4c'); balk(o, h); }
        },
      },
    };
    /* ---------- drie open hekken, in elke stad te gebruiken ---------- */
    const doek = (o, soort, x0, x1, y0, y1, z, mu, mv) => { const n = net[soort], u = (x1 - x0) / mu, v = (y1 - y0) / mv; n.at(...o.xf); n.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [1, 1, 1], [[0, 0], [u, 0], [u, v], [0, v]]); };
    const schijf = (o, x, y, z, r, kl) => { o.d.at(...o.xf); const P = (k) => [x + Math.cos(k * PI / 6) * r, y + Math.sin(k * PI / 6) * r, z]; for (let k = 1; k < 11; k++) o.d.tri(P(0), P(k), P(k + 1), hx(kl)); };
    const verbod = (o, x, y, z) => { o.s.at(...o.xf); o.s.box(x - 4.6, y - 4.6, z - 0.5, x + 4.6, y + 4.6, z, WIT); schijf(o, x, y, z + 0.08, 3.9, '#d8372a'); vlak(o, x - 2.6, y - 0.75, x + 2.6, y + 0.75, z + 0.18, WIT); };   // verboden toegang, zonder tekst
    const draad = (o, x0, y0, z0, x1, y1, z1, kl, dik) => { const k = hx(kl), w = (dik || 0.4) / 2; o.d.at(...o.xf); o.d.quad2([x0, y0 - w, z0], [x1, y1 - w, z1], [x1, y1 + w, z1], [x0, y0 + w, z0], k); };
    const prikkel = (o, h, y, z, door) => { const n = 4; for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, Y = (t) => y - Math.sin(t * PI) * (door || 0); draad(o, -h + 2 * h * a, Y(a), z, -h + 2 * h * b, Y(b), z, '#3f434c', 0.45); } for (let x = -h + 4; x < h; x += 7.5) { const q = y - Math.sin((x + h) / (2 * h) * PI) * (door || 0); draad(o, x - 0.9, q - 1, z + 0.05, x + 0.9, q + 1, z + 0.05, '#3f434c', 0.5); draad(o, x - 0.9, q + 1, z + 0.05, x + 0.9, q - 1, z + 0.05, '#3f434c', 0.5); } };
    const pol = (o, x, z, n) => { o.d.at(...o.xf); for (let k = 0; k < n; k++) { const a = x + (rnd() - 0.5) * 5, h = 3 + rnd() * 3.4, s = (rnd() - 0.5) * 2.4; const q = z + k * 0.35; o.d.tri([a - 0.7, 0, q], [a + 0.7, 0, q], [a + s, h, q + 0.1], hx(k % 2 ? '#5f9a3c' : '#7ab14c')); } };
    const HEK = {
      gaas: {
        stap: 38,
        muur(o, L, i) {
          const h = L / 2; doek(o, 'gaas', -h, h, 1, 22.5, 1, 7.4, 7.4); o.s.at(...o.xf); o.s.box(-h, 22, 0.5, h, 23, 1.5, '#8d96a1', { skip: 'ew' }); o.g.at(...o.xf); o.g.box(-h, 0, -0.6, h, 1.6, 2.4, '#b3aea4', { skip: 'bew' });
          [[25, 2.2], [27.4, 3.4], [29.8, 4.6]].forEach((q) => prikkel(o, h, q[0], q[1], 0.7)); pol(o, -h * 0.5, 2.6, 4); pol(o, h * 0.6, 2.6, 3); if (i % 3 === 1) verbod(o, 0, 13, 2.1);
        },
        paal(o) { const { s, xf } = o; s.at(...xf); s.box(-0.9, 0, 0, 0.9, 24, 1.8, '#7d8792'); s.at(...xf); for (const d of [1]) { s.quad([-0.7, 23.2, 1.8], [0.7, 23.2, 1.8], [0.7, 30.6, 5.4], [-0.7, 30.6, 5.4], hx('#7d8792')); s.quad([0.7, 23.2, 0.2], [-0.7, 23.2, 0.2], [-0.7, 30.6, 4.4], [0.7, 30.6, 4.4], hx('#6a737e')); s.quad([0.7, 23.2, 1.8], [0.7, 23.2, 0.2], [0.7, 30.6, 4.4], [0.7, 30.6, 5.4], hx('#6a737e')); s.quad([-0.7, 23.2, 0.2], [-0.7, 23.2, 1.8], [-0.7, 30.6, 5.4], [-0.7, 30.6, 4.4], hx('#6a737e')); void d; } },
      },
      bouw: {
        stap: 40,
        muur(o, L, i) {   // losse hekken, net niet strak op een rij
          const h = L / 2 - 0.9, z = 1.2 + [0, 0.9, -0.7, 0.4][i % 4], B = '#c5ccd3', { s, g, xf } = o; doek(o, 'bouw', -h, h, 3, 22.6, z, 9, 20); s.at(...xf); s.box(-h, 2.4, z - 0.6, h, 3.6, z + 0.6, B, { skip: 'ew' }); s.box(-h, 22.2, z - 0.6, h, 23.4, z + 0.6, B, { skip: 'ew' }); for (const x of [-h, h - 1.2, -0.5]) s.box(x, x === -0.5 ? 3.6 : 0.6, z - 0.6, x + 1.2, x === -0.5 ? 22.2 : 23.8, z + 0.6, B);
          for (const x of i ? [h + 0.9] : [-h + 2.7, h + 0.9]) { g.at(...xf); g.bevel(x - 4.2, 0, z - 3.4, x + 4.2, 3.2, z + 3.4, 0.7, i % 2 ? '#e8762c' : '#9a958d'); }
          if (i % 4 === 1) { s.at(...xf); s.box(-h + 4, 10.4, z + 0.7, h - 4, 15, z + 1.5, WIT); waarschuw(o, -h + 4, h - 4, 10.6, 14.8, z + 1.6, '#d8372a', WIT, 8); } else if (i % 4 === 3) verbod(o, h * 0.4, 14, z + 1.3);
          if (i % 4 === 2) { o.d.at(...xf); g.at(...xf); g.lathe(-4, -22, [[15, 0], [11, 5], [5, 9.5], [0, 11]], 9, '#dfbf7c', { flat: true }); g.at(...xf); g.lathe(13, -20, [[3, 0], [2.6, 1], [1, 9], [0, 9.6]], 8, '#f0642a'); }   // berg zand en een pion erachter
          else if (i % 4 === 0) { for (let k = 0; k < 3; k++) { g.at(...xf); g.box(-10 + k, k * 4, -24, 9 - k, k * 4 + 3.4, -15, k % 2 ? '#b98a5a' : '#c0654a'); } }
          if (i % 6 === 5) { s.at(...xf); s.box(-0.8 + h * 0.5, 23.4, z - 0.6, h * 0.5 + 0.8, 25.6, z + 0.6, INK); bol(o, h * 0.5, 27.4, z, 2, '#ffb02a', '#ffb02a'); }   // knipperlamp
        },
        paal() { /* de voeten staan al onder elk hek */ },
      },
      hout: {
        stap: 34,
        muur(o, L, i) {
          const h = L / 2, { s, d, xf } = o, k = ['#a8764a', '#9a6a40', '#b28455']; [[4.6, 0], [9.6, 1], [14.6, 2]].forEach(([y, n]) => { const a = y + Math.sin(i * 2.3 + n) * 0.55, b = y + Math.sin(i * 2.3 + n + 2) * 0.55, c = hx(k[(i + n) % 3]), c2 = mulc(c, 1.12), q = 2.5; s.at(...xf); s.quad([-h, a, 2.2], [h, b, 2.2], [h, b + q, 2.2], [-h, a + q, 2.2], c); s.quad([h, b, 1], [-h, a, 1], [-h, a + q, 1], [h, b + q, 1], c); s.quad([-h, a + q, 2.2], [h, b + q, 2.2], [h, b + q, 1], [-h, a + q, 1], c2); s.quad([-h, a, 1], [h, b, 1], [h, b, 2.2], [-h, a, 2.2], mulc(c, 0.7)); });
          prikkel(o, h, 20.6, 0.6, 0.9); pol(o, -h * 0.3, 3, 4); pol(o, h * 0.7, 0, 4); if (i % 4 === 2) verbod(o, 0, 11.5, 3);
          d.at(...xf); for (let n = 0; n < 2; n++) { const x = (n - 0.5) * L * 0.5 + Math.sin(i * 3 + n) * 4; d.blob(x, 4, -13 - (i % 2) * 2, 10, 7.5 + Math.sin(i + n * 2) * 1.5, 5.5, n ? '#4f8f3c' : '#5fa044', 0, 0.12, i + n); }   // houtwal erachter: hier houdt het op
          if (i % 5 === 3) { o.g.at(...xf); o.g.lathe(4, -32, [[8.5, 0], [9, 1.5], [9, 12], [8, 13], [0, 13]], 12, '#e2b84e'); }   // baal hooi
        },
        paal(o, i) { const { s, xf } = o, t = Math.sin(i * 5.1) * 0.5; s.at(...xf); s.lathe(t, 0.2, [[1.7, 0], [1.6, 20], [0.9, 22], [0, 22.4]], 6, '#7d5634', { flat: true }); },
      },
    };
    /* rood-witte slagboom voor een dichte poort: van ver te zien */
    function balk(o, h) { const n = 14, st = (h * 2 - 8) / n; for (let i = 0; i < n; i++) { o.s.at(...o.xf); o.s.box(-h + 4 + i * st, 6.4, 3.4, -h + 4 + (i + 1) * st, 10.4, 4.9, i % 2 ? WIT : '#d8372a', { skip: '' }); } for (const k of [-1, 0, 1]) { o.s.at(...o.xf); o.s.box(k * (h - 8) - 1, 0, 2.4, k * (h - 8) + 1, 7, 3.6, INK); } }

    const V = STIJL[id]; if (!V) return; let nr = 0;
    Z.forEach((z) => {
      const gat = [];   // openingen langs deze zijde: [van, tot, soort]
      M.net.nodes.filter((n) => n.dood).forEach((n) => { const dx = n.x - z.x, dz = n.y - z.z, u = dx * Math.cos(z.a) + dz * Math.sin(z.a), v = -dx * Math.sin(z.a) + dz * Math.cos(z.a); if (Math.abs(v) < 20 && u > 30 && u < z.len - 30) gat.push([u - HALF, u + HALF, n.uit ? 'open' : 'dicht']); });
      let van = null; for (let u = 0; u <= z.len; u += 4) { const p = punt(z, u, 4), nat = M.water.some((w) => GT.inVlak(p[0], p[1], w)); if (nat && van == null) van = u; if ((!nat || u === z.len) && van != null) { gat.push([Math.max(0, van - 10), Math.min(z.len, u + 10), 'nat']); van = null; } }
      gat.sort((a, b) => a[0] - b[0]); const maak = (u) => { const o = plek(z, u); o.op = (d) => maak(u + d); return o; };
      const wereld = (u) => (z.k === 'z' ? W - u : z.k === 'w' ? H - u : u), keer = z.k === 'z' || z.k === 'w', plan = ((GT.RANDPLAN || {})[id] || {})[z.k] || [];
      const stukHek = (a, b, h) => { const L = b - a, n = Math.max(1, Math.round(L / h.stap)), st = L / n; for (let i = 0; i < n; i++) { h.muur(maak(a + (i + 0.5) * st), st, i); if (i) h.paal(maak(a + i * st), i); } };
      /* een rij opdelen volgens het plan; op elke overgang staat een paal van de stad zelf */
      const rij = (a, b) => { const S2 = plan.map((q) => (keer ? [wereld(q[1]), wereld(q[0]), q[2]] : q)).map((q) => [Math.max(a, q[0]), Math.min(b, q[1]), q[2]]).filter((q) => q[1] - q[0] > 24).sort((p, q) => p[0] - q[0]); let c = a; S2.forEach((q) => { if (q[0] - c > 24) { muurRij(c, q[0]); } else q[0] = c; if (q[0] > a) V.paal(maak(q[0]), nr, false); if (b - q[1] <= 24) q[1] = b; stukHek(q[0], q[1], HEK[q[2]]); c = q[1]; }); if (b - c > 6) { if (c > a) V.paal(maak(c + 0.07), nr + 1, false); muurRij(c, b); } };
      const muurRij = (a, b) => { const L = b - a; if (L < 6) return; const n = Math.max(1, Math.round(L / V.stap)), st = L / n; for (let i = 0; i < n; i++) { V.muur(maak(a + (i + 0.5) * st), st, nr); if (i) V.paal(maak(a + i * st), nr, nr % V.elk === 0); nr++; } };
      let u = 0; gat.forEach((q) => {
        rij(u, q[0]); const m = (q[0] + q[1]) / 2, L = q[1] - q[0], o = maak(m);
        if (q[2] === 'nat') {   // muur loopt door over het water, met een rooster eronder
          o.g.at(...o.xf); o.g.box(-L / 2 + 0.83, 9, -2.9, L / 2 - 0.83, 25, 3.5, id === 'eindje' ? '#f3f2ee' : id === 'tilly' ? '#8f8a84' : '#f6e8c6', { skip: '' }); for (let x = -L / 2 + 2; x < L / 2; x += 5) { o.s.at(...o.xf); o.s.box(x, -14, 0, x + 1.4, 9, 1.4, '#3a3f4c'); } waarschuw(o, -L / 2 + 0.6, L / 2 - 0.6, 10, 14, 3.7, WIT, '#d8372a', Math.round(L / 8)); for (const e of [-1, 1]) V.paal(maak(m + e * L / 2 + 0.13), 1, false);
        } else V.poort(o, L, q[2] === 'open');
        u = q[1];
      }); rij(u, z.len);
      V.paal(maak(3), 0, true); if (V.toren) V.toren(maak(2), 1.3, 0);
    });
    if (gr.count) { const t = graffiti(), mt = grMat = grMat || R.toon.mat({ map: t, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), m = new THREE.Mesh(gr.build(), mt); m.receiveShadow = true; group.add(m); }
    for (const k in net) if (net[k].count) { const m = new THREE.Mesh(net[k].build(), gaas(k)); m.renderOrder = 1.6; group.add(m); }
  };
})();
