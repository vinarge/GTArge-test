/* GTArge - uitgaan in 3D: de grote voorwerpen op de kroegen en coffeeshops, de ramen op het Gordijnplein en de spullen op straat. Haakt in op r3d_stad.js. */
(function () {
  'use strict';
  const GT = window.GT, R = GT.r3d, hx = R.hx, mulc = R.mulc, mixc = R.mixc, PI = Math.PI, PI2 = PI * 2; void GT;
  /* herkenbaar van ver: shotglaasje, meter bier, natte broek en een dampend koffiekopje met een joint */
  R.uitgaanDak = function (id, o) {
    const { xf, g, s, d, W, y, zc, voet, snij, cirkel } = o;
    if (id === 'overgeefluik') {
      voet(0, 11, '#33303c'); g.at(...xf); g.lathe(0, zc, [[6, y + 2, '#dff4fa'], [6.6, y + 6, '#dff4fa'], [7, y + 6, '#7a3aff'], [9.6, y + 20, '#a45aff'], [9.7, y + 20.2, '#dff4fa'], [10.6, y + 26, '#dff4fa'], [9.4, y + 26, '#bfe4ee'], [8.6, y + 20.4, '#a45aff'], [0, y + 20.4, '#b87aff']], 18, '#dff4fa');
      s.at(...xf); s.blob(5, y + 27, zc + 6, 4, 4, 1.4, '#b8f04a', 1); d.at(...xf); d.quad([-4.4, y + 8, zc + 8.4], [-3, y + 8, zc + 8.4], [-4.4, y + 22, zc + 10.6], [-6, y + 22, zc + 10.2], hx('#ffffff'));
    }
    if (id === 'stoeptegel') {   // de meter bier: een plank met glazen
      for (const x of [-W + 8, W - 8]) { g.at(...xf); g.bevel(x - 2, y - 0.2, zc - 5, x + 2, y + 5, zc + 5, 0.5, '#6a4a2a'); } g.at(...xf); g.bevel(-W + 2, y + 5, zc - 7, W - 2, y + 8, zc + 7, 0.8, '#a5673a', { bottom: true });
      const n = 7; for (let i = 0; i < n; i++) { const x = -W + 7 + i * (2 * W - 14) / (n - 1); g.at(...xf); g.lathe(x, zc, [[2.9, y + 8], [3.5, y + 17]], 9, '#ffb52e'); s.at(...xf); s.blob(x, y + 18, zc, 4, 2.4, 4, '#fffaf0', 1); }
    }
    if (id === 'nattebroek') {   // broek aan de waslijn, met druppels
      for (const x of [-17, 17]) { s.at(...xf); s.lathe(x, zc, [[1.2, y - 0.2], [0.9, y + 33]], 8, '#c9ccd4'); } s.at(...xf); s.box(-17, y + 31.4, zc - 0.4, 17, y + 32.2, zc + 0.4, '#f6f1e4');
      snij(g, xf, [[-8.4, y + 32], [-9.4, y + 9], [-1.6, y + 9], [0, y + 22], [1.6, y + 9], [9.4, y + 9], [8.4, y + 32]], zc - 2, zc + 2, '#3a6ad0'); snij(d, xf, cirkel(0, y + 22.6, 4.2, 14, 5), zc + 2, zc + 2.3, '#1f3f8a'); for (const q of [[-5, 5.4], [5.4, 4], [-5.6, 1.8], [0.4, 6.6]]) { s.at(...xf); s.blob(q[0], y + q[1], zc, 1.1, 1.8, 1.1, '#6fc4ff', 1); } for (const x of [-6, 6]) { s.at(...xf); s.box(x - 0.7, y + 30, zc + 1.6, x + 0.7, y + 34, zc + 2.6, '#ffce3a'); }
    }
    if (id === 'coffeeshop') {
      const x = -6; voet(x, 12, '#6b4a2a'); g.at(...xf); g.lathe(x, zc, [[6, y + 2], [9.6, y + 6], [11, y + 16], [10, y + 16], [9, y + 13.4, '#5a3a24'], [0, y + 13.4, '#5a3a24']], 18, '#fff4dc'); snij(g, xf, cirkel(x - 12, y + 10, 4.6, 14, 5), zc - 1.2, zc + 1.2, '#fff4dc', [cirkel(x - 12, y + 10, 2.6, 12, 3)]);
      { const v = [[x + 2, y + 12], [x + 21, y + 27]], a = Math.atan2(15, 19), nx = -Math.sin(a), ny = Math.cos(a), st = (t0, t1, r0, r1, c) => { const P = (t, r) => [v[0][0] + (v[1][0] - v[0][0]) * t + nx * r, v[0][1] + (v[1][1] - v[0][1]) * t + ny * r]; snij(s, xf, [P(t0, -r0), P(t1, -r1), P(t1, r1), P(t0, r0)], zc - 1.6, zc + 1.6, c); }; st(0, 0.2, 1.4, 1.6, '#d9a86a'); st(0.2, 0.93, 1.6, 2.5, '#fffaf0'); st(0.93, 1.06, 2.5, 2, '#ff6a2a'); }
      [[x + 24, y + 31, 2.4], [x + 21.6, y + 35, 3], [x + 25, y + 39.4, 3.8]].forEach((q, i) => { s.at(...xf); s.blob(q[0], q[1], zc, q[2], q[2] * 0.8, q[2] * 0.8, '#e6ecdf', 1, 0.05, i); });
    }
  };

  R.uitgaanBouw = function (K) {
    const { M, G, litGeo, lamps, bord, Q, deur, snij, raam, eding } = K, ROOD = '#ff3a4a', ROZE = hx('#ff8a9a');
    const uit = {};
    /* pand met twee verlichte nissen en een deur ertussen; de nissen zijn echt open, de dames staan erin */
    uit.ramen = function (b) {
      const xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = b.w / 2, D = b.d, k = b.key, H = 34, N = 11, muur = hx(k.wall), dak = hx(k.roof), q = Q(d, xf), o = { xf, s, d, g };
      g.at(...xf); g.bevel(-W, 0, -D, W, H, -N, 0.8, muur); const blok = (x0, y0, x1, y1) => { g.at(...xf); g.box(x0, y0, -N - 0.5, x1, y1, 0, muur); };
      blok(-W, 0, -39, H); blok(-15, 0, 15, H); blok(39, 0, W, H); for (const m of [-27, 27]) { blok(m - 12, 0, m + 12, 1.4); blok(m - 12, 21.6, m + 12, H); }
      g.at(...xf); g.bevel(-W - 2, H - 1, -D - 2, W + 2, H + 3.2, 2.2, 1, dak, { top: mixc(dak, [1, 0.8, 0.8], 0.25), bottom: true });
      q(-W + 0.4, 25.4, W - 0.4, 26.6, 0.08, '#f3ead4'); deur(o, 0, 0, '#8a1a2a', true); q(-3.4, 18.6, 3.4, 21.6, 0.1, ROOD);
      for (const m of [-27, 27]) {
        const x0 = m - 12, x1 = m + 12; q(x0, 1.4, x1, 21.6, -N + 0.7, '#e0566a'); q(x0 + 2, 9, x1 - 2, 19.6, -N + 0.8, '#ff8a9a'); d.at(...xf); d.quad([x0, 1.5, 0], [x1, 1.5, 0], [x1, 1.5, -N], [x0, 1.5, -N], hx('#7a2436'));
        const plooi = (a, e) => { const n = 3, w = (e - a) / n; for (let i = 0; i < n; i++) { s.at(...xf); s.box(a + i * w, 1.6, -4.4, a + (i + 0.94) * w, 21.4, -3 + (i % 2) * 0.7, i % 2 ? '#c0203a' : '#a01a30'); } }; plooi(x0 + 0.3, x0 + 4.4); plooi(x1 - 4.4, x1 - 0.3);   // gordijnen, opzij geschoven
        s.at(...xf); s.cyl(m + 6.4, -7.6, 1.9, 6.6, 7.6, 9, '#8f5a34'); s.at(...xf); s.cyl(m + 6.4, -7.6, 0.5, 1.4, 6.6, 6, '#c9ccd4');   // kruk
        for (const e of [[x0 - 1.4, 0.2, x0 + 0.25, 21.4], [x1 - 0.25, 0.2, x1 + 1.4, 21.4], [x0 - 1.4, 21.4, x1 + 1.4, 23]]) { s.at(...xf); s.box(e[0], e[1], -0.4, e[2], e[3], 1, ROOD); litGeo.at(...xf); litGeo.quad([e[0], e[1], 1.15], [e[2], e[1], 1.15], [e[2], e[3], 1.15], [e[0], e[3], 1.15], ROZE); }
        litGeo.at(...xf); litGeo.quad([x0, 1.6, -N + 1], [x1, 1.6, -N + 1], [x1, 21.6, -N + 1], [x0, 21.6, -N + 1], hx('#ff4a5e'));
        q(m - 4.6, 28, m + 4.6, 32, 0.1, '#33222a'); q(m - 3.8, 28.6, m + 3.8, 31.4, 0.16, '#c98a94'); const p = [b.x + m, b.z + 11]; lamps.push([p[0], 14, p[1], 0.9, '#7a1626']);
      }
      M.daken.push({ x: b.x, z: b.z, c: 1, s: 0, x0: -W, x1: W, z1: 1, h: 21 });
      bord(g, xf, 'NR ' + k.nr, '#ff8a9a', 0, H + 5, -4, 26, 8, '#2b2632', 2.4); s.at(...xf); s.box(-8, H + 2, -7, -6.6, H + 6, -5.6, '#2b2632'); s.at(...xf); s.box(6.6, H + 2, -7, 8, H + 6, -5.6, '#2b2632');
      const bk = [xf[0], 0, xf[2] - D, PI]; for (const m of [-26, 26]) raam(g, s, d, bk, m - 7, 8, m + 7, 17, 0, { fr: '#fff4dc', gordijn: '#c0203a' }); s.at(...bk); s.box(-5, 0, -0.3, 5, 15.4, 0.9, '#5b3036');
      for (const sd of [1, -1]) raam(g, s, d, [xf[0] + sd * W, 0, xf[2], -sd * PI / 2], sd * D / 2 - 6, 9, sd * D / 2 + 6, 17, 0, { fr: '#fff4dc', gordijn: '#c0203a' });
    };
    uit.eding = function (q, xf) {
      const x = q.x, z = q.y, s = G('small', x, z), g = G('big', x, z), d = G('deco', x, z);
      if (q.kind === 'poort') {   // naambord boven de straat, aan beide kanten leesbaar
        const b = q.b, h = 33, rood = q.t.indexOf('KOTS') < 0, kl = rood ? '#c0203a' : '#5a3ab0'; for (const e of [-b, b]) { s.at(...xf); s.lathe(e, 0, [[2.2, 0], [2.2, 2], [1.3, 2.8], [1.2, h + 9], [2, h + 9.6], [0, h + 12]], 9, kl); }
        g.at(...xf); g.box(-b, h + 6.4, -0.8, b, h + 8, 0.8, kl); const w = Math.min(2 * b - 4, 62) + (b < 20 ? 14 : 0); for (const r of [0, PI]) { const X = [xf[0], 0, xf[2], xf[3] + r]; bord(g, X, q.t, rood ? '#ffb0ba' : '#8ae8ff', 0, h, 1.4, w, 0, '#2b2632', 1.3); }
        for (const e of [-b, b]) { litGeo.at(...xf); litGeo.blob(e, h + 11, 0, 2.2, 2.2, 2.2, rood ? ROOD : '#8ae8ff', 1); } return true;
      }
      if (q.kind === 'slinger') {   // lampjes van gevel tot gevel
        const b = q.b, h = 31, C = ['#ffce3a', '#ff4a8a', '#2fb8d8', '#9dff6a']; let v = null; const n = 9; for (let i = 0; i <= n; i++) { const u = -b + 2 * b * i / n, y = h - Math.sin(i / n * PI) * 5, p = [u, y]; if (v) { s.at(...xf); s.quad([-0.25, v[1], v[0]], [-0.25, p[1], p[0]], [0.25, p[1], p[0]], [0.25, v[1], v[0]], hx('#2b2632')); s.quad([0.25, v[1] - 0.1, v[0]], [0.25, p[1] - 0.1, p[0]], [-0.25, p[1] - 0.1, p[0]], [-0.25, v[1] - 0.1, v[0]], hx('#2b2632')); } v = p; if (i && i < n) { d.at(...xf); d.blob(0, y - 1.5, u, 1.1, 1.4, 1.1, C[i % 4], 1); litGeo.at(...xf); litGeo.blob(0, y - 1.5, u, 1.5, 1.8, 1.5, C[i % 4], 1); } } return true;
      }
      if (q.kind === 'statafel') { s.at(...xf); s.lathe(0, 0, [[3, 0], [2.6, 0.8], [0.7, 1.2], [0.7, 9], [4.6, 9], [4.6, 10], [0, 10]], 11, '#6a4a2a'); for (const e of [[-2, 1], [1.6, -1.4], [1.4, 2.2]]) { s.at(...xf); s.cyl(e[0], e[1], 0.75, 10, 12.4, 7, '#ffb52e', { top: '#fff8e4' }); } return true; }
      if (q.kind === 'kratten') { for (const e of [[0, 0, '#c8281e'], [0, 4.6, '#c8281e'], [7.4, 0, '#3f8a4a']]) { s.at(...xf); s.box(e[0] - 3.4, e[1], -2.6, e[0] + 3.4, e[1] + 4.4, 2.6, e[2]); d.at(...xf); for (const f of [-1.8, 0, 1.8]) d.cyl(e[0] + f, 0, 0.6, e[1] + 4.4, e[1] + 5.4, 6, '#5a3a1a'); } return true; }
      if (q.kind === 'kots') { const k = q.s || 1, f = G('grond', x, z); f.at(); f.disc(x, z, 9 * k, 6 * k, 0.05, 13, '#c9b04a', 0.3, Math.random); f.disc(x + 1, z, 6 * k, 4 * k, 0.06, 11, '#b8c85a', 0.25, Math.random); for (let i = 0; i < 6; i++) { const a = i * 2.4; f.disc(x + Math.cos(a) * 4 * k, z + Math.sin(a) * 2.4 * k, 0.8, 0.7, 0.075, 7, i % 2 ? '#e07a2a' : '#4f9a3a'); } return true; }
      if (q.kind === 'rodelamp') { s.at(...xf); s.lathe(0, 0, [[1.8, 0], [1.6, 1.6], [0.7, 2.4], [0.6, 24], [2, 24.6]], 8, '#3a2a30'); s.at(...xf); s.lathe(0, 0, [[1.8, 24.6], [2.6, 29.4], [0, 32]], 8, ROOD); litGeo.at(...xf); litGeo.lathe(0, 0, [[2, 24.6], [2.9, 29.6], [0, 32.4]], 8, '#ff7a86'); lamps.push([x, 14, z, 1.1, '#7a1626']); return true; }
      return eding ? eding(q, xf) : false;
    };
    void mulc; void PI2; void snij; return uit;
  };
})();
