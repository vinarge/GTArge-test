/* GTArge - [NIEUW] voetbalclub Berndijk in 3D: veld met lijnen, doelen, cornervlaggen en leuning, de kantine met bord, en de bal. Haakt in op r3d_stad.js. */
(function () {
  'use strict';
  const R = window.GT.r3d, hx = R.hx, mulc = R.mulc, PI = Math.PI, PI2 = PI * 2, ROOD = '#c8202c', ZWART = '#1b1822', WIT = '#fffaf0';
  const bm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  R.balTeken = function (d, b) {   // witte bal met zwarte vlakken; rolt mee met zijn snelheid
    const y = b.h + 1.9, c = Math.cos(b.rol || 0), s = Math.sin(b.rol || 0), l = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / l, uz = b.vy / l; bm[3] = b.x; bm[7] = y; bm[11] = b.y;
    d.sph(bm, 0, 0, 0, 1.9, 1.9, 1.9, WIT, 10, 7); d.ow = 0;
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, k = c * Math.cos(a) - s * Math.sin(a), h = s * Math.cos(a) + c * Math.sin(a); d.sph(bm, ux * k * 1.5, h * 1.5, uz * k * 1.5, 0.62, 0.62, 0.62, ZWART, 6, 4); } for (const k of [-1, 1]) d.sph(bm, -uz * k * 1.5, 0, ux * k * 1.5, 0.62, 0.62, 0.62, ZWART, 6, 4); d.ow = 1;
  };
  R.voetbalBouw = function (K) {
    const { M, G, lamps, bord, Q, deur, snij, raam, eding } = K, uit = {};
    /* ---------- kantine: witte steen met een rood-zwart gestreepte band, plat dak en het bord aan twee kanten ---------- */
    uit.kantine = function (b) {
      const xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), l = G('luif', b.x, b.z), o = { xf, g, s, d, l }, W = b.w / 2, D = b.d, H = 25, muur = hx(b.key.wall), q = Q(d, xf);
      g.at(...xf); g.bevel(-W, 0, -D, W, H, 0, 0.8, muur); g.at(...xf); g.bevel(-W - 0.8, 0, -D - 0.8, W + 0.8, 3.2, 0.8, 0.5, mulc(muur, 0.66)); g.at(...xf); g.bevel(-W - 1.6, H - 0.6, -D - 1.6, W + 1.6, H + 3, 1.8, 0.9, ZWART, { top: '#4a4452', bottom: true });
      const n = 26, st = (W * 2 - 1) / n; for (let i = 0; i < n; i++) q(-W + 0.5 + i * st, 19.6, -W + 0.5 + (i + 1) * st, 23.6, 0.1, i % 2 ? ZWART : ROOD);
      const bk = [b.x + Math.sin(b.a) * D, 0, b.z - Math.cos(b.a) * D, b.a + PI], qb = Q(d, bk); for (let i = 0; i < n; i++) qb(-W + 0.5 + i * st, 19.6, -W + 0.5 + (i + 1) * st, 23.6, 0.1, i % 2 ? ZWART : ROOD);
      deur(o, -20, 0, ROOD, true); for (const x of [2, 20, 38]) raam(g, s, d, xf, x - 7, 7.4, x + 7, 16.6, 0, { fr: '#ffffff' }); raam(g, s, d, xf, -45, 7.4, -33, 16.6, 0, { fr: '#ffffff' }); for (const x of [-36, -12, 12, 36]) raam(g, s, d, bk, x - 6, 8.6, x + 6, 16.6, 0, { fr: '#ffffff' });
      for (const f of [xf, bk]) { const c = f === xf ? 0 : 0; bord(g, f, 'BERNDIJK', ROOD, c, H + 5, -4, 62, 8, ZWART, 3); for (const x of [-24, 24]) { s.at(...f); s.box(c + x - 0.8, H + 2.6, -8, c + x + 0.8, H + 7, -6.4, ZWART); } }
      // clubvlag
      s.at(...xf); s.lathe(W + 7, 4, [[1, 0], [0.6, 46]], 7, '#c9ccd4'); for (let i = 0; i < 4; i++) { s.at(...xf); s.box(W + 7.7, 33 + i * 3, 3.8, W + 25, 36 + i * 3, 4.2, i % 2 ? ZWART : ROOD); }
      // kratten bier naast de deur en een lange bank onder de ramen
      for (const [x, y, z] of [[-6.6, 0, 3.4], [-6.6, 4.2, 3.4], [-6, 8.4, 3.2]]) { s.at(...xf); s.bevel(x - 3, y, z - 2.3, x + 3, y + 4, z + 2.3, 0.3, '#e0a030', { bottom: true }); s.at(...xf); s.box(x - 2.5, y + 4, z - 1.8, x + 2.5, y + 4.3, z + 1.8, '#5a3a20'); }
      s.at(...xf); s.bevel(8, 4.2, 2.6, 34, 5.2, 7, 0.3, '#a5673a', { bottom: true }); for (const x of [11, 31]) { s.at(...xf); s.box(x - 0.7, 0, 3.2, x + 0.7, 4.2, 6.4, '#4b4652'); }
      lamps.push([b.x - Math.sin(b.a) * 12, 14, b.z + Math.cos(b.a) * 12, 1.4]);
    };
    /* ---------- veld: maaibanen, krijtlijnen, twee doelen met net, cornervlaggen en een witte leuning ---------- */
    function veld() {
      const C = M.club, wit = hx(WIT), mx = (C.x0 + C.x1) / 2, my = (C.y0 + C.y1) / 2, n = 11, w = (C.x1 - C.x0) / n, vl = (laag, x0, z0, x1, z1, y, c) => { for (let a = z0; a < z1 - 0.01; a += 64) for (let e = x0; e < x1 - 0.01; e += 64) { const z = Math.min(z1, a + 64), x = Math.min(x1, e + 64); G(laag, e, a).at().quad([e, y, z], [x, y, z], [x, y, a], [e, y, a], c); } };
      for (let i = 0; i < n; i += 2) vl('grond', C.x0 + i * w, C.y0, C.x0 + (i + 1) * w, C.y1, 0.04, hx('#6cba52'));
      const L = 0.7, h = (x0, x1, z) => vl('deco', x0 - L, z - L, x1 + L, z + L, 0.08, wit), v = (x, z0, z1) => vl('deco', x - L, z0 + L, x + L, z1 - L, 0.08, wit);
      h(C.x0, C.x1, C.y0); h(C.x0, C.x1, C.y1); v(C.x0, C.y0, C.y1); v(C.x1, C.y0, C.y1); v(mx, C.y0, C.y1);
      const boog = (x, z, r, a0, a1) => { const m = 28, k = Math.max(4, Math.round(m * (a1 - a0) / PI2)), g = G('deco', x, z).at(); for (let i = 0; i < k; i++) { const a = a0 + (a1 - a0) * i / k, e = a0 + (a1 - a0) * (i + 1) / k, P = (t, q) => [x + Math.cos(t) * q, 0.1, z + Math.sin(t) * q]; g.quad(P(e, r - L), P(a, r - L), P(a, r + L), P(e, r + L), wit); } };
      boog(mx, my, 34, 0, PI2); for (const s of [1, -1]) { const x = s > 0 ? C.x0 : C.x1, a = x + s * 52, b = x + s * 22; for (const [e, k] of [[a, 52], [b, 34]]) { const lo = Math.min(x + s * L * 2, e), hi = Math.max(x + s * L * 2, e); h(lo, hi, my - k); h(lo, hi, my + k); v(e, my - k, my + k); } G('deco', x + s * 38, my).at().disc(x + s * 38, my, 1.5, 1.5, 0.1, 10, WIT); boog(x + s * 38, my, 24, s > 0 ? -0.93 : PI - 0.93, s > 0 ? 0.93 : PI + 0.93); }
      G('deco', mx, my).at().disc(mx, my, 1.6, 1.6, 0.12, 10, WIT);
      for (const s of [1, -1]) {   // doelen
        const f = [s > 0 ? C.x0 : C.x1, 0, my, 0], q = G('small', f[0], my), t = (x0, y0, z0, x1, y1, z1, c) => { q.at(...f); q.box(Math.min(x0, x1), y0, z0, Math.max(x0, x1), y1, z1, c); }; for (const z of [-24, 24]) { t(-0.9, 0, z - 0.9, 0.9, 21, z + 0.9, WIT); t(-s * 10.4, 0, z - 0.35, -s * 9.8, 14, z + 0.35, '#c9ccd4'); } t(-0.9, 20, -24.9, 0.9, 21.8, 24.9, WIT);
        const g = G('luif', f[0], my), nt = '#dfe6ea', X = -s * 10, draad = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = Math.abs(dz) > Math.abs(dx) + Math.abs(dy) ? [0.14, 0.14, 0] : [0, 0, 0.17], P = (p, k) => [p[0] + u[0] * k, p[1] + u[1] * k, p[2] + u[2] * k]; g.at(...f); g.quad(P(a, -1), P(b, -1), P(b, 1), P(a, 1), hx(nt)); g.quad(P(a, 1), P(b, 1), P(b, -1), P(a, -1), hx(nt)); };
        for (let i = 0; i <= 12; i++) { const z = -24 + i * 4; draad([0, 21, z], [X, 14, z]); draad([X, 14, z], [X, 0.2, z]); } for (let i = 1; i <= 3; i++) { draad([X * i / 3, 21 - 7 * i / 3, -24], [X * i / 3, 21 - 7 * i / 3, 24]); draad([X, 14 - i * 3.6, -24], [X, 14 - i * 3.6, 24]); } for (const z of [-24, 24]) for (let i = 1; i <= 3; i++) draad([0, i * 5, z], [X, i * 3.6, z]);
      }
      for (const x of [C.x0, C.x1]) for (const z of [C.y0, C.y1]) { const f = [x, 0, z, 0]; let s = G('small', x, z); s.at(...f); s.lathe(0, 0, [[0.5, 0], [0.4, 12]], 6, '#ffce3a'); s = G('luif', x, z); snij(s, f, [[0.4, 8], [5.4, 10], [0.4, 12]], -0.15, 0.15, ROOD); }
      const leun = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), k = Math.round(l / 28), a = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < k; i++) { const u = l / k, x = x0 + (x1 - x0) * i / k, z = z0 + (z1 - z0) * i / k, s = G('small', x, z), f = [x, 0, z, a]; s.at(...f); s.box(-0.6, 0, -0.6, 0.6, 9, 0.6, i % 2 ? ROOD : ZWART); s.at(...f); s.box(0, 8.4, -0.5, u, 9.6, 0.5, '#ffffff'); } };
      leun(C.x0, C.y0 - 11, C.x1 + 11, C.y0 - 11); leun(C.x1 + 13, C.y0 - 10, C.x1 + 13, C.y1 + 10); leun(C.x0, C.y1 + 12, C.x1 + 11, C.y1 + 12);
    }
    uit.eding = function (q, xf) {
      if (q.kind === 'voetbalveld') { veld(); return true; }
      if (q.kind === 'statafel') { const s = G('small', q.x, q.y); s.at(...xf); s.lathe(0, 0, [[2.6, 0], [2.4, 0.7], [0.6, 1], [0.6, 10], [4.2, 10.2], [4.2, 11.2], [0, 11.2]], 12, '#f4f2ea'); for (const [x, z] of [[1.6, 0.8], [-1.4, 1.4], [0.2, -1.8]]) { s.at(...xf); s.cyl(x, z, 0.65, 11.2, 13.2, 7, '#ffb52e', { top: '#fff8e4' }); } return true; }
      return eding ? eding(q, xf) : false;
    };
    return uit;
  };
})();
