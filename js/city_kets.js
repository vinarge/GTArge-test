/* GTArge - De Kets (F3a): alle gegevens van de stad. Maten in tegels (1 tegel = 16). De bouwer staat in roads.js. */
(function () {
  'use strict';
  const GT = window.GT, T = 16, PI = Math.PI, OUD = GT.CITIES.kets;
  const extra = { home: { rang: 9 }, garagebox: { rang: 8, b: 58, diep: 40 }, gerrie: { rang: 8 }, smitje: { rang: 7, b: 84 }, bios: { rang: 6, b: 96, diep: 74 }, hospital: { rang: 5, b: 150, diep: 78, soort: 'ziekenhuis' }, police: { rang: 5, b: 138, diep: 72, soort: 'politie' }, frietkot: { rang: 7, b: 82, diep: 60, soort: 'eettent', deur: 16 }, station: { rang: 4, b: 124, diep: 60 } };
  const D = GT.CITIES.kets = Object.assign({}, OUD, {
    w: 128, h: 96, vr: [], hr: [], fill: [], lanes: [], signs: [], townRand: null, seed: 101,
    roads: [
      [[0, 33], [8, 34], [22, 35], [46, 36]],
      [[90, 14], [76, 14], [63, 9], [54, 7.5], [47, 11], [46, 20], [46, 36], [48, 47], [47, 60], [46, 73]],
      [[8, 34], [5.5, 25], [6, 16], [12, 10.5], [28, 15], [46, 20], [62, 28], [76, 33], [89, 36]],
      [[48, 47], [57, 52], [66, 57], [77, 59], [89, 58]],
      [[66, 57], [61, 66], [55, 71.5], [46, 73], [34, 73], [25, 67], [20.5, 51], [22, 35]],
      [[86, 0], [87, 6], [90, 14], [89, 36], [87, 47], [89, 58], [92, 72], [91, 84], [84, 88.5], [72, 87.5], [57, 82], [46, 73]],
      [[76, 33], [73, 46], [66, 57]],
    ],
    zebra: ['46,36', '48,47', '76,33', '66,57', '46,73', '89,36'],
    zones: [
      { soort: 'park', p: [[2, 46], [10, 41], [16.5, 43], [17.5, 52], [20.5, 66], [14, 79], [2, 80]] },
      { soort: 'zand', p: [[96, 47], [110, 44], [125, 46], [126, 70], [124, 91], [110, 92], [98, 90], [96.5, 78], [94.5, 62]] },
      { soort: 'parkeer', recht: true, p: [[28.5, 75.3], [44, 75.3], [44, 85.5], [28.5, 85.5]] },
      { soort: 'akker', p: [[96, 6], [112, 4], [124, 8], [124, 34], [110, 38], [98, 34]] },
    ],
    water: [[[101, 63], [107, 60.5], [114, 64], [115, 71], [108, 75], [101, 72]]],
    exits: [{ side: 'n', to: 'tilly', label: 'TILLY' }],
    arrive: { tilly: [85.4, 3], start: null },
    ankers: { home: [32, 73], garagebox: [41, 73], frietkot: [57, 52], kapper: [52, 49], smitje: [60, 27], bios: [68, 30], hospital: [53, 24], gym: [32, 35.5], wapens: [78, 59], crackschuur: [85, 58.5], kleren: [71, 58], casino: [80, 34], station: [84, 35], police: [14, 34.5], spray: [66, 10], arge: [77, 14], gerrie: [27, 69] },
    free: { park: [10, 60], zand: [106, 53], garage: [36, 80], ijsco: [54, 24], hangplek: [8.5, 54] },
    huizen: { gat: 0.1, muur: ['#ecdcb6', '#f0e4b8', '#d8e4ec', '#e4cfc8', '#cfe0cc', '#f0d8c0', '#d9a58c'], dak: ['#8a5a3a', '#a85a3a', '#5a5f6a', '#7a4a3a', '#6a5a4a', '#8a3a3a'] },
    doners: [[4, 12], [31, 8], [57, 15], [112, 21], [120, 40], [122, 84], [70, 73], [8, 76], [34, 44], [77, 93]],
  });
  D.pois = OUD.pois.map((p) => Object.assign({}, p, extra[p.id] || {}));
  D.id = 'kets';
  D.pois.push({ id: 'snooker', w: 6, h: 4, kind: 'shop', sign: 'HET SNOOKER' /* [NIEUW] */, signCol: '#ffe13c', awning: '#1f6b45', wall: '#8a4a3a', roof: '#2a2430', b: 88, diep: 58, rang: -5 }); D.ankers.snooker = [33.5, 41.5];

  /* oprit naast een gebouw: strook tegels van de gevel tot de stoep; geeft de parkeerplek terug */
  function oprit(B, o, kant, diep) {
    const x = kant * (o.w / 2 + 15), p = B.lok(o, x, -diep), q = B.lok(o, x, 0), uit = o.uit - 36; if (B.inGeb(p[0], p[1], 12) || B.inGeb(q[0], q[1], 12)) return null;
    B.M.vlakken.push({ soort: 'oprit', x: o.x, z: o.z, a: o.a, x0: x - 10, x1: x + 10, z0: -diep - 14, z1: uit + 1 }); return { x: p[0], y: p[1], ang: o.a + PI / 2 };
  }
  D.naPoi = function (B, o) {
    const M = B.M, id = o.id, uit = o.uit - 36, pr = (k, dx, dz, a, r, e) => { const p = B.lok(o, dx, dz); return B.prop(k, p[0], p[1], o.a + (a || 0), r, e); };
    M.vlakken.push({ soort: o.soort === 'huis' ? 'pad' : 'voor', x: o.x, z: o.z, a: o.a, x0: o.soort === 'huis' ? o.deur - 5 : -o.w / 2 - 3, x1: o.soort === 'huis' ? o.deur + 5 : o.w / 2 + 3, z0: 0, z1: uit + 1 });
    if (id === 'home') {
      const p = oprit(B, o, 1, 6); if (p) { M.plek['hatch@home'] = p; B.houVrij(p.x, p.y, 24); }
      for (const s of [-1, 1]) pr('fence', s * 27, uit - 3, 0, 0, { n: 6 }), B.blok(...B.lok(o, s * 27, uit - 3), o.a, -12, -2, 12, 2, 1); pr('mailbox', 11, uit - 3, 0, 2.4);
    }
    if (id === 'gerrie') { pr('gnome', 24, 13, -0.3, 2); pr('mailbox', 11, uit - 3, 0, 2.4); }
    if (id === 'garagebox') { const p = B.lok(o, 0, 27); M.plek['uit@garagebox'] = { x: p[0], y: p[1], ang: o.a + PI / 2 }; B.houVrij(p[0], p[1], 24); }
    if (id === 'smitje') {   // droge fontein recht tegenover Café Smitje, op een eigen pleintje
      const q = o.q.p, s = -o.s, fx = q[0] + q[2] * s * 76, fz = q[1] + q[3] * s * 76; M.pois.fountain = { x: fx, y: fz }; B.houVrij(fx, fz, 46);
      const c = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; c.push([fx + Math.cos(a) * 42, fz + Math.sin(a) * 42]); } M.zones.push({ soort: 'plein', p: c, los: true }); M.vlakken.push({ soort: 'pleinpad', x: q[0], z: q[1], a: o.a, x0: -14, x1: 14, z0: 35, z1: 44 });
      B.prop('fountain', fx, fz, o.a, 0); B.rond(fx, fz, 23, 1); B.rond(fx, fz, 11, 2); for (const k of [0.9, 2.24]) { const a = o.a + k; B.prop('bench', fx + Math.cos(a) * 34, fz + Math.sin(a) * 34, a + PI / 2, 5); }
    }
  };
  /* na de vaste plekken: de buurman van Gerrie en de plekken voor zijn auto's */
  D.naPois = function (B) {
    const M = B.M, g = M.gebouwen.find((o) => o.id === 'gerrie'); if (!g) return;
    let best = null; for (const k of [1, -1]) for (const s of [104, 112, 120, 130, 144, 160]) { const q = B.kand.filter((c) => c.e === g.q.e || Math.hypot(c.p[0] - g.q.p[0], c.p[1] - g.q.p[1]) < 220).map((c) => [Math.abs(Math.hypot(c.p[0] - g.q.p[0], c.p[1] - g.q.p[1]) - s), c]).filter((c) => (c[1].p[0] - g.q.p[0]) * k > 0).sort((a, b) => a[0] - b[0])[0]; if (!q || q[0] > 8 || best) continue; for (const sd of [g.s, -g.s]) { const o = Object.assign(B.gevel(q[1].p, sd, 64), { w: 70, d: 46, soort: 'huis', uit: 64, buur: true, laag: q[1].p[3] * sd > 0.45, key: { wall: '#d9a58c', roof: '#5a5f6a', doorCol: '#2f7a5a', shutters: '#3a5f7a' } }); if (!best && B.past(o, 10)) best = o; } }
    if (best) { B.zet(best); best.dx = 0; M.buur = best; const uit = best.uit - 36; M.vlakken.push({ soort: 'pad', x: best.x, z: best.z, a: best.a, x0: -5, x1: 5, z0: 0, z1: uit + 1 }); }
    // de oranje sportwagen op zijn oprit; de camper staat bij Gerrie pal voor het raam
    const zoek = (o, d) => { for (const k of [1, -1]) { const x = k * (o.w / 2 + 15), p = B.lok(o, x, -d), v = B.lok(o, x, 16); if (B.vrij(p[0], p[1], 6) && !B.inGeb(p[0], p[1], 11) && !B.inGeb(v[0], v[1], 11)) { const q = oprit(B, o, k, d); if (q) { B.houVrij(q.x, q.y, 24); return q; } } } return null; };
    if (best) { const p = zoek(best, 2); if (p) M.plek['sport@gerrie'] = p; }
    { const p = B.lok(g, -25, 13); M.plek['van@gerrie'] = { x: p[0], y: p[1], ang: g.a }; B.houVrij(p[0], p[1], 18); }
  };
  D.naHuis = function (B, o, q) {
    const M = B.M, rnd = B.rnd, uit = o.uit - 36, pr = (k, dx, dz, a, r, e) => { const p = B.lok(o, dx, dz); if (r && (!B.kan(p[0], p[1], r + 1) || M.road(p[0], p[1]) < 1)) return null; return B.prop(k, p[0], p[1], o.a + (a || 0), r, e); };
    M.vlakken.push({ soort: 'pad', x: o.x, z: o.z, a: o.a, x0: o.dx - 5, x1: o.dx + 5, z0: 0, z1: uit + 1 });
    { const q = pr('mailbox', o.dx + 11, uit - 3, 0, 2.4); if (q) B.rond(q.x, q.y, 5, 1); }
    if (rnd() > 0.55) { const k = rnd() > 0.5 ? 1 : -1, x = k * (o.w / 2 + 15), p = B.lok(o, x, -4), v = B.lok(o, x, 14); if (B.vrij(p[0], p[1], 16) && M.road(p[0], p[1]) > 12 && !B.inGeb(p[0], p[1], 14) && !B.inGeb(v[0], v[1], 12) && !B.nat(p[0], p[1], 14) && !M.zoneOp(p[0], p[1])) { const z = oprit(B, o, k, 4); if (z) { B.houVrij(z.x, z.y, 24); if (rnd() > 0.3) { const c = B.pk(['hatch', 'sedan', 'hatch']); M.parked.push({ type: c, color: B.pk(GT.CARS[c].cols), x: z.x, y: z.y, ang: z.ang + (rnd() > 0.5 ? PI : 0) }); } } } }
    if (rnd() > 0.5) { const s = o.dx > 0 ? -1 : 1; const p = B.lok(o, s * 25, uit - 3); if (B.kan(p[0], p[1], 6)) { B.prop('fence', p[0], p[1], o.a, 0, { n: 6 }); B.blok(p[0], p[1], o.a, -12, -2, 12, 2, 1); } }
    if (rnd() > 0.45) pr('flowers', (o.dx > 0 ? -1 : 1) * (o.w / 2 - 14), 5, 0, 0); if (rnd() > 0.5) pr('bush', o.w / 2 - 6, 8, 0, 4, { s: 0.9 }); if (rnd() > 0.5) pr('bush', -o.w / 2 + 5, 8, 0, 4, { s: 0.8 }); if (rnd() > 0.9) pr('gnome', -20, 14, 0.2, 2);
  };
  D.extra = function (B) {
    const M = B.M, rnd = B.rnd, rr = B.rr, W = M.pw, H = M.ph, P = (k, x, y, a, r, e) => B.prop(k, x * T, y * T, a || 0, r, e);
    /* park: slingerpaden, bankjes, de hangplek en de tractor van boer Wim */
    M.paden = [{ w: 13, p: [[17.8, 47], [13, 50], [10, 60], [12, 70], [21.5, 66]] }, { w: 13, p: [[10, 60], [5.5, 56], [6, 47], [9, 37]] }];
    P('bench', 12.6, 57.6, PI * 0.45, 7); P('bench', 7.4, 61.8, -PI * 0.55, 7); P('bin', 12.4, 60.4, 0, 3.4); P('picnic', 14.4, 64.5, 0.3, 9);
    P('bench', 6.4, 52, 0.4, 7); P('bench', 10.4, 51.6, -0.5, 7); P('bin', 8.4, 51, 0, 3.4); B.houVrij(8.5 * T, 54 * T, 34); B.houVrij(10 * T, 60 * T, 30);
    { const p = [14.2 * T, 54.6 * T]; M.plek['tractor@park'] = { x: p[0], y: p[1], ang: -0.5 }; B.houVrij(p[0], p[1], 26); }
    /* zandvlakte: tenten, parasols, het bord TE HUUR */
    const zand = [['tent', 113, 51, 0.2, 17], ['tent', 119, 57, -0.4, 17], ['tent', 117, 81, 0.5, 17], ['parasol', 100.5, 57.5, 0, 3], ['parasol', 118.5, 66, 0, 3], ['parasol', 104, 78.5, 0, 3], ['picnic', 109, 81, 0.3, 9], ['palm', 98.8, 66.8, 0, 3], ['palm', 117.4, 71.5, 1, 3], ['palm', 111.5, 77.2, 2, 3], ['palm', 121.5, 48.5, 2.6, 3], ['palm', 100.4, 84, 4, 3], ['palm', 122, 76, 5, 3], ['palmpot', 112, 54.5, 0, 4], ['tesign', 97.8, 52.5, 0, 0]];
    zand.forEach((q) => { P(q[0], q[1], q[2], q[3], q[4]); B.houVrij(q[1] * T, q[2] * T, 20); }); B.blok(97.8 * T, 52.5 * T, 0, -15, -2, 15, 2, 1); B.houVrij(106 * T, 53 * T, 60);
    /* reclamebord langs de weg bij Gekke Ahmet */
    { const f = M.gebouwen.find((o) => o.id === 'frietkot'); let z = null; for (const q of B.kand.slice().sort((a, b) => Math.hypot(a.p[0] - f.x - 150, a.p[1] - f.z - 60) - Math.hypot(b.p[0] - f.x - 150, b.p[1] - f.z - 60))) { const s = q.p[3] < 0 ? 1 : -1, o = Object.assign(B.gevel(q.p, s, 50), { w: 44, d: 8 }); if (q.vrij && B.past(o, 8)) { z = o; break; } } if (z) { B.prop('billboard', z.x, z.z, z.a, 0); B.blok(z.x, z.z, z.a, -20, -3, 20, 3, 1); B.houVrij(z.x, z.z, 26); } }
    /* parkeerplaats: vakken en auto's; de inrit blijft vrij */
    for (const rij of [[77.9, 1], [83.2, -1]]) for (let i = 0; i < 8; i++) { const x = (30 + i * 1.75) * T; if (rnd() > 0.55) { const c = B.pk(['hatch', 'sedan', 'van', 'hatch', 'sport']); M.parked.push({ type: c, color: B.pk(GT.CARS[c].cols), x, y: rij[0] * T, ang: rij[1] * PI / 2 }); } }
    M.plek['van@gerrie'] = { x: 40.5 * T, y: 77.9 * T, ang: PI / 2 };   // [NIEUW] de kapotte camper staat in een vrij vak op de parkeerplaats, recht voor het raam van Gerrie: met de trekker aan twee kanten bereikbaar
    M.vakken = [{ x0: 29.12, n: 8, st: 1.75, y0: 76.6, y1: 79.2 }, { x0: 29.12, n: 8, st: 1.75, y0: 82, y1: 84.6 }];
    /* de weg naar het westen loopt dood op een oude afzetting */
    { const n = M.net.nodes.find((q) => q.dood && q.x < 20); for (let i = -1; i <= 1; i++) P('hek', 2.1, n.y / T + i * 1.55, PI / 2, 0); B.blok(2.1 * T, n.y, PI / 2, -40, -3, 40, 3, 2); }
    /* borden: plaatsnaam aan een paal op de stoep, stekend boven de weg; blauwe wegwijzers op de stoep */
    const bord = (kind, x, y, items, kant) => { const c = M.net.dichtbij(x * T, y * T)[0][1], e = c.e; let b = e.pts[0], bd = 1e9; e.pts.forEach((p) => { const d = Math.hypot(p[0] - x * T, p[1] - y * T); if (d < bd) { bd = d; b = p; } }); for (const s of kant ? [kant, -kant] : [1, -1]) for (const uit of [32.6]) { const X = b[0] + b[2] * s * uit, Y = b[1] + b[3] * s * uit; if (M.hit(X, Y) || Math.abs(M.road(X, Y) + 3.4) > 2) continue; B.prop(kind, X, Y, 0, 2.2, { items, rx: -b[2] * s, rz: -b[3] * s }); return true; } return false; };
    bord('townsign', 88.4, 9.5, [{ t: 'DE KETS' }], 1); bord('townsign', 13, 34.4, [{ t: 'DE KETS' }], 1); bord('townsign', 90.8, 68, [{ t: 'DE KETS' }], 1);
    bord('dirsign', 46.5, 40, [{ t: 'TILLY', a: 'u' }, { t: 'EINDJE', a: 'u' }], -1); bord('dirsign', 88, 43, [{ t: 'TILLY', a: 'u' }, { t: 'EINDJE', a: 'u' }], 1); bord('dirsign', 20.8, 54, [{ t: 'TILLY', a: 'u' }], -1);
    /* bomen en struiken */
    let n = 0; for (let i = 0; i < 900 && n < 34; i++) { const x = rr(3, 20) * T, y = rr(42, 79) * T; if (M.zoneOp(x, y) === 'park' && !M.paden.some((p) => p.p.some((q, j) => j && (() => { const a = p.p[j - 1], vx = q[0] - a[0], vy = q[1] - a[1], t = GT.clamp(((x / T - a[0]) * vx + (y / T - a[1]) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(a[0] + vx * t - x / T, a[1] + vy * t - y / T) < 1.6; })())) && B.boom(x, y, rr(0.9, 1.25), rnd() > 0.85 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    n = 0; for (let i = 0; i < 2600 && n < 120; i++) { const x = rr(20, W - 20), y = rr(20, H - 20), z = M.zoneOp(x, y); if (z) continue; if (B.boom(x, y, rr(0.8, 1.2), rnd() > 0.9 ? 2 : rnd() > 0.5 ? 1 : 0)) n++; }
    n = 0; for (let i = 0; i < 900 && n < 70; i++) { const x = rr(24, W - 24), y = rr(24, H - 24), z = M.zoneOp(x, y); if ((z && z !== 'park') || M.road(x, y) < 6 || !B.kan(x, y, 5) || B.inGeb(x, y, 5, 26)) continue; B.prop('bush', x, y, 0, 4.2, { s: rr(0.7, 1.2) }); n++; }
    // hooibalen op de akker
    [[102, 29.5], [109, 26.5], [119, 25.5], [105, 34], [115, 31.5]].forEach((q) => P('baal', q[0], q[1], rr(0, 3), 9));
    /* voetbalclub Berndijk: veld en kantine aan de rand van het dorp; de akker loopt ten zuiden ervan door. Staat bewust als laatste, zodat de rest van het dorp blijft zoals het was. */
    { const C = M.club = { x0: 102 * T, x1: 124 * T, y0: 5 * T, y1: 19.5 * T }, R4 = [[C.x0, C.y0], [C.x1, C.y0], [C.x1, C.y1], [C.x0, C.y1]].map((p) => [p[0] + (p[0] === C.x0 ? -14 : 14), p[1] + (p[1] === C.y0 ? -14 : 14)]); C.x = (C.x0 + C.x1) / 2; C.y = (C.y0 + C.y1) / 2;
      const ak = M.zones.findIndex((z) => z.soort === 'akker'); if (ak >= 0) M.zones[ak].p = M.zones[ak].p.map((q) => [q[0], Math.max(q[1], (22.6 + 0.5 * Math.sin(q[0] / 40)) * T)]).filter((q, i, L) => !i || Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) > 2);
      M.zones.push({ soort: 'veld', p: R4 });
      const o = { x: 99 * T, z: 12 * T, a: -PI / 2, w: 104, d: 50, soort: 'kantine', key: { roof: '#c8202c', wall: '#f3ead6' } }; M.gebouwen.push(o); B.blok(o.x, o.z, o.a, -o.w / 2 - 1, -o.d - 1, o.w / 2 + 1, 1, 2); M.blds.push({ x: o.x, y: o.z, a: o.a, w: o.w, d: o.d, poi: null }); C.k = { x: o.x + 21, y: o.z };
      M.paden.push({ w: 13, p: [[92.6, 17.6], [96, 17.4], [99.6, 16.6], [100.6, 13], [100.6, 8.4]] });
      B.prop('voetbalveld', C.x, C.y, 0, 0); for (const s of [-1, 1]) { const gx = s < 0 ? C.x0 : C.x1; B.blok(gx, C.y, 0, s < 0 ? -11 : 9, -24, s < 0 ? -9 : 11, 24, 1); for (const k of [-1, 1]) B.rond(gx, C.y + k * 24, 1.5, 1); }
      for (const q of [[100.2, 9.4], [100.3, 14.8]]) P('statafel', q[0], q[1], 0, 3.4); }
  };
  const bm = GT.buildMap;
  GT.buildMap = (id) => (GT.CITIES[id].roads ? GT.bouwStad(id, GT.CITIES[id]) : bm(id));
  const sa = GT.solidAt; GT.solidAt = (M, x, y) => (M.hit ? M.hit(x, y) : sa(M, x, y));
})();
