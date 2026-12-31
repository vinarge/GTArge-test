/* GTArge - 3D: de vaste wereld in cel-shaded stijl. F1: bouwdoos (weg met bochten, stoep, eettent, huis, bomen, straatspullen) voor de testscène;
   F3 bouwt hiermee de drie steden. Alles is geometrie met vlakke kleuren: geen grondtextuur meer, dus haarscherp op elke afstand. */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE, S = GT.S, T = 16, TL = GT.TL;
  const R = (GT.r3d = GT.r3d || {});
  const Geo = R.Geo, hx = R.hx, mulc = R.mulc, mixc = R.mixc, PI = Math.PI, PI2 = PI * 2;
  const CHK = 256, WALKH = 1.0;
  R.walkH = WALKH;
  /* kleuren van de look (zie masterplan) */
  const COL = (R.COL = { gras: '#8cbf5a', gras2: '#9bcc64', gras3: '#7bb14e', asfalt: '#7d7886', asfalt2: '#746f7e', goot: '#67626f', stoep: '#e6d6b8', voeg: '#cdb996', band: '#d2c8b6', bandz: '#a2978a', geel: '#ffce3a', wit: '#f6f1e4', water: '#4fb3c4', hout: '#a5673a', hout2: '#7d4a2a', staal: '#b9bcc6', inkt: '#241f2c' });

  R.groundH = function (M, x, z) {
    if (M.gh) return M.gh(x, z);
    const tx = Math.floor(x / T), ty = Math.floor(z / T); if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return 0;
    const t = M.tiles[ty * M.w + tx]; return t === TL.WALK || t === TL.BRICK ? WALKH : 0;
  };

  let MATS = null;
  R.materials = function () {
    if (MATS) return MATS;
    const TN = R.toon, B = (o) => new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true }, o));
    MATS = {
      plain: TN.mat({}), gras: TN.mat({ polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 16 }), vlek: TN.mat({ depthTest: false, depthWrite: false }), deco: TN.mat({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), rond: TN.mat({ trap: 'mens' }),
      lijnG: TN.line('big', false), lijnK: TN.line('small', false), luif: TN.luifel(), lijnL: TN.luifelLijn(),
      ver: B({}),
      lit: B({ transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      sign: B({ map: null }),
      pools: B({ map: null, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    };
    return MATS;
  };

  /* camera laag bij de grond (titelscherm, derde persoon): voorwerpen ook van binnen en van onderen kleuren. Staat de camera er vlak tegenaan, dan zag je anders de zwarte binnenkant van de contour. */
  let vol = false; R.volDyn = [];
  R.vol = function (aan) {
    if (aan === vol && R.vol.n === R.volDyn.length) return; R.vol.n = R.volDyn.length; vol = aan; const M = R.materials();
    for (const m of [M.plain, M.luif, M.rond].concat(R.volDyn)) { m.side = aan ? THREE.DoubleSide : THREE.FrontSide; m.shadowSide = THREE.BackSide; m.defines = Object.assign({}, m.defines); if (aan) m.defines.TWEE = ''; else delete m.defines.TWEE; m.needsUpdate = true; }
  };

  /* gesloten of open kromme door stuurpunten, op gelijke afstanden bemonsterd: [x, z, normaal-x, normaal-z, afstand] */
  R.spline = function (P, closed, step) {
    const n = P.length, raw = [], g = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
      raw.push([f(0), f(1)]);
    }
    if (closed) raw.push(raw[0]); else raw.push(P[n - 1]);
    let len = 0; for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const N = Math.max(4, Math.round(len / step)), out = []; let j = 0, acc = 0;
    for (let i = 0; i < N + (closed ? 0 : 1); i++) {
      const want = i * len / N; let sl = Math.hypot(raw[j + 1][0] - raw[j][0], raw[j + 1][1] - raw[j][1]);
      while (acc + sl < want && j < raw.length - 2) { acc += sl; j++; sl = Math.hypot(raw[j + 1][0] - raw[j][0], raw[j + 1][1] - raw[j][1]); }
      const t = sl ? (want - acc) / sl : 0; out.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * t, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * t, 0, 0, want]);
    }
    for (let i = 0; i < out.length; i++) { const a = out[closed ? (i + out.length - 1) % out.length : Math.max(0, i - 1)], b = out[closed ? (i + 1) % out.length : Math.min(out.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; out[i][2] = -dz / l; out[i][3] = dx / l; }
    out.len = len; out.closed = closed; return out;
  };

  R.buildWorld = function (M) {
    M.daken = [];   // luifels, afdaken, parasols en boomkruinen waar je onderdoor loopt
    const MT = R.materials(), group = new THREE.Group(), chunks = new Map(), signs = R.tex.signs(), signGeo = new Geo(), litGeo = new Geo(), schGeo = (R.schGeo = new Geo()), lamps = [], hyd = [], rnd = GT.seeded(M.C.seed || 7);
    const G = (mat, x, z) => { const k = Math.floor(x / CHK) + ',' + Math.floor(z / CHK); let c = chunks.get(k); if (!c) { c = {}; chunks.set(k, c); } return c[mat] || (c[mat] = new Geo()); };
    const rr = (a, b) => a + rnd() * (b - a), pick = (a) => a[(rnd() * a.length) | 0];
    const UP = [0, 1, 0], UP3 = [UP, UP, UP];

    /* ===== grond ===== */
    { const g = new Geo(), X = 1500; const st = 250; for (let x = -X; x < M.pw + X; x += st) for (let z = -X; z < M.ph + X; z += st) g.quad([x, 0, z + st], [x + st, 0, z + st], [x + st, 0, z], [x, 0, z], hx(COL.gras)); const m = new THREE.Mesh(g.build(), MT.gras); m.renderOrder = -3; m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
    // grote lichte en donkere vlekken in het gras en losse polletjes
    const opp = M.pw * M.ph / 786432, zone = (x, z) => { const q = M.zoneOp ? M.zoneOp(x, z) : null; return !!q && q !== 'park'; }, vrij = M.road ? (x, z, m) => M.road(x, z) > m && !zone(x, z) : (x, z) => { const a = Math.floor(x / T), b = Math.floor(z / T); return a < 0 || b < 0 || a >= M.w || b >= M.h || M.tiles[b * M.w + a] === TL.GRASS; };
    for (let i = 0; i < 90 * opp; i++) { const x = rr(-60, M.pw + 60), z = rr(-60, M.ph + 60), r = rr(12, 42); if (M.zoneOp && [[0, 0], [r, 0], [-r, 0], [0, r * 0.8], [0, -r * 0.8]].some((o) => zone(x + o[0], z + o[1]) || M.nat(x + o[0], z + o[1]))) continue; G('vlek', x, z).obj().disc(x, z, r, r * rr(0.45, 0.8), 0.02 + (i % 7) * 0.002, 14, i % 2 ? COL.gras2 : COL.gras3, 0.16, rnd); }
    const tuft = (x, z, s) => {
      const g = G('deco', x, z).obj(), c = hx(pick(['#5f9a3c', '#6ca845', '#a9d86e'])), n = 3 + ((rnd() * 3) | 0);
      for (let i = 0; i < n; i++) { const a = rr(0, PI2), l = s * rr(0.7, 1.25), dx = Math.cos(a), dz = Math.sin(a), bx = x + dx * s * 0.3, bz = z + dz * s * 0.3, w = 0.5 * s / 3.2, p = [bx - dz * w, 0, bz + dx * w], q = [bx + dz * w, 0, bz - dx * w], t = [bx + dx * l * 0.5, l, bz + dz * l * 0.5]; g.tri(p, q, t, c, c, c, null, null, null, UP, UP, UP); g.tri(q, p, t, c, c, c, null, null, null, UP, UP, UP); }
    };
    for (let i = 0; i < 560 * opp; i++) { const x = rr(-20, M.pw + 20), z = rr(-20, M.ph + 20); if (!vrij(x, z, 6) || (M.hit && M.hit(x, z))) continue; tuft(x, z, rr(2.2, 4.2)); }
    for (let i = 0; i < 40 * opp; i++) { const x = rr(0, M.pw), z = rr(0, M.ph); if (!vrij(x, z, 8) || (M.hit && M.hit(x, z))) continue; const c = pick(['#fffdf4', '#ffd84a', '#ff8fb4', '#fffdf4']); for (let k = 0; k < 5; k++) { const a = x + rr(-9, 9), b = z + rr(-7, 7), g = G('deco', a, b).obj(); g.disc(a, b, 0.95, 0.95, 1.5 + k * 0.1, 6, c); g.disc(a, b, 0.4, 0.4, 1.55 + k * 0.1, 5, c === '#ffd84a' ? '#e08a2a' : '#ffb52e'); } }

    /* ===== hulpstukken voor gevels (lokaal: gevel in het vlak z = zf, kijkt naar +z) ===== */
    const WIN = hx('#4f86a8'), WIN2 = hx('#a9e0ee'), FR = hx('#fbf6e8');
    function raam(big, small, deco, xf, x0, y0, x1, y1, z, o) {
      small = G('raam', xf[0], xf[2]);   // kozijnen: eigen groep, zonder slagschaduw en van ver weg niet getekend
      o = o || {}; const f = o.fr ? hx(o.fr) : FR, w = x1 - x0, h = y1 - y0;
      small.at(...xf); small.box(x0 - 1.1, y0 - 1.1, z - 0.4, x1 + 1.1, y1 + 1.1, z + 0.7, f); if (!o.plat) small.bevel(x0 - 2, y0 - 2.3, z - 0.2, x1 + 2, y0 - 1.1, z + 2, 0.3, o.bank || f);
      deco.at(...xf); const q = (a, b, c, d, cc, e) => deco.quad([a, b, z + 0.75 + e], [c, b, z + 0.75 + e], [c, d, z + 0.75 + e], [a, d, z + 0.75 + e], cc);
      q(x0, y0, x1, y1, o.glas ? hx(o.glas) : WIN, 0);
      const sl = h * 0.55, b = (a, c) => { const X = (v) => Math.max(x0, Math.min(x1, v)); deco.quad([X(x0 + w * a), y0, z + 0.78], [X(x0 + w * c), y0, z + 0.78], [X(x0 + w * c + sl), y1, z + 0.78], [X(x0 + w * a + sl), y1, z + 0.78], WIN2); }; b(0.12, 0.3); b(0.4, 0.47);
      if (o.gordijn) { const gc = hx(o.gordijn); for (const s of [0, 1]) { const a = s ? x1 : x0, d = s ? -1 : 1; deco.tri(...(s ? [[a, y0, z + 0.8], [a, y1, z + 0.8], [a + d * w * 0.36, y1, z + 0.8]] : [[a, y0, z + 0.8], [a + d * w * 0.36, y1, z + 0.8], [a, y1, z + 0.8]]), gc); } }
      if (o.kruis !== false) { q((x0 + x1) / 2 - 0.35, y0, (x0 + x1) / 2 + 0.35, y1, f, 0.07); if (h > 7) q(x0, y0 + h * 0.55 - 0.35, x1, y0 + h * 0.55 + 0.35, f, 0.07); }
      if (o.licht !== false && rnd() > 0.3) { litGeo.at(...xf); litGeo.quad([x0, y0, z + 0.86], [x1, y0, z + 0.86], [x1, y1, z + 0.86], [x0, y1, z + 0.86], hx(rnd() > 0.4 ? '#ffd27a' : '#ffb75a')); }
    }
    /* schuin naar achteren leunend bord met (pixelart) tekst en een dikke lijst */
    function bord(g, xf, text, col, cx, y, z, w, tilt, lijst, dik) {
      const r = signs.add(text, col), uv = signs.uv(r), h = r.uh * (w / r.uw), a = tilt * PI / 180, ca = Math.cos(a), sa = Math.sin(a), p = (x, u, v) => [cx + x, y + u * ca + v * sa, z - u * sa + v * ca], m = 1.6, D = dik || 2.4;
      g.at(...xf); const c = hx(lijst), X = w / 2 + m, U = h + m; const F0 = p(-X, -m, 0), F1 = p(X, -m, 0), F2 = p(X, U, 0), F3 = p(-X, U, 0), B0 = p(-X, -m, -D), B1 = p(X, -m, -D), B2 = p(X, U, -D), B3 = p(-X, U, -D);
      g.quad(F0, F1, F2, F3, c); g.quad(B1, B0, B3, B2, c); g.quad(F3, F2, B2, B3, c); g.quad(B0, B1, F1, F0, c); g.quad(F1, B1, B2, F2, c); g.quad(B0, F0, F3, B3, c);
      signGeo.at(...xf); signGeo.quad(p(-w / 2, 0, 0.12), p(w / 2, 0, 0.12), p(w / 2, h, 0.12), p(-w / 2, h, 0.12), [1, 1, 1], [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]);
      return { h, p };
    }

    /* ===== eettent Gekke Ahmet ===== */
    function eettent(b) {
      const k = b.key, xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = 40, D = 58, H = 30;
      const muur = hx(k.wall), dak = hx(k.roof), luif = hx(k.awning), geel = hx(k.signCol), saus = hx('#e2261a');
      // plein ervoor
      d.at(...xf); { const z0 = -4, z1 = 27; d.quad([-W - 8, 0.09, z1], [W + 8, 0.09, z1], [W + 8, 0.09, z0], [-W - 8, 0.09, z0], hx('#d98b5f')); for (let x = -W - 8; x < W + 8; x += 8) for (let z = z0; z < z1; z += 7.75) if ((Math.round((x + W + 8) / 8) + Math.round((z - z0) / 7.75)) % 2) d.quad([x, 0.11, z + 7.75], [x + 8, 0.11, z + 7.75], [x + 8, 0.11, z], [x, 0.11, z], hx('#cf7a4d')); }
      // romp, plint en dak
      g.at(...xf); g.bevel(-W, 0, -D, W, H, 0, 1.1, muur);
      g.at(...xf); g.bevel(-W - 0.8, 0, -D - 0.8, W + 0.8, 4, 0.8, 0.5, '#a8402c');
      g.at(...xf); g.bevel(-W - 2.6, H - 1, -D - 2.6, W + 2.6, H + 3.6, 2.8, 1.1, dak, { top: mixc(dak, [1, 0.75, 0.55], 0.32), bottom: true });
      g.at(...xf); g.bevel(-W + 2, H + 3.4, -D + 2, W - 2, H + 3.7, -2, 0.1, '#8a3428');
      // teringhete saus loopt over de dakrand
      { const n = 17; d.at(...xf); for (let i = 0; i < n; i++) { const w = (2 * W + 1) / n, x = -W - 0.5 + i * w, l = [2.6, 6.2, 3.4, 4.6, 7.4, 2.9, 5.2][(i * 5) % 7], z = 2.95, r = w * 0.42, cx = x + w / 2; d.quad([cx - w / 2, H + 1.6, z], [cx + w / 2, H + 1.6, z], [cx + w / 2, H + 3, z], [cx - w / 2, H + 3, z], saus); d.quad([cx - r, H + 1.7 - l, z], [cx + r, H + 1.7 - l, z], [cx + r, H + 1.8, z], [cx - r, H + 1.8, z], saus); for (let q = 0; q < 6; q++) { const a0 = PI + q / 6 * PI, a1 = PI + (q + 1) / 6 * PI; d.tri([cx, H + 1.72 - l, z], [cx + Math.cos(a0) * r, H + 1.72 - l + Math.sin(a0) * r, z], [cx + Math.cos(a1) * r, H + 1.72 - l + Math.sin(a1) * r, z], saus); } d.quad([cx - r * 0.55, H + 1.8 - l, z + 0.06], [cx - r * 0.2, H + 1.8 - l, z + 0.06], [cx - r * 0.2, H + 1.2, z + 0.06], [cx - r * 0.55, H + 1.2, z + 0.06], hx('#ff8d74')); } }
      // luifel: golvende rand, dikke strepen
      schGeo.at(...xf).quad([-W + 2, 20.9, 13.05], [W - 2, 20.9, 13.05], [W - 2, 25, 13.05], [-W + 2, 25, 13.05], [0, 0, 0]);
      { const l = G('luif', b.x, b.z), n = 9, x0 = (M.daken.push({ x: b.x, z: b.z, c: Math.cos(b.a), s: Math.sin(b.a), x0: -W + 2, x1: W - 2, z1: 13, h: 21.8 }), -W + 2), sw = (2 * W - 4) / n, yA = 28.2, yB = 24.8, zB = 13; for (let i = 0; i < n; i++) { const c = i % 2 ? hx('#fffaf0') : luif, a = x0 + i * sw, e = a + sw, m = (a + e) / 2; l.at(...xf);
        l.quad([a, yB, zB], [e, yB, zB], [e, yA, 0.4], [a, yA, 0.4], c); l.quad([a, yA - 0.8, 0.4], [e, yA - 0.8, 0.4], [e, yB - 0.8, zB], [a, yB - 0.8, zB], mulc(c, 0.8)); l.quad([a, yB - 0.8, zB], [e, yB - 0.8, zB], [e, yB, zB], [a, yB, zB], c);
        l.at(...xf); for (let q = 0; q < 8; q++) { const t0 = PI + q / 8 * PI, t1 = PI + (q + 1) / 8 * PI, P = (t) => [m + Math.cos(t) * sw / 2, yB - 0.7 + Math.sin(t) * 2.3, zB + 0.05]; l.tri([m, yB - 0.7, zB + 0.05], P(t0), P(t1), mulc(c, 0.94)); l.tri([m, yB - 0.7, zB + 0.05], P(t1), P(t0), mulc(c, 0.7)); } } }
      // uitgifteraam: warm verlicht, met wat erin staat
      const u0 = -34, u1 = 4, uy = 7.2, ut = 16.6; s.at(...xf); s.box(u0 - 1.4, uy - 1, -0.3, u1 + 1.4, ut + 1, 1.1, '#8f2f22'); d.at(...xf);
      const q2 = (a, b0, c, e, cc, z) => d.quad([a, b0, z], [c, b0, z], [c, e, z], [a, e, z], hx(cc));
      q2(u0, uy, u1, ut, '#6e2b2a', 1.15); q2(u0, uy + 5.8, u1, ut, '#f3a83f', 1.17); q2(u0, uy + 5.2, u1, uy + 5.8, '#ffe3a0', 1.18);
      [['#e2261a', 3], ['#f6f1e4', 6.6], ['#3f9d4a', 10.2], ['#ffce3a', 13.4], ['#e2261a', 27], ['#6fb9d8', 30.4]].forEach((f) => { const x = u0 + f[1]; q2(x, uy + 5.8, x + 2.4, uy + 8.4, f[0], 1.2); q2(x + 0.7, uy + 8.4, x + 1.7, uy + 9.2, f[0], 1.2); });   // sausflessen
      { const x = u0 + 21, y = uy + 0.2; [[1.6, 0], [2.6, 1.8], [3.3, 3.6], [3.6, 5.4], [2.6, 7.2]].forEach((e, i, A) => { if (i === A.length - 1) return; const n = A[i + 1]; d.quad([x - e[0], y + e[1], 1.22], [x + e[0], y + e[1], 1.22], [x + n[0], y + n[1], 1.22], [x - n[0], y + n[1], 1.22], hx(i % 2 ? '#b5602c' : '#8f4422')); }); q2(x - 0.4, y + 7.2, x + 0.4, ut, '#d6d8dc', 1.21); }
      litGeo.at(...xf); litGeo.quad([u0, uy, 1.3], [u1, uy, 1.3], [u1, ut, 1.3], [u0, ut, 1.3], [1, 0.72, 0.32]);
      g.at(...xf); g.bevel(u0 - 2, uy - 2.4, 0, u1 + 2, uy - 0.2, 5.4, 0.5, '#e8e3d8', { bottom: true }); s.at(...xf); s.box(u0 + 1, 3.6, 0.6, u1 - 1, uy - 2.2, 1.6, luif);
      // toonbankspullen: servethouder, fles saus, bakje friet
      s.at(...xf); s.cyl(u0 + 5, 3.2, 0.9, uy - 0.2, uy + 2.6, 9, '#e2261a'); s.at(...xf); s.cone(u0 + 5, 3.2, 0.7, uy + 2.6, uy + 4, 8, '#f6f1e4'); s.at(...xf); s.bevel(u1 - 9, uy - 0.2, 2.2, u1 - 5.6, uy + 2, 4.4, 0.3, '#f6f1e4'); d.at(...xf); for (let i = 0; i < 5; i++) d.box(u1 - 8.6 + i * 0.62, uy + 1.6, 2.7 + (i % 2) * 0.6, u1 - 8.2 + i * 0.62, uy + 3.2 + (i % 3) * 0.5, 3.1 + (i % 2) * 0.6, COL.geel);
      // deur
      s.at(...xf); s.box(10.4, 0, -0.3, 22.6, 17.2, 0.9, '#8f2f22'); d.at(...xf); q2(11.6, 0.6, 21.4, 16, '#d8452f', 0.95); q2(12.8, 5, 20.2, 14.8, '#4f86a8', 1.0); d.quad([13.8, 5, 1.03], [15.4, 5, 1.03], [20, 14.8, 1.03], [18.4, 14.8, 1.03], WIN2); q2(19.9, 6.6, 20.8, 10, '#ffce3a', 1.06); q2(12.8, 1.8, 20.2, 3.6, '#a92f22', 1.0); s.at(...xf); s.bevel(9.5, 0, 0.5, 23.5, 1, 6, 0.3, '#c9c0b0');
      // menubord met plaatjes
      s.at(...xf); s.bevel(26, 5.2, 0, 37.4, 17, 1.5, 0.3, '#2b2632'); d.at(...xf); { const z = 1.6; q2(27.2, 6.2, 36.2, 16, '#3b3546', z); const c = 31.7;
        d.quad([c - 1.8, 11.2, z + 0.06], [c + 1.8, 11.2, z + 0.06], [c + 2.5, 13.4, z + 0.06], [c - 2.5, 13.4, z + 0.06], hx('#e2261a')); for (let i = 0; i < 6; i++) q2(c - 2.2 + i * 0.75, 13.2, c - 1.7 + i * 0.75, 14.6 + (i % 3) * 0.4, '#ffce3a', z + 0.04);
        d.quad([c - 2.6, 7.4, z + 0.06], [c - 1.4, 6.9, z + 0.06], [c + 2.6, 9.0, z + 0.06], [c + 1.8, 10.2, z + 0.06], hx('#e6cf7c')); d.quad([c - 2.6, 7.4, z + 0.09], [c - 1.4, 6.9, z + 0.09], [c - 0.1, 7.58, z + 0.09], [c - 1.0, 8.42, z + 0.09], hx('#cfd4da')); q2(c + 1.7, 9.4, c + 2.7, 10.4, '#3f9d4a', z + 0.08); }
      // groot dakbord met lampjes
      const bt = bord(g, xf, String(k.sign).toUpperCase(), k.signCol, 7, H + 7, -5, 60, 16, '#2b2632', 3); for (const x of [-18, 32]) { s.at(...xf); s.box(x - 0.8, H + 3, -8.6, x + 0.8, H + 7.4, -7, COL.inkt); }
      { let i = 0; const lamp = (x, u) => { const p = bt.p(x, u, 0.5); d.at(...xf); d.blob(p[0], p[1], p[2], 0.72, 0.72, 0.72, i++ % 2 ? '#fff3c4' : '#ffb52e', 1); }; for (let x = -30; x <= 30; x += 5) { lamp(x + 7 - 7, -0.8); lamp(x, bt.h + 0.8); } for (let u = 3; u < bt.h; u += 4) { lamp(-30.8, u); lamp(30.8, u); } }
      // voet en hitte-element van het reuzenspit op het dak (het spit zelf draait, zie dyn)
      const sp = [-25, -34]; g.at(...xf); g.lathe(sp[0], sp[1], [[11, H + 3.5, '#8a8792'], [11.5, H + 5, '#c9ccd4'], [10.6, H + 6, '#c9ccd4'], [0, H + 6, '#c9ccd4']], 20, COL.staal); g.at(...xf); g.bevel(sp[0] - 9, H + 3.5, sp[1] - 16.5, sp[0] + 9, H + 36, sp[1] - 12.5, 0.8, '#77727f'); d.at(...xf); for (let i = 0; i < 5; i++) { const y = H + 9 + i * 5; d.quad([sp[0] - 7.4, y, sp[1] - 12.3], [sp[0] + 7.4, y, sp[1] - 12.3], [sp[0] + 7.4, y + 3.2, sp[1] - 12.3], [sp[0] - 7.4, y + 3.2, sp[1] - 12.3], hx(i % 2 ? '#ff7a2a' : '#ffab3a')); }
      s.at(...xf); s.box(sp[0] - 1.2, H + 35, sp[1] - 14, sp[0] + 1.2, H + 36.4, sp[1] + 1, '#77727f');
      // afvoerpijp, zijramen, gasflessen, kratten, vuilnisbak
      s.at(...xf); s.lathe(26, -38, [[2.6, H + 3.4], [2.6, H + 13]], 12, COL.staal); s.at(...xf); s.lathe(26, -38, [[4, H + 13], [3.6, H + 14.6], [0.4, H + 16.4], [0, H + 16.4]], 12, '#8d8a96');
      s.at(...xf); s.bevel(8, H + 3.6, -52, 20, H + 10, -40, 0.5, '#cdd0d6'); d.at(...xf); d.disc(14, -46, 4, 4, H + 10.06, 14, '#4a4652'); d.disc(14, -46, 1.2, 1.2, H + 10.1, 8, '#cdd0d6');
      const zij = [b.x + Math.cos(b.a) * W, 0, b.z + Math.sin(b.a) * W, b.a - PI / 2]; raam(g, s, d, zij, 14, 9, 28, 17, 0, { fr: '#fff4dc' });
      const zijW = [b.x - Math.cos(b.a) * W, 0, b.z - Math.sin(b.a) * W, b.a + PI / 2]; raam(g, s, d, zijW, -30, 9, -16, 17, 0, { fr: '#fff4dc' });
      for (const o of [[W + 5, -8, '#e2261a'], [W + 5, -13.6, '#3a7bd5']]) { s.at(...xf); s.lathe(o[0], o[1], [[2.3, 0], [2.4, 7.4], [1.5, 9], [0.7, 9.4], [0.7, 10.6], [0, 10.6]], 12, o[2]); }
      [[W + 5, -24, 0], [W + 5.6, -24.5, 5]].forEach((o) => { s.at(...xf); s.box(o[0] - 3.6, o[2], o[1] - 3, o[0] + 3.6, o[2] + 4.6, o[1] + 3, '#c98a3a'); d.at(...xf); d.box(o[0] - 3.7, o[2] + 1.6, o[1] - 3.1, o[0] + 3.7, o[2] + 2.4, o[1] + 3.1, '#8f5a24'); });
      const wp = (x, y, z) => [b.x + x * Math.cos(b.a) - z * Math.sin(b.a), y, b.z + x * Math.sin(b.a) + z * Math.cos(b.a)];
      scene3.spit = wp(sp[0], H + 6, sp[1]); scene3.rook = wp(26, H + 17, -38); lamps.push([...wp(-15, 14, 8), 1.6]);
    }

    /* ===== woonhuis ===== */
    function huis(b) {
      const k = b.key, xf = [b.x, 0, b.z, b.a], g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), W = b.w / 2, D = b.d, laag = b.laag, H = laag ? 16 : 25, rise = laag ? 9 : 17, dh = laag ? 13.4 : 16.6, r0 = laag ? 6 : 8.6, r1 = laag ? 12.6 : 18.6, muur = hx(k.wall), dak = hx(k.roof);
      s.at(...xf); s.box(-W, 0, -D, W, H, 0, muur); s.gableEnds(-W, -D, W, 0, H, rise, muur);
      s.at(...xf); s.box(-W - 0.6, 0, -D - 0.6, W + 0.6, 3, 0.6, mulc(muur, 0.7)); s.at(...xf); s.gable(-W, -D, W, 0, H, rise, dak, { edge: mulc(dak, 0.72), ovx: 3, ovz: 4 });
      d.at(...xf); for (let i = 1; i < 5; i++) { const t = i / 5, y = H - 4 * rise / (D / 2) + (rise + 4 * rise / (D / 2)) * t + 2.3, z = 4 - (4 + D / 2) * t; for (const m of [1]) d.quad([-W - 2.6, y, z], [W + 2.6, y, z], [W + 2.6, y + 0.5, z - 0.5 * D / 2 / rise], [-W - 2.6, y + 0.5, z - 0.5 * D / 2 / rise], mulc(dak, 0.8)); }
      s.at(...xf); s.box(W * 0.35, H + 4, -D * 0.62, W * 0.35 + 7, H + rise + 9, -D * 0.62 + 6, '#b0553f'); s.at(...xf); s.bevel(W * 0.35 - 1, H + rise + 9, -D * 0.62 - 1, W * 0.35 + 8, H + rise + 11, -D * 0.62 + 7, 0.4, '#d9cdb8'); d.at(...xf); d.quad([W * 0.35 + 1, H + rise + 11.1, -D * 0.62 + 5], [W * 0.35 + 6, H + rise + 11.1, -D * 0.62 + 5], [W * 0.35 + 6, H + rise + 11.1, -D * 0.62 + 1], [W * 0.35 + 1, H + rise + 11.1, -D * 0.62 + 1], hx(COL.inkt));
      const dx = b.dx || 0, dc = hx(k.doorCol || '#c8402a');
      s.at(...xf); s.box(dx - 5.6, 0, -0.3, dx + 5.6, dh, 0.9, FR); d.at(...xf); const q = (a, y0, c, y1, cc, z) => d.quad([a, y0, z], [c, y0, z], [c, y1, z], [a, y1, z], cc); q(dx - 4.4, 1, dx + 4.4, dh - 1.2, dc, 0.95); q(dx - 3, dh - 6, dx + 3, dh - 2.6, WIN, 1); q(dx - 3, 2.6, dx + 3, dh - 7.4, mulc(dc, 0.8), 1); q(dx + 2.8, 8, dx + 3.8, 9, hx(COL.geel), 1.05);
      s.at(...xf); s.bevel(dx - 7, 0, 0.5, dx + 7, 1.2, 6, 0.3, '#cfc6b6'); s.at(...xf); if (!laag) s.gable(dx - 6.4, 0.4, dx + 6.4, 7.4, 22.4, 3, dak, { ovx: 1, ovz: 0.6, th: 1.2 });
      const rs = [[-W + 5, dx - 9], [dx + 9, W - 5]]; rs.forEach((r) => { const m = (r[0] + r[1]) / 2, h = Math.min(7.5, (r[1] - r[0]) / 2 - 3.4); if (h < 3) return; raam(g, s, d, xf, m - h, r0, m + h, r1, 0, { gordijn: '#fff6e2' }); if (k.shutters && !laag) for (const q3 of [-1, 1]) { s.at(...xf); s.box(m + q3 * (h + 3) - 1.7, 7.6, 0, m + q3 * (h + 3) + 1.7, 19.6, 0.9, k.shutters); d.at(...xf); for (let i = 0; i < 5; i++) d.quad([m + q3 * (h + 3) - 1.1, 9 + i * 2.1, 0.95], [m + q3 * (h + 3) + 1.1, 9 + i * 2.1, 0.95], [m + q3 * (h + 3) + 1.1, 9.6 + i * 2.1, 0.95], [m + q3 * (h + 3) - 1.1, 9.6 + i * 2.1, 0.95], mulc(hx(k.shutters), 0.7)); } });
      for (const sd of [1, -1]) { const z = [b.x + sd * Math.cos(b.a) * W, 0, b.z + sd * Math.sin(b.a) * W, b.a - sd * PI / 2]; raam(g, s, d, z, sd * D / 2 - 5, r0, sd * D / 2 + 5, r1, 0, { gordijn: '#fff6e2' }); }
      const bk = [b.x + Math.sin(b.a) * D, 0, b.z - Math.cos(b.a) * D, b.a + PI]; raam(g, s, d, bk, -W * 0.62 - 6, r0, -W * 0.62 + 6, r1, 0, { gordijn: '#fff6e2' }); raam(g, s, d, bk, W * 0.5 - 6, r0, W * 0.5 + 6, r1, 0, { gordijn: '#fff6e2' }); s.at(...bk); s.box(-5, 0, -0.3, 5, dh - 1, 0.8, FR); d.at(...bk); d.quad([-4, 0.8, 0.86], [4, 0.8, 0.86], [4, dh - 2, 0.86], [-4, dh - 2, 0.86], mulc(dc, 0.85)); d.quad([-2.8, dh - 7, 0.92], [2.8, dh - 7, 0.92], [2.8, dh - 3.4, 0.92], [-2.8, dh - 3.4, 0.92], WIN);
    }

    /* ===== bomen en struiken ===== */
    /* bolletjes in elkaar: alles wat binnen een andere bol valt zie je toch nooit, dus dat gaat er meteen uit */
    function bollen(g, xf, B) {
      const h = new Geo(); g.at(...xf);
      B.forEach((b, i) => { h.p.length = h.n.length = h.c.length = h.u.length = h.o.length = 0; h.blob(...b); g.obj(); const bin = (k) => B.some((e, j) => j !== i && ((h.p[k] - e[0]) / e[3]) ** 2 + ((h.p[k + 1] - e[1]) / e[4]) ** 2 + ((h.p[k + 2] - e[2]) / e[5]) ** 2 < 0.8);
        for (let k = 0; k < h.p.length; k += 9) { if (bin(k) && bin(k + 3) && bin(k + 6)) continue; const v = (a, m) => [a[m], a[m + 1], a[m + 2]]; g.tri(v(h.p, k), v(h.p, k + 3), v(h.p, k + 6), v(h.c, k), v(h.c, k + 3), v(h.c, k + 6), null, null, null, v(h.n, k), v(h.n, k + 3), v(h.n, k + 6)); } });
    }
    function boom(q) {
      const x = q.x, z = q.y, s = q.s || 1, g = G('groen', x, z), t = G('small', x, z), se = (x * 7 + z * 13) % 97, c = q.c || 0, K = [['#5aa544', '#6fba4c', '#8ace58'], ['#4a9a52', '#5cb05a', '#7cc766'], ['#d8842e', '#eba03a', '#f6bc4e']][c];
      const op = Math.max(0, 23 - 13 * s); M.daken.push({ x, z, r: 12 * s, h: 13 * s + op });   // kruin boven hoofdhoogte: je loopt eronderdoor
      t.at(x, 0, z, se); t.lathe(0, 0, [[3.6 * s, 0], [2.3 * s, 2.4 * s], [1.75 * s, 8 * s], [1.9 * s, 16 * s + op * 0.8], [2.4 * s, 20 * s + op]], 8, COL.hout2);
      const B = [[0, 25, 0, 12.5, 10.5, 12, 0, 2], [8, 20, 4, 8, 7, 8, 0, 2], [-8, 21, 5, 8, 7, 7.5, 0, 2], [1, 21, -8, 9, 7.5, 7.5, 0, 2], [-4, 32, 2, 8.5, 7, 8, 1, 2], [5, 31, -2, 7.5, 6.5, 7, 1, 2], [0, 36.5, 0, 5.6, 4.4, 5.4, 2, 2]];
      bollen(g, [x, 0, z, se * 1.3], B.map((b, i) => [b[0] * s, b[1] * s + op, b[2] * s, b[3] * s, b[4] * s, b[5] * s, K[b[6]], b[7], 0.055, se + i]));
    }
    function struik(q) { const x = q.x, z = q.y, g = G('groen', x, z), s = q.s || 1, se = (x * 3 + z) % 31; [[0, 3.2, 0, 5.6, 4.4, 4.6, '#5aa544'], [4.6, 2.6, 0.8, 3.8, 3.3, 3.6, '#6fba4c'], [-4.4, 2.5, 1, 3.6, 3.1, 3.4, '#4f9a40']].forEach((b, i, A) => { if (!i) bollen(g, [x, 0, z, se], A.map((c, k) => [c[0] * s, c[1] * s, c[2] * s, c[3] * s, c[4] * s, c[5] * s, c[6], k ? 1 : 2, 0.06, se + k])); }); }

    /* ===== straatspullen ===== */
    function ding(q) {
      const x = q.x, z = q.y, e = R.groundH(M, x, z), xf = [x, e, z, q.a || 0], s = G('small', x, z), d = G('deco', x, z), B = (a, b, c, f, g2, h, col, o) => { s.at(...xf); s.box(a, b, c, f, g2, h, col, o); };
      switch (q.kind) {
        case 'lamp': case 'light': {   // lantaarn: buigt over de weg (lokale +z)
          s.at(...xf); s.lathe(0, 0, [[2.2, 0], [2.1, 1.6], [1.1, 3], [0.8, 20], [0.7, 33]], 9, '#4b5a72'); const pt = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; pt.push([0, 33 + Math.sin(a) * 6, 8 - Math.cos(a) * 8]); }
          for (let i = 0; i < 6; i++) { const a = pt[i], b = pt[i + 1], r = 0.62; s.obj(); s.quad([-r, a[1] - r, a[2]], [-r, a[1] + r, a[2]], [-r, b[1] + r, b[2]], [-r, b[1] - r, b[2]], hx('#4b5a72')); s.quad([r, a[1] + r, a[2]], [r, a[1] - r, a[2]], [r, b[1] - r, b[2]], [r, b[1] + r, b[2]], hx('#4b5a72')); s.quad([-r, a[1] + r, a[2]], [r, a[1] + r, a[2]], [r, b[1] + r, b[2]], [-r, b[1] + r, b[2]], hx('#4b5a72')); s.quad([r, a[1] - r, a[2] + r], [-r, a[1] - r, a[2] + r], [-r, b[1] - r, b[2]], [r, b[1] - r, b[2]], hx('#4b5a72')); }
          s.at(...xf); s.bevel(-2.2, 37.4, 6.5, 2.2, 40, 14, 0.6, '#5d6d88', { bottom: true }); d.at(...xf); d.box(-1.7, 36.9, 7.4, 1.7, 37.5, 13.2, '#fff3c4', { skip: 't' }); lamps.push([x - Math.sin(q.a || 0) * 10, e + 36, z + Math.cos(q.a || 0) * 10, 1.3]); break;
        }
        case 'hydrant': hyd.push(q); break;
        case 'bench': for (let i = 0; i < 3; i++) B(-9, 3.6, -2.4 + i * 1.7, 9, 4.4, -1.1 + i * 1.7, COL.hout); for (let i = 0; i < 2; i++) B(-9, 5.6 + i * 2.1, -3.2, 9, 7.2 + i * 2.1, -2.5, COL.hout); for (const k of [-7, 7]) { B(k - 0.6, 0, -2.6, k + 0.6, 3.6, 2.2, '#4b4652'); B(k - 0.6, 3.6, -3.4, k + 0.6, 9.6, -3.1, '#4b4652'); } break;
        case 'bin': s.at(...xf); s.lathe(0, 0, [[2.5, 0], [3.1, 7.6]], 12, '#3f7d5a'); s.at(...xf); s.lathe(0, 0, [[3.5, 7.4], [3.5, 8.4], [2.4, 9.6], [0, 9.9]], 12, '#2f5f46'); d.at(...xf); d.box(-1.3, 5.2, 2.6, 1.3, 6.6, 3.3, COL.inkt); break;
        case 'mailbox': B(-0.7, 0, -0.7, 0.7, 7, 0.7, COL.hout2); s.at(...xf); s.bevel(-2.6, 7, -3.6, 2.6, 12, 3.6, 1.3, '#d8452f', { bottom: true }); break;
        case 'picnic': M.daken.push({ x: q.x, z: q.y, r: 14, h: 23 }); for (let i = 0; i < 4; i++) B(-10, 7, -4.4 + i * 2.25, 10, 7.9, -2.5 + i * 2.25, COL.hout); for (const k of [-8, 8]) { B(-10, 3.8, k - 1.5, 10, 4.7, k + 1.5, COL.hout); } for (const k of [-6.5, 6.5]) { B(k - 0.7, 0, -8.6, k + 0.7, 3.8, 8.6, COL.hout2, { skip: 'b' }); B(k - 0.7, 3.8, -1, k + 0.7, 7, 1, COL.hout2); }
          s.at(...xf); s.lathe(0, 0, [[0.5, 7.9], [0.5, 26]], 6, '#f6f1e4'); s.at(...xf); s.cone(0, 0, 14, 24.4, 31.4, 10, '#e2432f', { alt: '#fffaf0' }); s.at(...xf); for (let i = 0; i < 10; i++) { const a0 = i / 10 * PI2, a1 = (i + 1) / 10 * PI2; s.tri([0, 24.4, 0], [Math.cos(a0) * 14, 24.4, Math.sin(a0) * 14], [Math.cos(a1) * 14, 24.4, Math.sin(a1) * 14], hx('#cfc4b4')); s.quad([Math.cos(a1) * 14, 23, Math.sin(a1) * 14], [Math.cos(a0) * 14, 23, Math.sin(a0) * 14], [Math.cos(a0) * 14, 24.4, Math.sin(a0) * 14], [Math.cos(a1) * 14, 24.4, Math.sin(a1) * 14], hx(i % 2 ? '#e8e0d0' : '#b93424')); }
          s.at(...xf); s.cyl(3.4, 0.8, 0.8, 7.9, 10.2, 8, '#e2261a'); s.at(...xf); s.bevel(-5, 7.9, -1.6, -1.6, 9, 1.2, 0.2, '#fffaf0'); break;
        case 'fence': { const n = q.n || 5; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 4; s.at(...xf); s.box(a - 1.3, 0, -0.5, a + 1.3, 7.4, 0.5, '#fffaf0'); s.obj(); s.tri([a - 1.3, 7.4, 0.5], [a + 1.3, 7.4, 0.5], [a, 9, 0.5], hx('#fffaf0')); s.tri([a + 1.3, 7.4, -0.5], [a - 1.3, 7.4, -0.5], [a, 9, -0.5], hx('#fffaf0')); } B(-n * 2, 2.4, -1.1, n * 2, 3.6, -0.5, '#e6dcc6'); B(-n * 2, 5.2, -1.1, n * 2, 6.4, -0.5, '#e6dcc6'); break; }
        case 'gnome': s.at(...xf); s.lathe(0, 0, [[1.7, 0, '#3a5fc8'], [1.5, 3.6, '#3a5fc8'], [1.0, 4.4, '#e8b890'], [1.3, 5.4, '#e8b890'], [1.1, 6.2, '#e2261a'], [1.7, 6.3, '#e2261a'], [0, 11, '#e2261a']], 10, '#3a5fc8'); s.at(...xf); s.cone(0, 1, 1.1, 2.6, 5.2, 8, '#fffaf0'); break;
        default: stad.ding(q); break;
      }
    }

    const scene3 = {};
    const stad = R.stadBouw({ M, G, rr, pick, rnd, signs, signGeo, litGeo, lamps, raam, bord, group, MT, COL }); if (M.net) { stad.zones(); stad.wegen(); } else stad.oud();
    M.gebouwen.forEach((b) => (b.soort === 'eettent' ? eettent(b) : b.soort === 'huis' ? huis(b) : b.soort === 'winkel' ? stad.winkel(b) : stad.tilly[b.soort] ? stad.tilly[b.soort](b) : stad.flat(b)));
    if (M.net && M.C.gracht) { stad.tilly.gracht(); stad.tilly.muren(); if (stad.tilly.schotel) { stad.tilly.schotel(); stad.tilly.horizon(); } }
    M.statics.forEach((q) => { if (q.k === 't') boom(q); else if (q.kind === 'bush') struik(q); else if (q.k === 'p') ding(q); });

    stad.verte();

    /* ===== brandkranen: eigen mesh, herbouwd zodra er een kapot gaat ===== */
    const hydG = new THREE.Group(); group.add(hydG);
    function buildHyd() {
      const g = new Geo(); hyd.forEach((q) => { const e = R.groundH(M, q.x, q.y); g.at(q.x, e, q.y, q.a || 0); if (q.broken) { g.lathe(0, 0, [[2.6, 0], [2.6, 1], [1.8, 1.2], [1.9, 2.6], [1.1, 3.1], [0, 3.1]], 10, '#c8241c'); return; }
        g.lathe(0, 0, [[2.7, 0], [2.7, 1.1], [1.9, 1.3], [1.9, 6.4], [2.6, 6.6], [2.5, 7.4], [1.7, 8.8], [0.7, 9.5], [0.6, 10.3], [0, 10.4]], 12, '#e2302a'); for (const s of [-1, 1]) { g.at(q.x, e, q.y, q.a || 0); g.box(s * 2.2 - 1.2, 3.8, -1, s * 2.2 + 1.2, 5.8, 1, '#ffce3a'); } g.at(q.x, e, q.y, q.a || 0); g.box(-1.1, 3.5, 1.4, 1.1, 5.6, 2.9, '#ffce3a'); });
      hydG.children.slice().forEach((m) => { m.geometry.dispose(); hydG.remove(m); }); if (!g.count) return;
      const geo = g.build(true), m = new THREE.Mesh(geo, MT.rond), l = new THREE.Mesh(geo, MT.lijnK); m.castShadow = m.receiveShadow = true; l.renderOrder = 1.2; hydG.add(m, l);
    }
    buildHyd();
    /* houten poort bij de fabriek: dicht of in stukken */
    const poortG = new THREE.Group(); group.add(poortG);
    function buildPoort() {
      poortG.children.slice().forEach((m) => { m.geometry.dispose(); poortG.remove(m); }); const P = M.poort; if (!P) return; const g = new Geo(), W = P.w / 2, n = 6, st = P.w / n; let z = 7;
      if (P.open) { for (let i = 0; i < 7; i++) { z = (z * 37 + 11) % 97; g.at(P.x - W + 4 + i * 4.4, 0.05 + i * 0.09, P.z + 6 + z / 97 * 16, z); g.box(-7, 0, -1.6, 7, 0.9, 1.6, i % 2 ? '#a5673a' : '#c08a50'); } for (const k of [-1, 1]) { g.at(P.x + k * (W - 1.6), 0, P.z, 0); g.box(-1.6, 0, -1.8, 1.6, k > 0 ? 14 : 9, 1.8, '#a5673a'); } }
      else {
        for (let i = 0; i < n; i++) { g.at(P.x - W + (i + 0.5) * st, 0, P.z, 0); g.box(-st / 2 + 0.15, 0.4, -1, st / 2 - 0.15, 17.5 + (i * 5 % 3) * 0.8, 1, i % 2 ? '#a5673a' : '#b9773f'); }
        for (const y of [4, 13.4]) { g.at(P.x, 0, P.z, 0); g.box(-W, y, 1, W, y + 2, 1.8, '#7d4a28'); }
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.at(P.x + Math.cos(a) * 2.6, 9.6 + Math.sin(a) * 2.6 - 1.4, P.z + 1.2, 0); g.box(-1.5, 0, 0, 1.5, 2.8, 0.5, '#ff8ad8'); } g.at(P.x, 8.4, P.z + 1.4, 0); g.box(-1.2, 0, 0, 1.2, 2.4, 0.6, '#ffce3a');   // geverfde bloem, dezelfde als op de Droomkever
      }
      const geo = g.build(true), m = new THREE.Mesh(geo, MT.plain), l = new THREE.Mesh(geo, MT.lijnK); m.castShadow = m.receiveShadow = true; l.renderOrder = 1.2; poortG.add(m, l);
    }
    buildPoort();

    /* ===== bouwdozen naar meshes: big en small krijgen een contour, deco niet ===== */
    scene3.lijnen = []; scene3.fijn = []; let vlekN = 0;   // grasvlekken: vaste tekenvolgorde direct op het gras, dus nooit flikkeren waar ze elkaar overlappen
    chunks.forEach((c) => { for (const k in c) { if (!c[k].count) continue; const lijn = k === 'big' ? MT.lijnG : k === 'luif' ? MT.lijnL : k === 'small' || k === 'groen' || k === 'raam' ? MT.lijnK : null, geo = (c[k].geo = c[k].build(!!lijn)), m = new THREE.Mesh(geo, k === 'groen' ? MT.rond : k === 'luif' ? MT.luif : k === 'deco' ? MT.deco : k === 'vlek' || k === 'grond' ? MT.vlek : MT.plain); m.castShadow = !!lijn && k !== 'raam'; m.receiveShadow = true; if (k === 'deco' || k === 'raam' || k === 'small') { geo.computeBoundingSphere(); m.userData.bol = geo.boundingSphere; m.userData.k = k; scene3.fijn.push(m); } if (k === 'gras') m.renderOrder = -3; if (k === 'vlek') m.renderOrder = -2 + (vlekN++) * 0.001; if (k === 'grond') m.renderOrder = -1.6 + (vlekN++) * 0.001;   // zand, tegels en strepen op de grond: ook op volgorde in plaats van op hoogte, anders vechten gelijke hoogtes om de voorgrond
      group.add(m); if (lijn) { const l = new THREE.Mesh(geo, lijn); l.renderOrder = 1.2; group.add(l); geo.computeBoundingSphere(); l.userData.bol = geo.boundingSphere; scene3.lijnen.push(l); } } });
    /* rechte onderrand voor de slagschaduw van luifels: onzichtbaar, werpt alleen schaduw. De boogjes van de luifel gaven een rafelige, druipende schaduw op etalages en deuren */
    if (schGeo.count) { const m = new THREE.Mesh(schGeo.build(), MT.schim || (MT.schim = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))); m.castShadow = true; group.add(m); }
    if (litGeo.count) { const m = new THREE.Mesh(litGeo.build(), MT.lit); m.renderOrder = 3; group.add(m); }
    { const t = R.tex.mk(signs.canvas, { mip: true, aniso: 4 }); t.minFilter = THREE.LinearMipmapLinearFilter; MT.sign.map = t; MT.sign.needsUpdate = true; if (signGeo.count) group.add(new THREE.Mesh(signGeo.build(), MT.sign)); }

    /* ===== lantaarnlicht ('s nachts): harde lichtkringen op de grond ===== */
    let glowPts = null; const pg = new Geo();
    lamps.forEach((l) => { const e = R.groundH(M, l[0], l[2]) + 0.35; for (const r of [30, 21]) { pg.obj(); pg.disc(l[0], l[2], r * l[3], r * l[3], e + (30 - r) * 0.01, 28, l[4] || '#5f4a22'); } });
    if (pg.count) { const m = new THREE.Mesh(pg.build(), MT.pools); m.frustumCulled = false; m.renderOrder = 2; group.add(m); }

    /* draaiend reuzenspit en rookpluim: worden elk frame getekend */
    const { M3, mul, tr, rotY } = R.mx || {}, A = M3 && M3(), t3 = M3 && M3();
    scene3.dyn = (d, fx, M2, night, inV) => {
      const q = scene3.spit; if (!q || !inV(q[0], q[2])) return;
      rotY(t3, S.time * 0.9); tr(A, q[0], q[1], q[2]); mul(A, t3, A);
      const L = [], n = 13; for (let i = 0; i <= n; i++) { const k = i / n, r = 4.4 + 5.2 * Math.pow(Math.sin(Math.min(1, k * 1.15) * PI * 0.62), 0.9) + (i % 2 ? 0.5 : -0.25) - (k > 0.9 ? 2.2 : 0), c = hx(['#8f4422', '#c06a30', '#a4552a', '#d98a45'][i % 4]); L.push([Math.sin(i * 2.4) * 0.35, 1 + k * 24, Math.cos(i * 1.9) * 0.35, 0, 1, 0, r * (1 + 0.07 * Math.sin(i * 1.3)), r * (1 - 0.07 * Math.sin(i * 1.3)), c]); }
      d.ow = 0.85; d.gl = 0.35; d.loft(A, L, 16, '#a4552a', { c0: 0.8, c1: 1, sq: 2.7 }); d.gl = 0; d.tube(A, 0, 0, 25, 30.5, 0.7, 0.7, 0.7, 0.7, '#d6d8dc', null, 8, true, false);
      d.gl = 0.6; d.sph(A, 0, 27.4, 0, 2.9, 2.1, 2.9, '#e2302a', 12, 8); d.gl = 0; d.ow = 0; for (let i = 0; i < 5; i++) { const a = i / 5 * PI2; d.sph(A, Math.cos(a) * 1.1, 29.4, Math.sin(a) * 1.1, 1.2, 0.3, 0.55, '#3f9d4a', 6, 3); }
      const rk = scene3.rook; for (let i = 0; i < 6; i++) { const p = (S.time * 0.22 + i / 6) % 1, r = (1.7 + p * 4.6) * (p > 0.75 ? (1 - p) * 4 : 1); tr(A, rk[0] + Math.sin(p * 5 + i) * 1.6 + p * 9, rk[1] + p * 24, rk[2] - p * 3); d.ow = 0.5; d.sph(A, 0, 0, 0, r, r * 0.92, r, night > 0.4 ? '#8d8aa6' : '#f4eee4', 9, 6); }
      d.ow = 1;
    };
    R.scene3 = scene3;
    return { group, lamps, glowPts, rebuildHydrants: buildHyd, rebuildPoort: buildPoort, dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (MT.sign.map) MT.sign.map.dispose(); } };
  };
})();
