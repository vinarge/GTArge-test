/* GTArge - Eindje (F3c): alle gegevens van de stad. Maten in tegels (1 tegel = 16). De bouwer staat in roads.js, de gebouwen in r3d_eindje.js. */
(function () {
  'use strict';
  const GT = window.GT, T = 16, PI = Math.PI, OUD = GT.CITIES.eindje, TY = GT.CITIES.tilly;
  const band = (L, w) => { const a = [], b = []; L.forEach((p, i) => { const q = L[Math.max(0, i - 1)], r = L[Math.min(L.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1; a.push([p[0] - dy / l * w / 2, p[1] + dx / l * w / 2]); b.unshift([p[0] + dy / l * w / 2, p[1] - dx / l * w / 2]); }); return a.concat(b); };
  const extra = { station: { rang: 9, b: 124, diep: 60 }, garagebox: { rang: 8, b: 58, diep: 40 }, stadion: { rang: 10, b: 236, diep: 128, soort: 'stadion' }, gemeentehuis: { rang: 9, b: 150, diep: 72, soort: 'gemeentehuis', kind: 'flat' }, club: { rang: 9, b: 94, diep: 60 }, frietkot: { rang: 8, b: 82, diep: 60, soort: 'eettent', deur: 16 }, casino: { rang: 7, b: 112, diep: 58 }, police: { rang: 6, b: 138, diep: 72, soort: 'politie' }, hospital: { rang: 7, b: 150, diep: 78, soort: 'ziekenhuis' } };
  const D = GT.CITIES.eindje = Object.assign({}, OUD, {
    w: 128, h: 96, vr: [], hr: [], fill: [], lanes: [], signs: [], townRand: null, water: null, seed: 318, gracht: true, modern: true,
    roads: [
      [[60, 78], [42, 70], [32, 56], [30, 42], [30, 26], [46, 14], [62, 11], [80, 12], [96, 20], [104, 36], [103, 56], [92, 72], [78, 80], [60, 78]],   // de ring
      [[0, 42], [14, 41], [30, 42]],
      [[30, 42], [44, 42], [60, 40], [78, 41], [92, 38], [104, 36]],
      [[62, 11], [61, 24], [60, 40]],
      [[60, 40], [58, 54], [62, 66], [60, 78]],
      [[30, 26], [44, 29], [61, 24]],
      [[32, 56], [44, 56], [58, 54], [76, 58], [103, 56]],
      [[80, 12], [84, 26], [78, 41]],
      [[14, 41], [10, 58], [18, 78], [36, 88], [58, 90], [60, 78]],
      [[14, 41], [12, 22], [24, 8], [46, 14]],
    ],
    zebra: ['60,40', '58,54', '30,42', '78,41', '103,56', '62,11'],
    zones: [
      { soort: 'stad', p: [[30, 26], [46, 14], [62, 11], [80, 12], [96, 20], [104, 36], [103, 56], [92, 72], [78, 80], [60, 78], [42, 70], [32, 56], [30, 42]] },
      { soort: 'plein', p: [[76.6, 61.4], [88, 61], [93.6, 60.6], [91.6, 66.4], [85, 73], [77, 75]] },
      { soort: 'park', p: [[39, 60], [55.4, 58.4], [58.2, 66], [57, 72.6], [48, 69.6]] },
      { soort: 'parkeer', recht: true, p: [[87.6, 23], [96.6, 23], [96.6, 29.6], [87.6, 29.6]] },
      { soort: 'park', p: [[107.4, 43], [124, 41.6], [125, 77], [100, 77], [105.4, 68], [107.4, 58]] },
      { soort: 'park', p: [[14.6, 50], [28, 49], [36, 68], [52, 80], [54, 85.6], [36, 83.6], [21, 74.6], [14.4, 60]] },
      { soort: 'kade', recht: true, p: [[12.4, 60.8], [32.4, 60.8], [38, 67.3], [14.8, 67.3]] },   // Het Kotseind
      { soort: 'plein', p: [[20.4, 75.8], [31, 75.7], [40.6, 75.9], [42.4, 78.4], [39.6, 81.6], [31, 81.8], [24.4, 80.4]] },   // Gordijnplein
      { soort: 'kade', p: [[108, 51.8], [123.4, 51.8], [123.4, 59.4], [120, 60.8], [111, 60.8], [108, 59.4]] },   // campusplein
    ],
    water: [band([[69, -14], [70, 0], [72, 12], [74.4, 24], [71.4, 36], [70, 48], [71, 58], [72.4, 68], [70, 80], [71, 90], [72, 106]], 3.4)],
    exits: [{ side: 'w', to: 'tilly', label: 'TILLY' }],
    arrive: { tilly: [3.4, 42.4] },
    ankers: { station: [89, 38.8], garagebox: [99, 37], stadion: [45, 42], gemeentehuis: [43, 56], club: [64.4, 55], frietkot: [55, 55], kapper: [66, 40.4], casino: [95, 57], gym: [39, 56], wapens: [93, 57], crackschuur: [48, 73], kleren: [74, 11.4], police: [22, 41.4], hospital: [51, 27.4], spray: [53, 12.4] },
    free: { plein: [81, 65], campus: [115.6, 57], steeg: [23, 64] },
    paden: [{ p: [[103.7, 59], [105.6, 58.2], [107.2, 57.6]], w: 14 }, { p: [[113.7, 61.1], [112.6, 63.4], [110.6, 67], [111.2, 72], [115.6, 75.4], [120.6, 73.6], [122.4, 69], [120.8, 64], [118.4, 60.9]], w: 12 }, { p: [[33.4, 66.6], [33.3, 71], [33.4, 76.4]], w: 15 }, { p: [[40.4, 80], [45, 83], [49.6, 87]], w: 13 }],
    panden: { rij: 0, muur: ['#e8e4dc', '#c9ced6', '#a9583f', '#d8c7a8', '#8c96a4', '#f2efe8', '#b86a4a'], dak: ['#5a5f6e', '#4c5160', '#6d7280', '#6f8f5a'], accent: ['#ff4a8a', '#2fb8d8', '#ffce3a', '#7a5ad0', '#3ac08a', '#ff7a3a'] },
    huizen: { gat: 0.26, muur: ['#f4f1ea', '#d9dee4', '#e8d8c0', '#c9d8cc', '#e4c8b8'], dak: ['#4c5160', '#5f6675', '#7a4a40', '#3f4854'] },
    doners: [[5, 14], [24, 20], [46, 21], [67, 30], [100, 14], [124, 61], [66, 62], [121, 88], [26, 78], [101, 68]],
  });
  D.pois = OUD.pois.map((p) => Object.assign({}, p, extra[p.id] || {}));
  D.id = 'eindje';

  D.naPoi = function (B, o) {
    const M = B.M, id = o.id, uit = o.uit - 36;
    M.vlakken.push({ soort: 'voor', x: o.x, z: o.z, a: o.a, x0: -o.w / 2 - 3, x1: o.w / 2 + 3, z0: 0, z1: uit + 1 });
    if (id === 'garagebox') { const p = B.lok(o, 0, 27); M.plek['uit@garagebox'] = { x: p[0], y: p[1], ang: o.a + PI / 2 }; B.houVrij(p[0], p[1], 24); }
    if (id === 'stadion') { const s = B.lok(o, 0, 12); B.houVrij(s[0], s[1], 40); }
  };
  /* de vliegende schotel op de campus: geen adres, geen bordje, niemand weet wie er werkt */
  D.naPois = function (B) {
    const M = B.M, x = 116.4 * T, z = 69.6 * T; M.schotel = { x, z, r: 62 };
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + PI / 6; B.rond(x + Math.cos(a) * 34, z + Math.sin(a) * 34, 4.4, 2); } B.rond(x, z, 17, 2); B.houVrij(x, z, 70);
    M.campus = { x: 115.6 * T, y: 59 * T, x0: 107.6 * T, x1: 125 * T, y0: 52.6 * T, y1: 76 * T };
    { const u = { x: 115.7 * T, z: 51.4 * T, a: 0, w: 226, d: 84, soort: 'universiteit', key: { sign: 'UNIVERSITEIT EINDJE' /* [NIEUW] */, signCol: '#ffd23f' }, uit: 60 }; B.zet(u); for (let i = -6; i <= 6; i++) B.houVrij(u.x + i * 18, u.z + 14, 12); for (const k of [-34, -20, 20, 34]) B.rond(u.x + k, u.z + 13, 2.4, 2); }
    B.houVrij(115.6 * T, 57 * T, 40); B.houVrij(23 * T, 64 * T, 20);
    if (GT.zetUitgaan) GT.zetUitgaan(B);
  };
  D.naPand = TY.naPand; D.naHuis = TY.naHuis;
  D.extra = function (B) {
    const M = B.M, rnd = B.rnd, rr = B.rr, W = M.pw, H = M.ph, P = (k, x, y, a, r, e) => { B.houVrij(x * T, y * T, (r || 0) + 3); return B.prop(k, x * T, y * T, a || 0, r, e); };
    M.paden = D.paden; if (GT.uitgaanSpul) GT.uitgaanSpul(B, P);
    /* plein: reuzengloeilamp, lichtbogen, banken en picknicktafels */
    B.houVrij(81 * T, 65 * T, 24); P('gloeilamp', 85.4, 65.4, 0, 13); B.rond(85.4 * T, 65.4 * T, 8, 2);
    for (const q of [[79, 63.4], [79.4, 68], [80, 72]]) { P('lichtboog', q[0], q[1], 0.1, 0); for (const k of [-1, 1]) B.rond(q[0] * T + k * 14, q[1] * T + k * 1.4, 2, 1); }
    for (const q of [[82.6, 62.6, 0], [88.6, 63, 0], [83, 70.6, PI], [88.4, 67.6, -2.2]]) P('bench', q[0], q[1], q[2], 7); P('picnic', 90.6, 62.8, 0.2, 9); P('picnic', 85.6, 69.6, -0.3, 9); P('bin', 87, 61.8, 0, 3.4); P('fietsen', 78.4, 61.9, 0, 6); P('fietsen', 90.6, 65.8, 1.1, 6);
    /* campus */
    for (const q of [[110, 59.2, PI], [121.4, 59.2, PI], [109.2, 72.4, 1.2]]) P('bench', q[0], q[1], q[2], 7); P('fietsen', 108.9, 54, PI / 2, 6); P('fietsen', 108.9, 55.6, PI / 2, 6); P('krijtbord', 120.4, 55.2, -0.2, 8); P('picnic', 111.8, 62.6, 0.3, 9); P('bin', 122.6, 57, 0, 3.4);
    /* parkeerplaats */
    M.vakken = [{ x0: 88, n: 5, st: 1.65, y0: 23.3, y1: 25.6 }, { x0: 88, n: 5, st: 1.65, y0: 27, y1: 29.3 }];
    for (const rij of [[24.5, 1], [28.1, -1]]) for (let i = 0; i < 5; i++) if (rnd() > 0.4) { const c = B.pk(['hatch', 'sedan', 'sport', 'hatch', 'van', 'taxi']); M.parked.push({ type: c, color: B.pk(GT.CARS[c].cols), x: (88.82 + i * 1.65) * T, y: rij[0] * T, ang: rij[1] * PI / 2 }); }
    /* borden */
    const bord = (kind, x, y, items, kant) => { const c = M.net.dichtbij(x * T, y * T)[0][1], e = c.e; let b = e.pts[0], bd = 1e9; e.pts.forEach((p) => { const d = Math.hypot(p[0] - x * T, p[1] - y * T); if (d < bd) { bd = d; b = p; } }); for (const s of [kant, -kant]) { const X = b[0] + b[2] * s * 32.6, Y = b[1] + b[3] * s * 32.6; if (M.hit(X, Y) || Math.abs(M.road(X, Y) + 3.4) > 2) continue; B.prop(kind, X, Y, 0, 3.2, { items, rx: -b[2] * s, rz: -b[3] * s }); return true; } return false; };
    bord('townsign', 6, 42, [{ t: 'EINDJE' }], 1); bord('townsign', 12, 24, [{ t: 'EINDJE' }], 1); bord('townsign', 36, 88, [{ t: 'EINDJE' }], 1);
    bord('dirsign', 24, 42, [{ t: 'TILLY', a: 'l' }, { t: 'DE KETS', a: 'l' }], 1); bord('dirsign', 40, 18, [{ t: 'TILLY', a: 'l' }], 1); bord('dirsign', 68, 56, [{ t: 'TILLY', a: 'l' }], 1);
    /* bomen en struiken */
    const opPad = (x, y) => M.paden.some((q) => q.p.some((c, j) => { if (!j) return false; const a = q.p[j - 1], vx = c[0] - a[0], vy = c[1] - a[1], t = GT.clamp(((x / T - a[0]) * vx + (y / T - a[1]) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(a[0] + vx * t - x / T, a[1] + vy * t - y / T) < 1.8; }));
    let n = 0; for (let i = 0; i < 1600 && n < 46; i++) { const x = rr(14, 125) * T, y = rr(40, 86) * T; if (M.zoneOp(x, y) === 'park' && !opPad(x, y) && B.boom(x, y, rr(0.8, 1.1), rnd() > 0.88 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    n = 0; for (let i = 0; i < 2600 && n < 90; i++) { const x = rr(20, W - 20), y = rr(20, H - 20); if (M.zoneOp(x, y) || M.inStad(x, y)) continue; if (B.boom(x, y, rr(0.8, 1.2), rnd() > 0.9 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    n = 0; for (let i = 0; i < 900 && n < 50; i++) { const x = rr(24, W - 24), y = rr(24, H - 24), z = M.zoneOp(x, y); if ((z && z !== 'park') || (!z && M.inStad(x, y)) || M.road(x, y) < 6 || !B.kan(x, y, 5) || B.nat(x, y, 9) || B.inGeb(x, y, 5, 26)) continue; B.prop('bush', x, y, 0, 4.2, { s: rr(0.7, 1.1) }); n++; }
  };
})();
