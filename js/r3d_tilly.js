/* GTArge - Tilly in 3D (F3b): stadspanden, de schouwburg, de oude fabriek, de gracht met kademuren en bruggen, en de spullen eromheen. Haakt in op r3d_stad.js. */
(function () {
  'use strict';
  const GT = window.GT, R = GT.r3d, hx = R.hx, mulc = R.mulc, mixc = R.mixc, PI = Math.PI, PI2 = PI * 2;
  R.tillyBouw = function (K) {
    const { M, G, rr, pick, rnd, litGeo, lamps, bord, Q, deur, snij } = K, GLAS = hx('#4f86a8'), GLAS2 = hx('#a9e0ee'), WIT = '#fbf6e8';
    const LIT = hx('#ffd27a');
    /* plat getekend raam: kozijn, glas, lichtstreep (weinig driehoeken, want er zijn er honderden) */
    function ruit(d, xf, x0, y0, x1, y1, z, fr, stijl) {
      const q = Q(d, xf); q(x0 - 0.8, y0 - 0.9, x1 + 0.8, y1 + 0.8, z + 0.05, fr || WIT); d.at(...xf); d.quad([x0, y0, z + 0.12], [x1, y0, z + 0.12], [x1, y1, z + 0.12], [x0, y1, z + 0.12], GLAS); const w = x1 - x0, h = y1 - y0; d.quad([x0 + w * 0.1, y0, z + 0.16], [x0 + w * 0.32, y0, z + 0.16], [x0 + w * 0.74, y1, z + 0.16], [x0 + w * 0.52, y1, z + 0.16], GLAS2);
      if (stijl) q((x0 + x1) / 2 - 0.35, y0, (x0 + x1) / 2 + 0.35, y1, z + 0.2, fr || WIT); if (rnd() > 0.45) { litGeo.at(...xf); litGeo.quad([x0, y0, z + 0.24], [x1, y0, z + 0.24], [x1, y1, z + 0.24], [x0, y1, z + 0.24], LIT); } void h;
    }
    const VH = 15;
    /* rijtje smalle gevels: trapgevel, puntgevel, klokgevel of lijstgevel; of een portiekflat met balkons */
    function pand(b) {
      const xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = b.w / 2, D = b.d, k = b.key, bk = [xf[0] + Math.sin(xf[3]) * D, 0, xf[2] - Math.cos(xf[3]) * D, xf[3] + PI];
      if (k.flat) {
        const v = b.laag ? 2 : k.v, H = 4 + v * VH, muur = hx(k.wall), ac = hx(k.accent), q = Q(d, xf), n = Math.max(2, Math.round(b.w / 21)), st = b.w / n; g.at(...xf); g.bevel(-W, 0, -D, W, H, 0, 0.8, muur); g.at(...xf); g.bevel(-W - 1.4, H - 0.6, -D - 1.4, W + 1.4, H + 2.4, 1.4, 0.7, k.roof, { top: mixc(hx(k.roof), [1, 0.9, 0.8], 0.3), bottom: true }); g.at(...xf); g.box(-W * 0.4, H + 2.2, -D * 0.7, -W * 0.4 + 15, H + 10, -D * 0.7 + 13, '#a8a39c');
        q(-W, 0, W, 3, 0.04, mulc(muur, 0.6)); for (let f = 0; f < v; f++) for (let i = 0; i < n; i++) { const x = -W + (i + 0.5) * st, y = 7.4 + f * VH; if (f === 0 && i % 2 === 0) { q(x - 5, 0.4, x + 5, 16, 0.08, WIT); q(x - 4, 0.6, x + 4, 15.2, 0.14, k.accent); q(x - 2.6, 8, x + 2.6, 13.6, 0.18, '#4f86a8'); continue; } ruit(d, xf, x - st * 0.33, y, x + st * 0.33, y + 8, 0, WIT, true); if (f > 0) { s.at(...xf); s.box(x - st * 0.42, y - 3.4, 0, x + st * 0.42, y - 2.4, 5, '#d8d2c6'); s.at(...xf); s.box(x - st * 0.42, y - 2.4, 4.3, x + st * 0.42, y + 2, 5, ac); } }
        for (let f = 0; f < v; f++) for (let i = 0; i < n; i++) ruit(d, bk, -W + (i + 0.5) * st - 4.4, 8 + f * VH, -W + (i + 0.5) * st + 4.4, 15 + f * VH, 0, WIT); return;
      }
      const n = Math.max(2, Math.round(b.w / 27)), st = b.w / n;
      for (let i = 0; i < n; i++) {
        const x0 = -W + i * st, x1 = x0 + st, m = (x0 + x1) / 2, u = k.u[i % k.u.length], v = b.laag ? 1 + (u.v % 2) : 2 + (u.v % 3), H = 4 + v * VH, muur = hx(u.wall), dak = hx(u.roof), q = Q(d, xf), t = b.laag ? 3 : u.t, lijst = '#f3ead4';
        const zi = i % 2 ? 0 : 0.35;   // gevels om en om iets naar voren: duidelijke naden
        g.at(...xf); g.box(x0 - (i ? (i % 2 ? -0.12 : 0.12) : 0), 0, -D, x1 + (i < n - 1 ? (i % 2 ? -0.12 : 0.12) : 0), H, zi, muur);   // om en om iets breder en smaller: buren grijpen in elkaar zonder dat hun vlakken samenvallen
        if (t < 3) {   // spitse gevel aan de straat, zadeldak haaks erachter
          const top = H + 13, F = t === 0 ? [[x0, H], [x1, H], [x1, H + 3], [x1 - st * 0.13, H + 3], [x1 - st * 0.13, H + 6.6], [x1 - st * 0.27, H + 6.6], [x1 - st * 0.27, H + 10.2], [x1 - st * 0.39, H + 10.2], [x1 - st * 0.39, H + 14], [x0 + st * 0.39, H + 14], [x0 + st * 0.39, H + 10.2], [x0 + st * 0.27, H + 10.2], [x0 + st * 0.27, H + 6.6], [x0 + st * 0.13, H + 6.6], [x0 + st * 0.13, H + 3], [x0, H + 3]] : t === 1 ? [[x0, H], [x1, H], [m, top + 1]] : [[x0, H], [x1, H], [x1 - st * 0.1, H + 3.4], [x1 - st * 0.24, H + 5.4], [x1 - st * 0.27, H + 10], [m + st * 0.12, H + 13.6], [m, H + 14.4], [m - st * 0.12, H + 13.6], [x0 + st * 0.27, H + 10], [x0 + st * 0.24, H + 5.4], [x0 + st * 0.1, H + 3.4]];
          snij(g, xf, F, zi - 2, zi + 0.02, u.wall); g.at(...xf); g.quad([x0, H, -1.8], [m, H + 11.6, -1.8], [m, H + 11.6, -D], [x0, H, -D], dak); g.quad([m, H + 11.6, -1.8], [x1, H, -1.8], [x1, H, -D], [m, H + 11.6, -D], dak); g.tri([x1, H, -D], [x0, H, -D], [m, H + 11.6, -D], muur);
          ruit(d, xf, m - 2.4, H + 2.4, m + 2.4, H + 7.6, zi, lijst); q(x0, H - 0.6, x1, H + 0.6, zi + 0.06, lijst);
        } else {   // rechte kroonlijst met een schuin dak
          g.at(...xf); g.box(x0 - 0.16, H, -D - 0.16, x1 + 0.16, H + 1.8, 1.7, lijst); const nz = -D * 0.46, ny = H + (b.laag ? 9.6 : 13), y0 = H + 1.8, e = 2.2, za = hx(muur); g.at(...xf); g.quad([x0, y0, 1], [x1, y0, 1], [x1, ny, nz], [x0, ny, nz], dak); g.quad([x0, ny, nz], [x1, ny, nz], [x1, y0 - 0.8, -D - e], [x0, y0 - 0.8, -D - e], mulc(dak, 0.9)); [[x0, 1], [x1, 0]].forEach((r) => { const P = [[r[0], H, -D], [r[0], H, 1], [r[0], y0, 1], [r[0], ny, nz], [r[0], y0 - 0.8, -D]]; for (let k = 1; k < 4; k++) r[1] ? g.tri(P[0], P[k], P[k + 1], za) : g.tri(P[0], P[k + 1], P[k], za); });   // zadeldak met de nok langs de straat
          { const zd = -D * 0.86, yd = y0 + (ny - y0) * 0.14; if (u.v % 3) { s.at(...xf); s.box(m - 5, yd - 1, zd, m + 5, yd + 6.6, nz - 4, u.wall); s.at(...xf); s.box(m - 5.8, yd + 6.6, zd - 0.9, m + 5.8, yd + 7.6, nz - 3, mixc(dak, [1, 0.9, 0.85], 0.16)); ruit(d, [xf[0] + Math.sin(xf[3]) * -zd, 0, xf[2] - Math.cos(xf[3]) * -zd, xf[3] + PI], -m - 3.6, yd + 0.8, -m + 3.6, yd + 5.6, 0, lijst, true); } }
          if (u.v & 1) { s.at(...xf); s.box(m - 3.6, H + 3.4, -8, m + 3.6, H + 10.6, -0.6, lijst); ruit(d, xf, m - 2.4, H + 4.6, m + 2.4, H + 9.4, -0.6, lijst); }
        }
        if ((i + u.v) % 3 === 0) { s.at(...xf); s.box(x1 - 6, H + 4, -D * 0.6, x1 - 2, H + 19, -D * 0.6 + 5, '#8f4a3c'); s.at(...xf); s.box(x1 - 6.6, H + 19, -D * 0.6 - 0.6, x1 - 1.4, H + 20.4, -D * 0.6 + 5.6, '#d9cdb8'); }
        q(x0, 0, x1, 2.8, zi + 0.05, mulc(muur, 0.58));
        const dl = u.v & 1 ? x0 + 7 : x1 - 7, rl = u.v & 1 ? x1 - 7 : x0 + 7; q(dl - 4.6, 0.3, dl + 4.6, 17, zi + 0.08, lijst); q(dl - 3.7, 0.5, dl + 3.7, 13, zi + 0.14, u.deur); q(dl - 3.7, 13.8, dl + 3.7, 16.2, zi + 0.14, '#4f86a8'); q(dl + 2, 6.2, dl + 2.8, 7.4, zi + 0.18, '#ffce3a'); ruit(d, xf, rl - 4.6, 5.4, rl + 4.6, 15.4, zi, lijst, true);
        for (let f = 1; f < v; f++) for (const x of [m - st * 0.24, m + st * 0.24]) ruit(d, xf, x - 3.3, 7 + f * VH, x + 3.3, 15.2 + f * VH, zi, lijst);
        for (let f = 0; f < v; f++) for (const x of f || st < 22 ? [-m] : [-m - 5.6]) ruit(d, bk, x - 4, 7.6 + f * VH, x + 4, 14.6 + f * VH, 0, lijst);
        if (st >= 22) { const r = Q(d, bk); r(-m + 3.2, 0.3, -m + 11, 15.6, 0.08, lijst); r(-m + 4, 0.5, -m + 10.2, 14.8, 0.14, u.deur); r(-m + 5.2, 8.6, -m + 9, 13.4, 0.18, '#4f86a8'); }
      }
    }
    /* de Schouwburg: zuilen, trap, twee maskers op het dak */
    function schouwburg(b) {
      const xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = b.w / 2, D = b.d, k = b.key, H = 48, q = Q(d, xf), o = { xf, s, d };
      g.at(...xf); g.bevel(-W, 0, -D, W, H, 0, 1.2, k.wall); g.at(...xf); g.bevel(-W - 2, H - 1, -D - 2, W + 2, H + 3.4, 2.4, 1, k.roof, { top: mixc(hx(k.roof), [1, 0.8, 0.7], 0.3), bottom: true }); g.at(...xf); g.bevel(-W * 0.55, H + 3, -D * 0.92, W * 0.55, H + 20, -D * 0.4, 1.2, mulc(hx(k.wall), 0.86)); q(-W, 0, W, 4, 0.05, mulc(hx(k.wall), 0.6));
      for (const x of [-14, 0, 14]) deur(o, x, 0, '#e8b52a', true);
      M.daken.push({ x: xf[0], z: xf[2], c: Math.cos(xf[3]), s: Math.sin(xf[3]), x0: -32, x1: 32, z1: 13, h: 29 }); for (const x of [-28, -9.4, 9.4, 28]) { s.at(...xf); s.lathe(x, 10, [[2.6, 0], [2.6, 1.6], [1.9, 2.2], [1.7, 26.4], [2.7, 28], [2.7, 29]], 12, '#f3ead4'); } g.at(...xf); g.bevel(-32, 29, 0, 32, 32.4, 13, 0.6, '#f3ead4', { bottom: true }); snij(g, xf, [[-32, 32.4], [32, 32.4], [0, 43]], 9, 12.4, '#f3ead4');
      for (const x of [-W + 15, -W + 35, W - 35, W - 15]) { ruit(d, xf, x - 5, 9, x + 5, 22, 0, '#f3ead4', true); ruit(d, xf, x - 5, 28, x + 5, 41, 0, '#f3ead4', true); }
      bord(g, xf, k.sign, k.signCol, 0, H + 6, -3, 92, 8, '#2b2632', 3);
      const masker = (cx, blij, c) => { const y = H + 34, P = []; for (let i = 0; i <= 16; i++) { const a = PI + i / 16 * PI; P.push([cx + Math.cos(a) * 11, y + Math.sin(a) * 15]); } P.push([cx + 11, y + 8], [cx, y + 10.4], [cx - 11, y + 8]); const oog = (x) => [[x - 2.8, y + 1.2], [x + 2.8, y + 1.2], [x + 2, y + 3.8], [x - 2, y + 3.8]], md = []; for (let i = 0; i <= 8; i++) { const t = -1 + i / 4; md.push([cx + t * 6, y - 6 + (blij ? t * t * 3.4 : -t * t * 3.4)]); } for (let i = 8; i >= 0; i--) { const t = -1 + i / 4; md.push([cx + t * 6, y - 6 + (blij ? t * t * 3.4 - 3.6 * (1 - t * t) - 0.4 : -t * t * 3.4 + 3.6 * (1 - t * t) + 0.4)]); } snij(g, xf, P, -D * 0.4, -D * 0.4 + 3, c, [oog(cx - 4.6), oog(cx + 4.6), md]); s.at(...xf); s.box(cx - 1, H + 19, -D * 0.4 + 0.6, cx + 1, y - 13, -D * 0.4 + 2, '#5b5666'); };
      masker(-W * 0.42, true, '#ffce3a'); masker(-W * 0.42 + 28, false, '#fffaf0'); lamps.push([b.x - Math.sin(b.a) * 14, 14, b.z + Math.cos(b.a) * 14, 1.8]);
    }
    /* de oude textielfabriek: zaagtanddaken, twee schoorstenen, roldeur, kapotte ruiten */
    function fabriek(b) {
      const xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = b.w / 2, D = b.d, H = 34, muur = hx(b.key.wall), q = Q(d, xf), n = 5, st = b.w / n, bk = [b.x, 0, b.z - D, PI];
      g.at(...xf); g.box(-W, 0, -D, W, H, 0, muur); q(-W, 0, W, 4, 0.05, mulc(muur, 0.6)); for (let i = 0; i < n; i++) { const a = -W + i * st, e = a + st; g.at(...xf); g.quad([a, H, 0], [a, H + 17, 0], [a, H + 17, -D], [a, H, -D], '#8fb4bc'); g.quad([a, H + 17, 0], [e, H, 0], [e, H, -D], [a, H + 17, -D], hx(b.key.roof)); g.tri([a, H, 0], [e, H, 0], [a, H + 17, 0], muur); g.tri([e, H, -D], [a, H, -D], [a, H + 17, -D], muur); }
      for (let i = 0; i < n; i++) { const m = -W + (i + 0.5) * st; s.at(...xf); s.box(m - st / 2 - 1.2, 0, 0, m - st / 2 + 1.2, H, 1.4, mulc(muur, 0.84)); if (i === 2) { q(m - 14, 0.3, m + 14, 25, 0.1, '#33303c'); q(m - 12.6, 5, m + 12.6, 24, 0.16, '#7f8792'); for (let y = 6; y < 24; y += 3) q(m - 12.6, y, m + 12.6, y + 0.6, 0.2, '#5f6672'); for (let k = 0; k < 7; k++) q(m - 14 + k * 4, 25, m - 14 + k * 4 + 4, 27.4, 0.22, k % 2 ? '#33303c' : '#ffce3a'); continue; } for (const x of [m - 8, m + 8]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const X = x - 5.4 + c * 5.6, Y = 10 + r * 6; q(X, Y, X + 5, Y + 5.4, 0.1, (i * 7 + r * 5 + c * 3 + (x > m ? 1 : 0)) % 4 ? '#6f9aa8' : '#241f2c'); } }
      for (let i = 0; i < n; i++) { const m = -W + (i + 0.5) * st; for (let r = 0; r < 2; r++) Q(d, bk)(m - 9, 10 + r * 8, m + 9, 16.6 + r * 8, 0.1, (i + r) % 3 ? '#6f9aa8' : '#241f2c'); }
      for (const p of [[-W + 24, -D + 22, 118], [-W + 54, -D + 20, 92]]) { g.at(...xf); g.lathe(p[0], p[1], [[9, H - 2], [8.4, H + 4], [6.2, p[2] - 12], [6.8, p[2] - 11], [6.8, p[2] - 5], [6, p[2] - 4], [6.4, p[2]], [4.6, p[2]], [0, p[2] - 1]], 14, '#a8553d'); g.at(...xf); g.lathe(p[0], p[1], [[7, p[2] - 30], [7.2, p[2] - 24], [6.9, p[2] - 24]], 14, '#f3ead4'); }
      // verfklodders: een grote graffitistreep zonder tekst
      [['#ff4a8a', -62, 0], ['#7fffd4', -52, 1], ['#ffce3a', -42, 0]].forEach((c) => { for (let k = 0; k < 9; k++) { const x = c[1] + k * 2.6, y = 6 + Math.sin(k * 0.9 + c[2]) * 2.6; q(x, y, x + 3, y + 3.4, 0.24 + ((c[1] + 62) / 10) * 0.03, c[0]); } });
      lamps.push([b.x, 14, b.z + 14, 1.6]);
    }
    /* ommuurde binnenplaats */
    function muren() {
      (M.muren || []).forEach((m, i) => { const g = G('big', m[0], m[1]), s = G('small', m[0], m[1]); g.at(); g.box(m[0], 0, m[1], m[2], 21, m[3], i % 2 ? '#9c4f39' : '#a8553d'); s.at(); s.box(m[0] - 0.8, 21, m[1] - 0.8, m[2] + 0.8, 22.6, m[3] + 0.8, '#d9cdb8'); });
    }
    /* kademuren langs de gracht en leuningen op de bruggen */
    function gracht() {
      M.water.forEach((p) => p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5 || Math.min(M.road(a[0], a[1]), M.road(b[0], b[1])) < 1 || a[0] < -30 || a[1] < -30 || a[0] > M.pw + 30 || a[1] > M.ph + 30) return; const an = Math.atan2(b[1] - a[1], b[0] - a[0]), g = G('small', a[0], a[1]);
        const muur = (u, w) => { if (w - u < 0.5) return; g.at(a[0], 0, a[1], an); g.box(u - 0.4, 0, i % 2 ? -1.6 : -1.54, w + 0.4, i % 2 ? 1.62 : 1.5, i % 2 ? 1.6 : 1.54, i % 2 ? '#b9afa0' : '#aca292'); };
        const nat = (u) => M.water.some((w) => w !== p && GT.inVlak(a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l, w)); let van = null; for (let u = 0; u < l; u += 0.5) { const n = nat(u); if (!n && van == null) van = u; if (n && van != null) { muur(van, u); van = null; } } if (van != null) muur(van, l);   // geen kademuur waar twee grachten in elkaar overlopen
      }));
      if (M.steiger) {   // [NIEUW] houten steiger met stapel gebittendozen: hier lever je de smokkelwaar af
        const q = M.steiger, xf = [q.x, 0, q.y, Math.atan2(q.ny, q.nx) - PI / 2], s = G('small', q.x, q.y), d = G('deco', q.x, q.y); for (let i = 0; i < 8; i++) { s.at(...xf); s.box(-20 + i * 5, 2.2, -13, -15.4 + i * 5, 3.2, 6, i % 2 ? '#b98a5a' : '#a5774a', { skip: '' }); } for (const x of [-19, 0, 19]) { s.at(...xf); s.lathe(x, 6.4, [[1.4, -2], [1.4, 7.4], [0, 8]], 8, '#6b4426'); }
        for (const [x, y, z] of [[-12, 3.2, -7], [-5, 3.2, -8], [-8.6, 8.2, -7.6]]) { s.at(...xf); s.box(x - 3, y, z - 2.6, x + 3, y + 5, z + 2.6, '#c48a50'); d.at(...xf); d.quad([x - 0.6, y, z + 2.66], [x + 0.6, y, z + 2.66], [x + 0.6, y + 5, z + 2.66], [x - 0.6, y + 5, z + 2.66], hx('#f0dca0')); }
        s.at(...xf); s.lathe(13, -8, [[1, 3], [0.8, 30]], 7, '#33303c'); s.at(...xf); s.bevel(10.6, 29, -10, 15.4, 32, -4, 0.5, '#ffce3a', { bottom: true }); lamps.push([q.x - q.nx * 8, 14, q.y - q.ny * 8, 1.5]);
      }
      M.net.edges.forEach((e) => [1, -1].forEach((sd) => {
        let vorig = null; for (let q = 0; q <= e.len; q += 7) {
          const p = M.net.op(e, q), X = p[0] + p[2] * sd * 35.2, Z = p[1] + p[3] * sd * 35.2, ox = p[0] + p[2] * sd * 43, oz = p[1] + p[3] * sd * 43, nat = M.water.some((w) => GT.inVlak(ox, oz, w)) && Math.abs(M.veld(X, Z) - 35.2) < 2;
          if (nat && !(M.bult && M.bult(X, Z) > 0)) { const g = G('small', X, Z), h = R.walkH; g.at(X, h, Z, 0); g.box(-0.8, 0, -0.8, 0.8, 9, 0.8, '#2f7a5a'); g.at(X, h, Z, 0); g.box(-1.1, 9, -1.1, 1.1, 10.2, 1.1, '#ffce3a'); if (vorig) { const dx = X - vorig[0], dz = Z - vorig[1], l = Math.hypot(dx, dz), an = Math.atan2(dz, dx); for (const y of [3.4, 7.4]) { g.at(vorig[0], h, vorig[1], an); g.box(0, y, -0.4, l, y + 1, 0.4, '#3a8f6a'); } } vorig = [X, Z]; } else vorig = null;
        }
      }));
    }
    /* losse spullen */
    function ding(q, xf) {
      const x = q.x, z = q.y, s = G('small', x, z), g = G('big', x, z), d = G('deco', x, z), B = (a, b, c, e, f, h, col, o) => { s.at(...xf); s.box(a, b, c, e, f, h, col, o); };
      switch (q.kind) {
        case 'kruik': {   // stenen kruik op een sokkel, het trotse beeld van Tilly
          g.at(...xf); g.lathe(0, 0, [[13, 0], [13, 2.4], [10.6, 2.8], [10.6, 5], [8.4, 5.4], [8, 12], [9.4, 13], [9.4, 14.6], [0, 14.6]], 8, '#cfc6b2', { flat: true }); g.at(...xf); g.lathe(0, 0, [[5.4, 14.6], [6.4, 16], [9.6, 23], [10.2, 29], [8.8, 35], [5, 39.6], [3.5, 42], [3.4, 46], [4.6, 47.6], [4.6, 49], [3.2, 49.2], [2.6, 47], [0, 46.6]], 20, '#a9673f'); d.at(...xf); g.at(...xf); g.lathe(0, 0, [[10.02, 26], [10.45, 28.5], [10.2, 31]], 20, '#3f6fb0');
          for (let i = 0; i < 7; i++) { const a = -0.3 + i / 6 * 2.4, r = 5.6; s.at(...xf); s.blob(5.6 + Math.sin(a) * r * 0.9, 41 - i * 1.7 + Math.sin(i / 6 * PI) * 2.6, 0, 1.5, 1.7, 1.5, '#8f5433', 1); } return true; }
        case 'container': { const c = hx(q.c || '#c8553f'); g.at(...xf); g.box(-19, 0, -8, 19, 17, 8, c); d.at(...xf); for (let i = 0; i < 12; i++) for (const k of [8.06, -8.06]) { const a = -17.6 + i * 3; if (k > 0) d.quad([a, 1.4, k], [a + 1.2, 1.4, k], [a + 1.2, 15.6, k], [a, 15.6, k], mulc(c, 0.74)); else d.quad([a + 1.2, 1.4, k], [a, 1.4, k], [a, 15.6, k], [a + 1.2, 15.6, k], mulc(c, 0.74)); } for (const y of [2, 14]) d.quad([19.06, y, 7], [19.06, y, -7], [19.06, y + 1, -7], [19.06, y + 1, 7], hx('#d6d8dc')); return true; }
        case 'pallets': for (let i = 0; i < 4; i++) { B(-6, i * 2.2, -5, 6, i * 2.2 + 0.6, 5, '#8f5a34'); B(-5.6 + (i % 2), i * 2.2 + 1.2, -5, 5.6 + (i % 2), i * 2.2 + 2, 5, '#c08a50'); } B(-3.6, 8.9, -3, 2.4, 13.4, 3, '#d9a35f'); return true;
        case 'bolder': s.at(...xf); s.lathe(0, 0, [[2, 0], [1.3, 1], [1.2, 4.4], [2.1, 5], [2, 6.4], [0, 7]], 10, '#33303c'); return true;
        case 'fietsen': q.f = []; for (let i = -1; i <= 1; i++) { const van = s.count, X = i * 4.4, c = ['#c8402a', '#33303c', '#2f7a5a'][i + 1]; for (const Z of [-3.6, 3.6]) { snij(s, [xf[0], xf[1], xf[2], xf[3] + PI / 2], cirkelP(Z, 3, 2.9, 12), -X - 0.4, -X + 0.4, '#2b2632', [cirkelP(Z, 3, 2.2, 10)]); } B(X - 0.35, 5.2, -2.4, X + 0.35, 6, 3, c); B(X - 0.35, 3, -0.6, X + 0.35, 6.6, 0.2, c); B(X - 0.8, 6.8, -2.4, X + 0.8, 7.5, -0.2, '#2b2632'); B(X - 2.2, 8, 2.6, X + 2.2, 8.6, 3.2, '#d6d8dc'); B(X - 0.3, 3, 2.8, X + 0.3, 8, 3.4, c); q.f.push({ bak: s, a: van, b: s.count }); } B(-8, 0, 5.2, 8, 0.8, 6, '#8d8896'); return true;
        case 'schuit': { const c = q.c, P = [[-46, -11], [34, -11], [44, -6], [48, 0], [44, 6], [34, 11], [-46, 11]], y0 = 0.1, y1 = 7; g.at(...xf); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; g.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], hx('#33303c')); const m = (r) => [r[0] * 1.004, r[1] * 1.03]; const u = m(a), w = m(b); d.at(...xf); d.quad([w[0], y1 - 2.4, w[1]], [u[0], y1 - 2.4, u[1]], [u[0], y1 - 0.4, u[1]], [w[0], y1 - 0.4, w[1]], hx(c)); }); g.at(...xf); for (let i = 1; i < P.length - 1; i++) g.tri([P[0][0], y1, P[0][1]], [P[i + 1][0], y1, P[i + 1][1]], [P[i][0], y1, P[i][1]], hx('#b98a5a'));
          B(-20, 7, -7.6, 28, 9.8, 7.6, '#8d8896'); for (let i = 0; i < 6; i++) B(-19 + i * 8, 9.8, -7, -12.4 + i * 8, 11, 7, i % 2 ? '#77727f' : '#a8a3b0'); B(-42, 7, -7, -26, 19, 7, '#f3ead4'); B(-43, 19, -8, -25, 20.6, 8, c); d.at(...xf); d.quad([-25.94, 11.6, 5.6], [-25.94, 11.6, -5.6], [-25.94, 17, -5.6], [-25.94, 17, 5.6], GLAS); d.quad([-40, 11.6, 7.06], [-28, 11.6, 7.06], [-28, 17, 7.06], [-40, 17, 7.06], GLAS); d.quad([-28, 11.6, -7.06], [-40, 11.6, -7.06], [-40, 17, -7.06], [-28, 17, -7.06], GLAS); return true; }
        default: return false;
      }
    }
    const cirkelP = (x, y, r, n) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * PI2; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; };
    void rr; void pick;
    return { pand, schouwburg, fabriek, gracht, muren, ding };
  };
})();
