/* GTArge - Tilly (F3b): alle gegevens van de stad. Maten in tegels (1 tegel = 16). De bouwer staat in roads.js, de panden en de fabriek in r3d_tilly.js. */
(function () {
  'use strict';
  const GT = window.GT, T = 16, PI = Math.PI, OUD = GT.CITIES.tilly;
  /* gracht: een band met vaste breedte langs een lijn */
  const band = (L, w) => { const a = [], b = []; L.forEach((p, i) => { const q = L[Math.max(0, i - 1)], r = L[Math.min(L.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1; a.push([p[0] - dy / l * w / 2, p[1] + dx / l * w / 2]); b.unshift([p[0] + dy / l * w / 2, p[1] - dx / l * w / 2]); }); return a.concat(b); };
  const extra = { station: { rang: 9, b: 124, diep: 60 }, garagebox: { rang: 8, b: 58, diep: 40 }, theater: { rang: 9, b: 160, diep: 74, soort: 'schouwburg' }, frietkot: { rang: 8, b: 82, diep: 60, soort: 'eettent', deur: 16 }, kapper: { rang: 9, b: 82, diep: 54 }, casino: { rang: 7, b: 112, diep: 58 }, police: { rang: 6, b: 138, diep: 72, soort: 'politie' }, hospital: { rang: 6, b: 150, diep: 78, soort: 'ziekenhuis' } };
  const D = GT.CITIES.tilly = Object.assign({}, OUD, {
    w: 128, h: 96, vr: [], hr: [], fill: [], lanes: [], signs: [], townRand: null, water: null, seed: 212, gracht: true,
    roads: [
      [[50, 89], [30, 88], [18, 72], [10, 56], [8, 38], [12, 20], [30, 18], [46, 19], [72, 17], [88, 24], [98, 40], [103, 56], [106, 74], [96, 86], [78, 89], [50, 89]],   // de ring
      [[8, 38], [28, 36], [45, 38], [70, 40], [98, 40]],
      [[46, 19], [44, 30], [45, 38], [43, 54], [48, 70], [50, 89]],
      [[10, 56], [28, 55], [43, 54], [56, 53], [68, 48], [70, 40]],
      [[70, 40], [78, 46], [84, 56], [86, 72], [78, 89]],
      [[84, 56], [103, 56]],
      [[48, 70], [62, 68], [74, 70], [86, 72]],
      [[50, 89], [50, 96]],
      [[98, 40], [112, 38], [128, 38]],
      [[72, 17], [71, 28], [70, 40]],
    ],
    zebra: ['45,38', '70,40', '43,54', '48,70', '46,19', '84,56', '98,40'],
    zones: [
      { soort: 'stad', p: [[12, 20], [30, 18], [46, 19], [72, 17], [88, 24], [98, 40], [103, 56], [106, 74], [96, 86], [78, 89], [50, 89], [30, 88], [18, 72], [10, 56], [8, 38]] },
      { soort: 'park', p: [[17, 27], [28, 25.5], [39, 26.5], [38.5, 29.5], [27, 29.5], [16.5, 30.5]] },
      { soort: 'park', p: [[15, 45], [27, 43.5], [38, 45], [36.5, 48], [26, 48.2], [16, 48.6]] },
      { soort: 'park', p: [[55, 77.5], [64, 76], [74, 77.5], [73, 81.5], [64, 82], [55.5, 81.8]] },
      { soort: 'park', p: [[56, 25.4], [64.6, 24.6], [64.8, 31], [56.6, 31.6]] },
      { soort: 'park', p: [[90.6, 76.4], [96.4, 75], [95, 79.4], [90.6, 81.6]] },
      { soort: 'plein', p: [[72.2, 50.4], [75.6, 50.4], [79.6, 56.5], [81, 65], [70, 63.6], [64, 62.8], [64.4, 56.4], [68.4, 53.6]] },
      { soort: 'fabriek', recht: true, p: [[19.6, 62.4], [39, 60.6], [43.2, 72], [45.4, 83.6], [32, 83.6], [24.6, 73.2]] },
      { soort: 'parkeer', recht: true, p: [[76, 27.4], [85, 27.4], [85, 34.4], [76, 34.4]] },
      { soort: 'kade', recht: true, p: [[89.4, 62], [101.4, 61.2], [101.8, 71.8], [89.4, 72.6]] },
    ],
    water: [
      band([[-14, 5], [0, 6], [22, 9], [46, 7], [74, 5.5], [92, 8.5], [105, 17], [111, 30], [115, 48], [118, 70], [121, 90], [123, 104]], 5.2),
      [[92.6, 65], [101, 64.4], [110, 62.8], [117.2, 61.4], [117.8, 66.4], [110, 68.4], [101, 69.6], [92.6, 69.8]],
    ],
    hoog: [[113, 38]],   // [NIEUW] hoge brug in de weg naar Eindje: de schuiten passen eronderdoor
    exits: [{ side: 's', to: 'kets', label: 'DE KETS' }, { side: 'e', to: 'eindje', label: 'EINDJE' }],
    arrive: { kets: [50.7, 93], eindje: [124.6, 37.4] },
    ankers: { station: [55, 38.6], garagebox: [62.5, 39.4], theater: [55, 53], frietkot: [64, 50], casino: [66, 17.6], kapper: [57, 18.2], gym: [94, 56], wapens: [56, 69], crackschuur: [66, 68.6], kleren: [77, 70.6], police: [24, 36.4], spray: [20, 55.6], hospital: [64, 89] },
    free: { plein: [70.6, 60.6], kade: [91, 67.4], fabriek: [30, 79], bus: [78.4, 59.8] },
    panden: { muur: ['#b5573f', '#c98a5a', '#e4d2ac', '#a8a39c', '#cf9f86', '#8f4a3c', '#d9c9a0', '#9fb0b4', '#c9705a'], dak: ['#4f4a58', '#7a4038', '#5b5f6c', '#6a4a40'], accent: ['#2f6d9b', '#2f7a5a', '#c8402a', '#e0a030', '#5a4a8a', '#33303c'] },
    huizen: { gat: 0.34, muur: ['#ecdcb6', '#e4cfc8', '#cfe0cc', '#d9a58c', '#d8e4ec'], dak: ['#8a5a3a', '#5a5f6a', '#7a4a3a', '#8a3a3a'] },
    doners: [[5, 14], [36, 27.5], [34, 63], [118, 24], [123, 58], [96, 60], [65, 79], [27, 46], [112, 82], [84, 14]],
  });
  D.pois = OUD.pois.map((p) => Object.assign({}, p, extra[p.id] || {}));
  D.pois.push({ id: 'coffeeshop', w: 5, h: 4, kind: 'shop', sign: 'HET NATTE FILTER' /* [NIEUW] */, signCol: '#b8ff8a', awning: '#3f8a4a', wall: '#d8c49a', roof: '#4a5a42', b: 78, diep: 54, rang: -5 }); D.ankers.coffeeshop = [32, 54.6];
  D.id = 'tilly';

  D.naPoi = function (B, o) {
    const M = B.M, id = o.id, uit = o.uit - 36;
    M.vlakken.push({ soort: 'voor', x: o.x, z: o.z, a: o.a, x0: -o.w / 2 - 3, x1: o.w / 2 + 3, z0: 0, z1: uit + 1 });
    if (id === 'garagebox') { const p = B.lok(o, 0, 27); M.plek['uit@garagebox'] = { x: p[0], y: p[1], ang: o.a + PI / 2 }; B.houVrij(p[0], p[1], 24); }
    if (id === 'kapper') {   // de verrookte hovercraft ligt achter Snip en Snap aan de gracht, neus naar het water
      const p = B.lok(o, 0, -o.d - 26); M.parked.push({ type: 'hover', color: '#8fd14a', x: p[0], y: p[1], ang: o.a - PI / 2 }); M.pois.hover = { x: p[0], y: p[1] }; B.houVrij(p[0], p[1], 34);
    }
  };
  /* de oude fabriek midden op zijn terrein, met de voorkant naar het zuiden */
  D.naPois = function (B) {
    const M = B.M, o = { x: 32.6 * T, z: 74.4 * T, a: 0, w: 178, d: 124, id: null, soort: 'fabriek', key: { wall: '#a8553d', roof: '#5b5f6c' } };
    M.gebouwen.push(o); B.blok(o.x, o.z, 0, -o.w / 2 - 1, -o.d - 1, o.w / 2 + 1, 1, 2); M.blds.push({ x: o.x, y: o.z, a: 0, w: o.w, d: o.d, poi: null }); M.fabriek = o; B.houVrij(30 * T, 79 * T, 62); B.houVrij(33 * T, 63.6 * T, 20);
    /* ommuurde binnenplaats naast de fabriek: de Droomkever staat erachter, de houten poort moet eerst kapot (js/nieuw_acties.js) */
    { const x0 = o.x + 90, x1 = x0 + 80, z0 = o.z - 108, z1 = o.z - 8, px = x0 + 40, pw = 34, m = (a, b, c, d) => { B.blok(0, 0, 0, a, b, c, d, 2); M.muren.push([a, b, c, d]); }; M.muren = [];
      m(x0, z0 - 5, x1 + 5, z0); m(x1, z0, x1 + 5, z1); m(x0, z1 - 5, px - pw / 2, z1); m(px + pw / 2, z1 - 5, x1 + 5, z1); B.houVrij((x0 + x1) / 2, (z0 + z1) / 2, 62); B.houVrij(px, z1 + 26, 26);
      const cel = []; for (let i = Math.floor((px - pw / 2) / 4); i <= Math.floor((px + pw / 2) / 4); i++) for (let j = Math.floor((z1 - 5) / 4); j <= Math.floor((z1 - 1) / 4); j++) { const k = j * M.rasterW + i; if (!M.raster[k]) { M.raster[k] = 2; cel.push(k); } }
      M.poort = { x: px, z: z1 - 2.5, w: pw, hp: 100, cel }; M.plek.droom = { x: px, y: z0 + 40, ang: PI / 2 }; }
    M.plek['van@kade'] = { x: 91.2 * T, y: 70.9 * T, ang: 0 }; B.houVrij(91.2 * T, 70.9 * T, 26); B.houVrij(91 * T, 67.4 * T, 24);
  };
  D.naPand = function (B, o) {
    const M = B.M, rnd = B.rnd, uit = o.uit - 36, pr = (k, dx, dz, a, r, e) => { const p = B.lok(o, dx, dz); return !B.kan(p[0], p[1], r + 1) || M.road(p[0], p[1]) < -3 ? null : B.prop(k, p[0], p[1], o.a + (a || 0), r, e); };
    M.vlakken.push({ soort: 'voor', x: o.x, z: o.z, a: o.a, x0: -o.w / 2, x1: o.w / 2, z0: 0, z1: uit + 1 });
    if (rnd() > 0.62) pr('fietsen', (rnd() - 0.5) * (o.w - 34), 4.4, 0, 5);
  };
  D.naHuis = function (B, o) {
    const M = B.M, rnd = B.rnd, uit = o.uit - 36, pr = (k, dx, dz, a, r, e) => { const p = B.lok(o, dx, dz); if (r && (!B.kan(p[0], p[1], r + 1) || M.road(p[0], p[1]) < 1)) return null; return B.prop(k, p[0], p[1], o.a + (a || 0), r, e); };
    M.vlakken.push({ soort: 'pad', x: o.x, z: o.z, a: o.a, x0: o.dx - 5, x1: o.dx + 5, z0: 0, z1: uit + 1 });
    { const q = pr('mailbox', o.dx + 11, uit - 3, 0, 2.4); if (q) B.rond(q.x, q.y, 5, 1); }
    if (rnd() > 0.45) pr('bush', o.w / 2 - 6, 9, 0, 4, { s: 0.9 }); if (rnd() > 0.5) pr('flowers', (o.dx > 0 ? -1 : 1) * (o.w / 2 - 14), 5, 0, 0);
  };
  D.extra = function (B) {
    const M = B.M, rnd = B.rnd, rr = B.rr, W = M.pw, H = M.ph, P = (k, x, y, a, r, e) => { B.houVrij(x * T, y * T, (r || 0) + 3); return B.prop(k, x * T, y * T, a || 0, r, e); };
    /* plein: de Kruik op een sokkel, terras, bankjes en bomen in bakken */
    P('kruik', 73.6, 58, 0, 13); B.rond(73.6 * T, 58 * T, 8, 2); B.houVrij(70.6 * T, 60.6 * T, 24); B.houVrij(74 * T, 55 * T, 12);
    P('picnic', 67.6, 57.2, -0.3, 9); P('picnic', 67.2, 60.6, 0.4, 9); P('picnic', 77.6, 61.6, 0.2, 9); for (const q of [[70.4, 55.6, 0.5], [76.8, 57.4, -1.3], [73.4, 62, PI]]) P('bench', q[0], q[1], q[2], 7); P('bin', 71.6, 62.6, 0, 3.4); P('fietsen', 75.4, 62.9, 0.1, 6);
    /* fabrieksterrein: containers, pallets en een hek dat op een kier staat */
    for (const q of [[43.4, 78.6, 0.12, '#c8553f'], [40.9, 80.4, 0.02, '#2f6d9b'], [41.4, 65.6, 0.06, '#d99a3a'], [23.4, 65, 1.2, '#5a7a5a']]) { P('container', q[0], q[1], q[2], 0, { c: q[3] }); B.blok(q[0] * T, q[1] * T, q[2], -20, -9, 20, 9, 2); }
    for (const q of [[37, 81.8, 0.3], [27.8, 75.8, -0.2], [36.6, 76, 0.1]]) P('pallets', q[0], q[1], q[2], 7);
    /* kade: bolders, kratten en een lantaarn; de vrachtschuiten liggen in de gracht */
    for (const x of [91.6]) for (const y of [65.2, 69.6]) P('bolder', x, y, 0, 2); P('pallets', 95.4, 62.9, 0.1, 7); P('container', 98.4, 71, 0.02, 0, { c: '#5a4a8a' }); B.blok(98.4 * T, 71 * T, 0.02, -20, -9, 20, 9, 2);
    const schuit = (x, y, a, c) => { M.statics.push({ k: 'p', kind: 'schuit', x: x * T, y: y * T, a, c }); const co = Math.cos(a), si = Math.sin(a); for (let u = -44; u <= 44; u += 4) for (let v = -12; v <= 12; v += 4) { const i = ((x * T + u * co - v * si) / 4) | 0, j = ((y * T + u * si + v * co) / 4) | 0; if (i >= 0 && j >= 0 && i < M.rasterW && j < H / 4) M.raster[j * M.rasterW + i] = 2; } };
    schuit(97.4, 67.2, 0.02, '#c8402a');
    /* [NIEUW] de andere drie schuiten liggen aan de stadskant en kunnen varen (js/nieuw_vaart.js); Natte Nico staat bij de blauwe */
    { const V = GT.vaart, k = V.ligplaats(M, 34 * T, 13 * T, '#2f6d9b'); V.ligplaats(M, 84 * T, 13 * T, '#2f7a5a'); V.ligplaats(M, 110 * T, 76 * T, '#d99a3a', true); M.pois.nico = { x: k.x - k.nx * 17, y: k.y - k.ny * 17 }; B.houVrij(k.x - k.nx * 20, k.y - k.ny * 20, 30);
      const s = V.kade(M, 112 * T, 86 * T); M.pois.steiger = { x: s.x + s.nx * 20, y: s.y + s.ny * 20 }; M.steiger = s; B.houVrij(s.x - s.nx * 14, s.y - s.ny * 14, 40); }
    /* parkeerplaats */
    M.vakken = [{ x0: 76.4, n: 5, st: 1.65, y0: 28, y1: 30.4 }, { x0: 76.4, n: 5, st: 1.65, y0: 31.6, y1: 34 }];
    for (const rij of [[29.2, 1], [32.8, -1]]) for (let i = 0; i < 5; i++) if (rnd() > 0.4) { const c = B.pk(['hatch', 'sedan', 'van', 'hatch', 'sport']); M.parked.push({ type: c, color: B.pk(GT.CARS[c].cols), x: (77.22 + i * 1.65) * T, y: rij[0] * T, ang: rij[1] * PI / 2 }); }
    /* borden */
    const bord = (kind, x, y, items, kant) => { const c = M.net.dichtbij(x * T, y * T)[0][1], e = c.e; let b = e.pts[0], bd = 1e9; e.pts.forEach((p) => { const d = Math.hypot(p[0] - x * T, p[1] - y * T); if (d < bd) { bd = d; b = p; } }); for (const s of [kant, -kant]) { const X = b[0] + b[2] * s * 32.6, Y = b[1] + b[3] * s * 32.6; if (M.hit(X, Y) || Math.abs(M.road(X, Y) + 3.4) > 2) continue; B.prop(kind, X, Y, 0, 3.2, { items, rx: -b[2] * s, rz: -b[3] * s }); return true; } return false; };
    bord('townsign', 118, 38, [{ t: 'TILLY' }], 1); bord('townsign', 50, 92.4, [{ t: 'TILLY' }], 1); bord('townsign', 9, 46, [{ t: 'TILLY' }], 1);
    bord('dirsign', 49.6, 82, [{ t: 'DE KETS', a: 'd' }], 1); bord('dirsign', 90, 40, [{ t: 'EINDJE', a: 'r' }], 1); bord('dirsign', 16, 37.2, [{ t: 'EINDJE', a: 'r' }, { t: 'DE KETS', a: 'd' }], 1);
    /* bomen: parkjes, langs de gracht en buiten de ring */
    let n = 0; for (let i = 0; i < 1200 && n < 38; i++) { const x = rr(14, 98) * T, y = rr(24, 83) * T; if (M.zoneOp(x, y) === 'park' && B.boom(x, y, rr(0.8, 1.05), rnd() > 0.88 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    for (const q of [[27, 27.8, 0], [26, 46, 0], [64, 79, 0]]) { if (B.kan(q[0] * T, q[1] * T, 8)) P('bench', q[0], q[1], q[2], 7); }
    n = 0; for (let i = 0; i < 2600 && n < 95; i++) { const x = rr(20, W - 20), y = rr(20, H - 20); if (M.zoneOp(x, y) || M.inStad(x, y)) continue; if (B.boom(x, y, rr(0.8, 1.2), rnd() > 0.9 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    n = 0; for (let i = 0; i < 900 && n < 46; i++) { const x = rr(24, W - 24), y = rr(24, H - 24), z = M.zoneOp(x, y); if ((z && z !== 'park') || (!z && M.inStad(x, y)) || M.road(x, y) < 6 || !B.kan(x, y, 5) || B.nat(x, y, 9) || B.inGeb(x, y, 5, 26)) continue; B.prop('bush', x, y, 0, 4.2, { s: rr(0.7, 1.1) }); n++; }
    /* [NIEUW] poppodium O13 buiten de ring, tussen het huis en de crackschuur; alleen bomen en struiken op deze plek gaan weg */
    { const o = { x: 97.4 * T, z: 27.5 * T, a: 0.927, w: 100, d: 92, id: null, soort: 'o13', key: { wall: '#1d1a24', roof: '#3a3446' } }, C = Math.cos(o.a), Sn = Math.sin(o.a), lok = (q) => { const dx = q.x - o.x, dy = q.y - o.z; return [dx * C + dy * Sn, -dx * Sn + dy * C]; }, weg = (q) => { if (q.k !== 't' && q.kind !== 'bush') return false; const l = lok(q); return Math.abs(l[0]) < 66 && l[1] > -112 && l[1] < 40; };
      M.statics.filter(weg).forEach((q) => { for (let j = ((q.y - 9) / 4) | 0; j <= (q.y + 9) / 4; j++) for (let i = ((q.x - 9) / 4) | 0; i <= (q.x + 9) / 4; i++) { const k = j * M.rasterW + i; if ((M.raster[k] === 1 || M.raster[k] === 2) && Math.hypot(i * 4 + 2 - q.x, j * 4 + 2 - q.y) <= (q.k === 't' ? 4.4 : 5)) M.raster[k] = 0; } }); M.statics = M.statics.filter((q) => !weg(q));
      M.gebouwen.push(o); B.blok(o.x, o.z, o.a, -o.w / 2 - 1, -o.d - 1, o.w / 2 + 1, 2, 2); M.blds.push({ x: o.x, y: o.z, a: o.a, w: o.w, d: o.d, poi: null }); M.vlakken.push({ soort: 'voor', x: o.x, z: o.z, a: o.a, x0: -48, x1: 48, z0: 0, z1: 34 });
      const d = B.lok(o, 0, 14), r = B.lok(o, 30, 17); M.pois.o13 = { x: d[0], y: d[1] }; M.pois.rinus = { x: r[0], y: r[1] }; }
    /* [NIEUW] ijsbaan tussen de gracht en de rand, net boven de weg naar Eindje. Staat als laatste, zodat de rest van de stad blijft zoals hij was; alleen de bomen en struiken op deze plek gaan weg. */
    { const C = M.ijs = { x0: 115.4 * T, x1: 124.6 * T, y0: 14 * T, y1: 32 * T, r: 30 }; C.x = (C.x0 + C.x1) / 2; C.y = (C.y0 + C.y1) / 2; C.g0 = C.y0 + 26; C.g1 = C.y1 - 26; C.vx = C.x - 36; C.vy = C.y - 24; C.poort = { x: C.x, y: C.y1 + 5 }; C.tribune = { x0: C.x1 + 10, y0: C.y - 90, y1: C.y + 90 }; C.mast = [[C.x0 - 10, C.y - 84], [C.x0 - 10, C.y + 84], [C.x1 + 6, C.y - 104], [C.x1 + 6, C.y + 104]];
      const weg = (q) => q.x > C.x0 - 26 && q.x < C.x1 + 40 && q.y > C.y0 - 22 && q.y < C.y1 + 46 && (q.k === 't' || q.kind === 'bush'); M.statics.filter(weg).forEach((q) => { const r = 9; for (let j = ((q.y - r) / 4) | 0; j <= (q.y + r) / 4; j++) for (let i = ((q.x - r) / 4) | 0; i <= (q.x + r) / 4; i++) { const k = j * M.rasterW + i; if (M.raster[k] === 1 || M.raster[k] === 2) if (Math.hypot(i * 4 + 2 - q.x, j * 4 + 2 - q.y) <= (q.k === 't' ? 4.4 : 5)) M.raster[k] = 0; } }); M.statics = M.statics.filter((q) => !weg(q));
      /* boarding als losse stukken, met een opening bij de poort (zuid) en een aan de kant van de gracht (west) */
      const W = C.wand = [], r = C.r, lijn = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 30); for (let i = 0; i < n; i++) W.push([a + (c - a) * i / n, b + (d - b) * i / n, a + (c - a) * (i + 1) / n, b + (d - b) * (i + 1) / n]); }, hoek = (x, y, a) => { for (let i = 0; i < 5; i++) { const p = a + i / 5 * PI / 2, q = a + (i + 1) / 5 * PI / 2; W.push([x + Math.cos(p) * r, y + Math.sin(p) * r, x + Math.cos(q) * r, y + Math.sin(q) * r]); } };
      lijn(C.x0 + r, C.y0, C.x1 - r, C.y0); hoek(C.x1 - r, C.y0 + r, -PI / 2); lijn(C.x1, C.y0 + r, C.x1, C.y1 - r); hoek(C.x1 - r, C.y1 - r, 0); lijn(C.x1 - r, C.y1, C.x + 16, C.y1); lijn(C.x - 16, C.y1, C.x0 + r, C.y1); hoek(C.x0 + r, C.y1 - r, PI / 2); lijn(C.x0, C.y1 - r, C.x0, C.y - 20); lijn(C.x0, C.y - 50, C.x0, C.y0 + r); hoek(C.x0 + r, C.y0 + r, PI);
      W.forEach((w) => { const l = Math.hypot(w[2] - w[0], w[3] - w[1]); B.blok(w[0], w[1], Math.atan2(w[3] - w[1], w[2] - w[0]), -1, -2.1, l + 1, 2.1, 1); });
      for (const g of [C.g0, C.g1]) { const s = g === C.g0 ? -1 : 1; B.blok(C.x, g, 0, -12, s < 0 ? -10 : 6, 12, s < 0 ? -6 : 10, 1); for (const k of [-12, 12]) B.blok(C.x + k, g, 0, -2, s < 0 ? -10 : 0, 2, s < 0 ? 0 : 10, 1); }
      B.blok(C.tribune.x0, 0, 0, 0, C.tribune.y0, 21, C.tribune.y1, 1); for (const q of C.mast) B.rond(q[0], q[1], 2.4, 1); for (const s of [-1, 1]) B.rond(C.poort.x + s * 18, C.poort.y, 2.4, 1);
      M.zones.push({ soort: 'ijs', p: [[C.x0 + 9, C.y0 + 9], [C.x, C.y0], [C.x1 - 9, C.y0 + 9], [C.x1, C.y], [C.x1 - 9, C.y1 - 9], [C.x, C.y1], [C.x0 + 9, C.y1 - 9], [C.x0, C.y]] }); (M.paden = M.paden || []).push({ w: 26, p: [[C.x / T, 32.3], [C.x / T + 0.5, 33.4], [C.x / T + 2.4, 34.6], [C.x / T + 5, 35.9]] }); B.prop('ijsbaan', C.x, C.y, 0, 0); }
  };
})();
