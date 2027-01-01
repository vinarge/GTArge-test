/* GTArge - wegennet en stadsbouwer (F3). De wegen zijn vloeiende lijnen; tegels, botsingen, rijstroken, kruispunten en minikaart worden daaruit afgeleid.
   Een stad (city_*.js) levert alleen de gegevens: wegen, zones, water, ankers van winkels en vaste plekken. */
(function () {
  'use strict';
  const GT = window.GT, T = 16, TL = GT.TL, PI = Math.PI, C4 = 4;
  const HALF = 23, WALK = 13, RAND = HALF + WALK, LANE = 10.5;   // halve wegbreedte, stoep, rand van de stoep, rijstrook vanaf het hart
  GT.WEG = { HALF, WALK, RAND, LANE };
  const hyp = Math.hypot, clamp = GT.clamp;
  const spline = (P, closed, step) => GT.r3d.spline(P, closed, step);
  GT.inVlak = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

  /* ---------- het net: knopen, wegvakken, rijstroken en bochten over kruispunten ---------- */
  function maakNet(D, W, H) {
    const N = { nodes: [], edges: [], lanes: [], segs: [], lines: [] }, map = new Map();
    const key = (p) => p[0] + ',' + p[1];
    D.roads.forEach((r) => r.forEach((p, j) => { const k = key(p), e = map.get(k) || { x: p[0] * T, y: p[1] * T, n: 0, k }; e.n += j === 0 || j === r.length - 1 ? 1 : 2; map.set(k, e); }));
    map.forEach((e) => { if (e.n >= 3 || e.n === 1) { e.id = N.nodes.length; e.ends = []; e.cons = []; N.nodes.push(e); } });
    D.roads.forEach((r, ri) => {
      const L = spline(r.map((p) => [p[0] * T, p[1] * T]), false, 4); N.lines.push(L);
      const at = []; r.forEach((p, j) => { const n = map.get(key(p)); if (n.id == null) return; let b = 0, bd = 1e9; L.forEach((q, i) => { const d = hyp(q[0] - n.x, q[1] - n.y); if (d < bd) { bd = d; b = i; } }); at.push([j === 0 ? 0 : j === r.length - 1 ? L.length - 1 : b, n]); });
      for (let i = 0; i < at.length - 1; i++) {
        const e = { id: N.edges.length, road: ri, a: at[i][1], b: at[i + 1][1], pts: L.slice(at[i][0], at[i + 1][0] + 1), i0: at[i][0], i1: at[i + 1][0] }; e.len = e.pts[e.pts.length - 1][4] - e.pts[0][4]; N.edges.push(e);
        const h = Math.min(9, e.pts.length - 1), n = e.pts.length - 1, an = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
        e.a.ends.push({ e, start: true, ang: an(e.pts[0], e.pts[h]) }); e.b.ends.push({ e, start: false, ang: an(e.pts[n], e.pts[n - h]) });
      }
    });
    // hoe ver houdt een wegvak voor het kruispunt op (hangt af van de hoek met de buren)
    N.nodes.forEach((n) => {
      n.dood = n.ends.length === 1; n.ends.sort((p, q) => p.ang - q.ang);
      n.ends.forEach((p, i) => {
        if (n.dood) { p.trim = 0; return; }
        let t = 12; [n.ends[(i + 1) % n.ends.length], n.ends[(i + n.ends.length - 1) % n.ends.length]].forEach((q) => { const f = Math.abs(GT.angDiff(p.ang, q.ang)); t = Math.max(t, HALF / Math.tan(Math.max(0.35, f) / 2) + 9); });
        p.trim = Math.min(t, 74, p.e.len * 0.4); p.zebra = (D.zebra || []).indexOf(n.k) >= 0 && p.e.len > 190; if (p.zebra) { p.zs = p.trim + 13; p.trim += 25; }
      });
      n.r = Math.max(...n.ends.map((p) => p.trim), 0);
    });
    const seg = (pts, o) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const s = Object.assign({ id: N.segs.length, pts, cum: c, len: c[c.length - 1], next: [] }, o); N.segs.push(s); return s; };
    const op = (e, s) => { const P = e.pts, b = P[0][4]; let i = 0; while (i < P.length - 2 && P[i + 1][4] - b < s) i++; const t = clamp((s - (P[i][4] - b)) / ((P[i + 1][4] - P[i][4]) || 1), 0, 1), f = (k) => P[i][k] + (P[i + 1][k] - P[i][k]) * t; return [f(0), f(1), f(2), f(3)]; };
    N.op = op;
    N.edges.forEach((e) => {
      const ta = e.a.ends.find((q) => q.e === e && q.start).trim, tb = e.b.ends.find((q) => q.e === e && !q.start).trim, s0 = ta, s1 = e.len - tb, n = Math.max(2, Math.round((s1 - s0) / 5)), f = [], b = [];
      for (let i = 0; i <= n; i++) { const p = op(e, s0 + (s1 - s0) * i / n); f.push([p[0] + p[2] * LANE, p[1] + p[3] * LANE]); b.unshift([p[0] - p[2] * LANE, p[1] - p[3] * LANE]); }   // normaal = rechts van de rijrichting
      if (e.a.dood) { const p = f[0], q = f[1], d = hyp(q[0] - p[0], q[1] - p[1]); f.unshift([p[0] + (p[0] - q[0]) / d * 170, p[1] + (p[1] - q[1]) / d * 170]); const g = b[b.length - 1]; b.push([g[0] + (p[0] - q[0]) / d * 170, g[1] + (p[1] - q[1]) / d * 170]); }   // uitvalsweg loopt voorbij de kaartrand door
      if (e.b.dood) { const p = f[f.length - 1], q = f[f.length - 2], d = hyp(q[0] - p[0], q[1] - p[1]), ux = (p[0] - q[0]) / d * 170, uy = (p[1] - q[1]) / d * 170; f.push([p[0] + ux, p[1] + uy]); b.unshift([b[0][0] + ux, b[0][1] + uy]); }
      e.f = seg(f, { type: 'lane', e, from: e.a, to: e.b }); e.r = seg(b, { type: 'lane', e, from: e.b, to: e.a }); N.lanes.push(e.f, e.r);
      e.eind = e.a.dood ? e.a : e.b.dood ? e.b : null;
    });
    const dir = (P, i, j) => { const d = hyp(P[j][0] - P[i][0], P[j][1] - P[i][1]) || 1; return [(P[j][0] - P[i][0]) / d, (P[j][1] - P[i][1]) / d]; };
    N.nodes.forEach((n) => {
      if (n.dood) return;
      N.lanes.filter((l) => l.to === n).forEach((l) => N.lanes.filter((m) => m.from === n && m.e !== l.e).forEach((m) => {
        const A = l.pts[l.pts.length - 1], B = m.pts[0], u = dir(l.pts, l.pts.length - 2, l.pts.length - 1), v = dir(m.pts, 0, 1), ch = hyp(B[0] - A[0], B[1] - A[1]), th = Math.abs(GT.angDiff(Math.atan2(u[1], u[0]), Math.atan2(v[1], v[0]))), R = th > 0.15 ? ch / (2 * Math.sin(th / 2)) : 1e3, h = th > 0.15 ? Math.min(4 / 3 * Math.tan(th / 4) * R, ch * 0.62) : ch / 3, pts = [], k = Math.max(4, Math.ceil(ch / 4));
        for (let i = 0; i <= k; i++) { const t = i / k, q = 1 - t, c0 = q * q * q, c1 = 3 * q * q * t, c2 = 3 * q * t * t, c3 = t * t * t; pts.push([c0 * A[0] + c1 * (A[0] + u[0] * h) + c2 * (B[0] - v[0] * h) + c3 * B[0], c0 * A[1] + c1 * (A[1] + u[1] * h) + c2 * (B[1] - v[1] * h) + c3 * B[1]]); }
        const c = seg(pts, { type: 'con', node: n, in: l, out: m, v: clamp(Math.sqrt(170 * R), 34, 400), th, recht: th < 0.6 }); c.next = [m]; l.next.push(c); n.cons.push(c);
      }));
      n.cons.forEach((c) => { c.bots = new Set(); n.cons.forEach((d) => { if (c === d || c.in === d.in) return; let m = 1e9; for (const p of c.pts) for (const q of d.pts) { const z = hyp(p[0] - q[0], p[1] - q[1]); if (z < m) m = z; } if (m < 18.5 || c.out === d.out) c.bots.add(d); }); });
    });
    N.pos = (s, d) => { const c = s.cum, P = s.pts; let lo = 0, hi = c.length - 2; if (d <= 0) lo = 0; else if (d >= s.len) lo = hi; else while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= d) lo = m; else hi = m - 1; } const t = (d - c[lo]) / ((c[lo + 1] - c[lo]) || 1); return [P[lo][0] + (P[lo + 1][0] - P[lo][0]) * t, P[lo][1] + (P[lo + 1][1] - P[lo][1]) * t]; };
    N.dichtbij = (x, y) => { const o = []; N.lanes.forEach((l) => { let b = 0, bd = 1e9; l.pts.forEach((p, i) => { const d = hyp(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = i; } }); o.push([bd, l, l.cum[b]]); }); return o.sort((a, b) => a[0] - b[0]); };
    return N;
  }

  /* ---------- stad bouwen uit gegevens ---------- */
  GT.bouwStad = function (id, D) {
    const w = D.w, h = D.h, W = w * T, H = h * T, rnd = GT.seeded(D.seed), I = (x, y) => y * w + x;
    const M = { id, name: D.name, w, h, pw: W, ph: H, C: GT.CITIES[id], tiles: new Uint8Array(w * h), solid: new Uint8Array(w * h), roadC: new Uint8Array(w * h), cv: new Uint8Array(w * h), under: new Uint8Array(w * h), lanes: [], statics: [], pois: {}, blds: [], exits: [], parked: [], lines: [], collect: [], roadList: [], gebouwen: [], vlakken: [], zones: [], water: [], draden: [], plek: {} };
    const N = (M.net = maakNet(D, w, h));
    const rr = (a, b) => a + rnd() * (b - a), pk = (a) => a[(rnd() * a.length) | 0];

    /* afstandsveld tot het hart van de weg, met afgeronde hoeken op kruispunten (raster 4 px) */
    const gw = W / C4 + 1, gh = H / C4 + 1, df = new Float32Array(gw * gh).fill(120), t2 = new Float32Array(gw * gh), goed = new Float32Array(gw * gh).fill(120), welk = new Int32Array(gw * gh);
    N.lines.forEach((L, ri) => {
      t2.fill(120); const n = L.length - 1, u0 = [L[0][3], -L[0][2]], u1 = [L[n][3], -L[n][2]], b0 = L[0], b1 = L[n], kop0 = N.edges.find((e) => e.road === ri && e.i0 === 0).a.dood, kop1 = N.edges.find((e) => e.road === ri && e.i1 === n).b.dood;
      const ext = (p, u, s) => { const o = []; for (let k = 1; k < 24; k++) o.push([p[0] + u[0] * s * k * 4, p[1] + u[1] * s * k * 4]); return o; };
      const A = L.concat(kop0 ? ext(b0, u0, -1) : [], kop1 ? ext(b1, u1, 1) : []);
      A.forEach((p, pi) => { const r = 104, i0 = Math.max(0, Math.ceil((p[0] - r) / C4)), i1 = Math.min(gw - 1, Math.floor((p[0] + r) / C4)), j0 = Math.max(0, Math.ceil((p[1] - r) / C4)), j1 = Math.min(gh - 1, Math.floor((p[1] + r) / C4)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * C4 - p[0], y = j * C4 - p[1], d = x * x + y * y, k = j * gw + i; if (d < t2[k] * t2[k]) { t2[k] = Math.sqrt(d); welk[k] = pi; } } });
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k = j * gw + i; let a = t2[k], g = a; if (a >= 119) continue; const kop = welk[k] < n / 2, staart = !kop && welk[k] <= n; const x = i * C4, y = j * C4;
        if (!kop0 && hyp(x - b0[0], y - b0[1]) < 125) { const b = -((x - b0[0]) * u0[0] + (y - b0[1]) * u0[1]); if (b > 0) { a += 1.5 * b; if (kop) g += 1.5 * b; } } if (!kop1 && hyp(x - b1[0], y - b1[1]) < 125) { const b = (x - b1[0]) * u1[0] + (y - b1[1]) * u1[1]; if (b > 0) { a += 1.5 * b; if (staart) g += 1.5 * b; } }   // aansluitende weg: geen bult aan de overkant van een T-splitsing
        const q = df[k], K = 30, m = Math.max(K - Math.abs(a - q), 0) / K; df[k] = Math.min(a, q) - m * m * K * 0.25; const q2 = goed[k], m2 = Math.max(K - Math.abs(g - q2), 0) / K; goed[k] = Math.min(g, q2) - m2 * m2 * K * 0.25;
      }
    });
    M.veld = (x, z) => { const X = clamp(x / C4, 0, gw - 1.001), Y = clamp(z / C4, 0, gh - 1.001), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * gw + i; return (df[k] * (1 - u) + df[k + 1] * u) * (1 - v) + (df[k + gw] * (1 - u) + df[k + gw + 1] * u) * v; };
    M.road = (x, z) => M.veld(x, z) - RAND;   // < 0 = op weg of stoep
    /* [NIEUW] hoge bruggen (D.hoog = [x, y] in tegels): de weg golft er met een vloeiende bult overheen, zodat er een schuit onderdoor past. u = afstand langs de weg, v = opzij */
    M.hoog = (D.hoog || []).map((q) => { const e = N.dichtbij(q[0] * T, q[1] * T)[0][1].e; let b = e.pts[0], bd = 1e9; e.pts.forEach((p) => { const d = hyp(p[0] - q[0] * T, p[1] - q[1] * T); if (d < bd) { bd = d; b = p; } }); return { x: b[0], z: b[1], tx: -b[3], tz: b[2], R: 150, h: 25, e }; });
    if (M.hoog.length) M.bult = (x, z) => { for (const q of M.hoog) { const u = (x - q.x) * q.tx + (z - q.z) * q.tz, v = (z - q.z) * q.tx - (x - q.x) * q.tz; if (Math.abs(u) < q.R && Math.abs(v) < 90) { const c = Math.cos(u / q.R * PI / 2); return q.h * c * c; } } return 0; };
    M.gh = (x, z) => { const d = M.veld(x, z); return (d < 22.4 ? 0 : d < 23.6 ? (d - 22.4) / 1.2 : d < 35.4 ? 1 : d < 36.6 ? (36.6 - d) / 1.2 : 0) + (M.bult && d < 36.6 ? M.bult(x, z) : 0); };

    /* botsraster van 4 px: 1 = laag (paal, bank), 2 = hoog (gebouw, boom), 3 = alleen voor de camera (luifel), 4 = water */
    const hw = W / C4, hh = H / C4, hit = (M.raster = new Uint8Array(hw * hh)); M.rasterW = hw;
    M.exitGat = [];
    M.hit = (x, z, hoog) => { if (x < 6 || z < 6 || x > W - 6 || z > H - 6) return !M.exitGat.some((g) => x > g[0] && x < g[2] && z > g[1] && z < g[3] && !g[4].dicht) || x < 1 || z < 1 || x > W - 1 || z > H - 1; const v = hit[((z / C4) | 0) * hw + ((x / C4) | 0)]; return hoog ? v === 2 || v === 3 : v === 1 || v === 2 || v === 4; };
    M.nat = (x, z) => x > 0 && z > 0 && x < W && z < H && hit[((z / C4) | 0) * hw + ((x / C4) | 0)] === 4;
    const stamp = (f, x, z, r, v) => { for (let j = Math.max(0, ((z - r) / C4) | 0); j <= Math.min(hh - 1, ((z + r) / C4) | 0); j++) for (let i = Math.max(0, ((x - r) / C4) | 0); i <= Math.min(hw - 1, ((x + r) / C4) | 0); i++) { const k = j * hw + i, o = hit[k]; if (o === 4 || (v === 3 && o) || !f(i * C4 + 2, j * C4 + 2)) continue; hit[k] = o === 3 ? v : Math.max(v, o); } };
    const B = (M.B = { M, N, D, rnd, rr, pk });
    B.rond = (x, z, r, v) => stamp((a, b) => hyp(a - x, b - z) <= r, x, z, r + 4, v);
    B.blok = (x, z, a, x0, z0, x1, z1, v) => { const c = Math.cos(a), s = Math.sin(a), R0 = hyp(Math.max(Math.abs(x0), Math.abs(x1)), Math.max(Math.abs(z0), Math.abs(z1))); stamp((p, q) => { const dx = p - x, dz = q - z, u = dx * c + dz * s, v2 = -dx * s + dz * c; return u >= x0 && u <= x1 && v2 >= z0 && v2 <= z1; }, x, z, R0, v); };
    B.lok = (o, dx, uit) => [o.x + Math.cos(o.a) * dx - Math.sin(o.a) * uit, o.z + Math.sin(o.a) * dx + Math.cos(o.a) * uit];

    /* zones (park, zand, plein, parkeerplaats, akker) en water */
    const px = (p) => spline(p.map((q) => [q[0] * T, q[1] * T]), true, 10).map((q) => [q[0], q[1]]);
    (D.zones || []).forEach((z) => M.zones.push({ soort: z.soort, p: z.recht ? z.p.map((q) => [q[0] * T, q[1] * T]) : px(z.p) }));
    (D.water || []).forEach((p) => M.water.push(px(p)));
    const ZT = { park: TL.GRASS, zand: TL.SAND, plein: TL.BRICK, parkeer: TL.ASPH, akker: TL.GRASS, stad: TL.WALK, fabriek: TL.SAND, kade: TL.WALK };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) M.zones.forEach((z) => { if (GT.inVlak(x * T + 8, y * T + 8, z.p)) M.tiles[I(x, y)] = ZT[z.soort]; });
    M.zoneOp = (x, z) => { let s = null; M.zones.forEach((q) => { if (q.soort !== 'stad' && GT.inVlak(x, z, q.p)) s = q.soort; }); return s; };
    M.inStad = (x, z) => M.zones.some((q) => q.soort === 'stad' && GT.inVlak(x, z, q.p));   // bestraat stadsgebied: hier staan panden in plaats van vrijstaande huizen
    M.water.forEach((p) => { for (let j = 0; j < hh; j++) for (let i = 0; i < hw; i++) if (GT.inVlak(i * C4 + 2, j * C4 + 2, p) && M.veld(i * C4 + 2, j * C4 + 2) > RAND) hit[j * hw + i] = 4; });

    /* bezette plekken: hier komt niets meer bij */
    const bezet = []; B.houVrij = (x, z, r) => bezet.push([x, z, r]);
    B.vrij = (x, z, m) => !bezet.some((b) => hyp(b[0] - x, b[1] - z) < b[2] + m);
    const inGeb = (x, z, m, voor) => M.gebouwen.some((b) => { const dx = x - b.x, dz = z - b.z, u = dx * Math.cos(b.a) + dz * Math.sin(b.a), v = -dx * Math.sin(b.a) + dz * Math.cos(b.a); return Math.abs(u) < b.w / 2 + m && v > -b.d - m && v < (voor == null ? m : voor); }); B.inGeb = inGeb;
    const nat = (x, z, m) => M.water.some((p) => GT.inVlak(x, z, p) || p.some((q) => hyp(q[0] - x, q[1] - z) < m)); B.nat = nat;

    /* past een gebouw (gevel in het midden op x,z, kijkend naar +z lokaal) hier? */
    B.past = function (o, m, zoneMag) {
      const nx = Math.ceil(o.w / 10), nz = Math.ceil(o.d / 10);
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const p = B.lok(o, -o.w / 2 + o.w * i / nx, -o.d * j / nz); if (p[0] < 22 || p[1] < 22 || p[0] > W - 22 || p[1] > H - 22) return false; if (M.veld(p[0], p[1]) < (j === 0 ? 40 : 41) || nat(p[0], p[1], 10) || !B.vrij(p[0], p[1], 0) || inGeb(p[0], p[1], m)) return false; if (!zoneMag && M.zoneOp(p[0], p[1])) return false; }
      return !M.gebouwen.some((b) => { for (const c of [[-1, 0], [1, 0], [1, 1], [-1, 1], [0, 0.5]]) { const p = B.lok(b, c[0] * b.w / 2, -b.d * c[1]), dx = p[0] - o.x, dz = p[1] - o.z, u = dx * Math.cos(o.a) + dz * Math.sin(o.a), v = -dx * Math.sin(o.a) + dz * Math.cos(o.a); if (Math.abs(u) < o.w / 2 + m && v > -o.d - m && v < m) return true; } return false; });
    };
    B.zet = function (o) { M.gebouwen.push(o); if (o.soort === 'huis') B.blok(o.x, o.z, o.a, -o.w / 2 - 5, -o.d - 6, o.w / 2 + 5, 6, 1); else if (o.id === 'crackschuur') B.blok(o.x, o.z, o.a, -o.w / 2 - 2, -o.d - 2, o.w / 2 + 2, 4, 1);   /* ruimte onder de dakrand: geen hoofden door het dak */
      B.blok(o.x, o.z, o.a, -o.w / 2 - 1, -o.d - 1, o.w / 2 + 1, 1, 2); M.blds.push({ x: o.x, y: o.z, a: o.a, w: o.w, d: o.d, poi: o.id || null }); return o; };
    /* plaats langs de weg: q = punt van een lijn, s = kant, uit = afstand gevel tot hart */
    B.gevel = (q, s, uit) => ({ x: q[0] + q[2] * s * uit, z: q[1] + q[3] * s * uit, a: Math.atan2(q[2] * s, -q[3] * s) });
    const kand = []; N.edges.forEach((e) => { const ta = e.a.ends.find((q) => q.e === e && q.start).trim, tb = e.b.ends.find((q) => q.e === e && !q.start).trim; e.pts.forEach((p, i) => { const s = p[4] - e.pts[0][4]; if (i % 2 || e.eind === e.a && s < 90 || e.eind === e.b && s > e.len - 90) return; kand.push({ p, e, s, vrij: s > ta * 0.8 && s < e.len - tb * 0.8 }); }); }); B.kand = kand;
    B.prop = (kind, x, z, a, r, o) => { const q = Object.assign({ k: 'p', kind, x, y: z, a: a || 0 }, o || {}); M.statics.push(q); if (r) B.rond(x, z, r, 1); return q; };
    B.boom = (x, z, s, c, m) => { if (x < 14 || z < 14 || x > W - 14 || z > H - 14 || M.road(x, z) < (m == null ? 9 : m) || nat(x, z, 12) || !B.vrij(x, z, 8) || inGeb(x, z, 15, 34) || M.statics.some((q) => q.k === 't' && hyp(q.x - x, q.y - z) < 30)) return false; M.statics.push({ k: 't', x, y: z, s, c }); B.rond(x, z, 4.2, 2); return true; };
    B.kan = (x, z, r) => { for (let i = 0; i < 8; i++) if (M.hit(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r)) return false; return !M.hit(x, z) && B.vrij(x, z, r); };

    /* ---- vaste plekken ---- */
    for (const k in D.free) M.pois[k] = { x: D.free[k][0] * T, y: D.free[k][1] * T };
    (D.houVrij || []).forEach((q) => B.houVrij(q[0] * T, q[1] * T, q[2]));

    /* ---- winkels en andere vaste gebouwen, op de dichtstbijzijnde plek bij hun anker; gevel hooguit 40 graden van het zuiden ---- */
    M.gemist = [];
    D.pois.slice().sort((p, q) => (q.rang || 0) - (p.rang || 0) || q.w * q.h - p.w * p.h).forEach((p) => {
      const an = D.ankers[p.id], ax = an[0] * T, ay = an[1] * T, huis = p.kind === 'house', uits = p.garage ? [74] : huis ? [62, 70] : [43, 50, 58], bw = p.b || (huis ? 80 : p.w * T + 2), bd = p.diep || (huis ? 50 : clamp(p.h * T, 54, 78)); let ok = null;
      for (const q of kand.slice().sort((m, n) => hyp(m.p[0] - ax, m.p[1] - ay) - hyp(n.p[0] - ax, n.p[1] - ay))) {
        const s = q.p[3] < 0 ? 1 : -1; if (!q.vrij) continue;
        for (const uit of uits) { const o = Object.assign(B.gevel(q.p, s, uit), { w: bw, d: bd, id: p.id, soort: p.soort || (huis ? 'huis' : 'winkel'), key: p, q, s, uit }); if (Math.abs(o.a) > 40 * PI / 180) continue; if (B.past(o, 9)) { ok = o; break; } }
        if (ok) break;
      }
      if (!ok) { M.gemist.push(p.id); return; }
      B.zet(ok); const v = B.lok(ok, 0, 20); B.houVrij(v[0], v[1], 24);
      const dx = p.deur || 0, dp = B.lok(ok, dx, 9); M.pois[p.id] = { x: dp[0], y: dp[1], door: p.door !== false, a: ok.a }; ok.deur = dx;
      if (D.naPoi) D.naPoi(B, ok);
    });
    if (D.naPois) D.naPois(B);

    /* ---- woonhuizen langs alle wegen; aan de zuidkant lage bungalows zodat de straat zichtbaar blijft ---- */
    /* ---- stadspanden (Tilly, Eindje): aaneengesloten rijen langs de stoep; aan de zuidkant laag zodat de straat zichtbaar blijft ---- */
    const Pd = D.panden;
    if (Pd) [0, 1].forEach((ronde) => N.edges.forEach((e) => [1, -1].forEach((s) => {   // tweede ronde vult de gaten met smalle panden
      let last = -1e9, mt = 0; const maat = () => ronde ? [56, 56, 56] : [rr(108, 136), rr(80, 96), 56]; let mm = maat(); kand.filter((q) => q.e === e && q.vrij).forEach((q) => {
        const zuid = q.p[3] * s > 0.45; if (last < -1e8) last = q.s - 30; while (mt < 2 && q.s - last > mm[mt] / 2 + 34) mt++;   // past de grote maat hier niet, dan een kleinere
        if (!ronde && q.s - last < mm[mt] / 2 + 5) return;
        for (const bw of [mm[mt]]) {
          const o = Object.assign(B.gevel(q.p, s, 43), { w: bw, d: zuid ? 44 : rr(50, 58), soort: 'pand', laag: zuid }); if (!M.inStad(o.x, o.z) || !B.past(o, 3)) continue;
          const u = []; for (let i = 0; i < 6; i++) u.push({ wall: pk(Pd.muur), roof: pk(Pd.dak), deur: pk(Pd.accent), v: (rnd() * 12) | 0, t: (rnd() * 4) | 0 });
          o.key = { flat: rnd() > (Pd.rij == null ? 0.72 : Pd.rij), v: 2 + ((rnd() * 3) | 0), wall: pk(Pd.muur), roof: pk(Pd.dak), accent: pk(Pd.accent), u }; o.uit = 43; B.zet(o); last = q.s + bw * 0.5; mt = 0; mm = maat(); if (D.naPand) D.naPand(B, o); return;
        }
      });
    })));
    const Hs = D.huizen;
    if (Hs) N.edges.forEach((e) => [1, -1].forEach((s) => {
      let last = -1e9; kand.filter((q) => q.e === e && q.vrij).forEach((q) => {
        if (q.s - last < 0) return; const zuid = q.p[3] * s > 0.45, bw = zuid ? rr(66, 88) : rr(62, 82), bd = zuid ? rr(36, 42) : rr(44, 52), uit = (zuid ? 64 : 60) + rr(0, 12), o = Object.assign(B.gevel(q.p, s, uit), { w: bw, d: bd, soort: 'huis', laag: zuid, vrijst: true });
        if (M.inStad(o.x, o.z)) return; if (rnd() < (Hs.gat || 0.12)) { last = q.s + 50; return; }
        if (!B.past(o, 12)) return;
        o.key = { wall: pk(Hs.muur), roof: pk(Hs.dak), doorCol: pk(['#c8402a', '#2f6d9b', '#6a4a2a', '#3a7a5a', '#e0a030']), shutters: rnd() > 0.45 ? pk(['#3a7a5a', '#9a4a4a', '#3a5a9a', '#7a4a5a']) : null }; o.dx = Math.round(rr(-1, 1) * 9); o.uit = uit; B.zet(o); last = q.s + bw * 0.6;
        if (D.naHuis) D.naHuis(B, o, q);
      });
    }));

    /* ---- straatmeubilair: palen met draden, lantaarns, brandkranen ---- */
    const langs = (e, s, uit) => { const p = N.op(e, s); return [p[0] + p[2] * uit, p[1] + p[3] * uit, p]; };
    const voorPui = (x, z) => M.gebouwen.some((b) => { if (b.soort === 'huis') return false; const c = Math.cos(b.a), q = Math.sin(b.a), dx = x - b.x, dz = z - b.z, l = dx * c + dz * q, v = -dx * q + dz * c; return Math.abs(l) < b.w / 2 + 3 && v > 0 && v < 46; });   // palen en lantaarns niet pal voor een winkelbord
    const schuif = (e, s, uit, lo, hi) => { for (const o of [0, 14, -14, 28, -28, 42, -42]) { if (s + o < lo || s + o > hi) continue; const q = langs(e, s + o, uit); if (!voorPui(q[0], q[1])) return q; } return null; };
    N.edges.forEach((e, ei) => {
      const ta = e.a.ends.find((q) => q.e === e && q.start).trim, tb = e.b.ends.find((q) => q.e === e && !q.start).trim, len = e.len; let last = null;
      const kPaal = N.op(e, len / 2)[3] < 0 ? 1 : -1;   // palen aan de noordkant
      for (let s = ta + 10; s < len - tb - 6; s += 78) { const q = schuif(e, s, kPaal * 33.2, ta + 6, len - tb - 6); if (!q) continue; if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 26) continue; if (q[0] < 12 || q[1] < 12 || q[0] > W - 12 || q[1] > H - 12 || !B.vrij(q[0], q[1], -6) || Math.abs(M.road(q[0], q[1]) + 2.8) > 1.5) { last = null; continue; } const a = Math.atan2(q[2][2], -q[2][3]) + (kPaal > 0 ? 0 : PI); B.prop('pole', q[0], q[1], a, 3.4); if (last) M.draden.push([last, [q[0], q[1], a]]); last = [q[0], q[1], a]; }
      for (let s = ta + 48, k = ei % 2; s < len - tb - 6; s += 118, k ^= 1) { const sd = k ? kPaal : -kPaal, q = schuif(e, s, sd * 32.4, ta + 6, len - tb - 6); if (!q || q[0] < 20 || q[1] < 20 || q[0] > W - 20 || q[1] > H - 20 || !B.vrij(q[0], q[1], -4) || Math.abs(M.road(q[0], q[1]) + 3.6) > 1.5 || !B.kan(q[0], q[1], 5) && !B.vrij(q[0], q[1], -20)) continue; if (M.hit(q[0], q[1])) continue; B.prop(D.lamp || 'light', q[0], q[1], Math.atan2(q[2][2] * sd, -q[2][3] * sd), 3.2); }
      if (len > 170 && ei % 2 === 0) { const q = langs(e, ta + 26, -kPaal * 32); if (q[0] > 20 && q[1] > 20 && !M.hit(q[0], q[1]) && !M.statics.some((h) => h.kind === 'hydrant' && Math.hypot(h.x - q[0], h.y - q[1]) < 90)) B.prop('hydrant', q[0], q[1], 0, 3); }
      [[e.a, ta, 1], [e.b, len - tb, -1]].forEach((z) => { if (z[0].dood || (z[0].ends.length === 3 && ei % 2)) return; const q = langs(e, z[1] + z[2] * 2, z[2] * -32); if (!M.hit(q[0], q[1]) && !voorPui(q[0], q[1])) B.prop('stop', q[0], q[1], Math.atan2(-q[2][3] * -z[2], q[2][2] * -z[2]) + PI / 2, 3.2, { rx: q[2][3] * z[2], rz: -q[2][2] * z[2] }); });
    });
    if (D.extra) D.extra(B);
    if (GT.zetRekken) GT.zetRekken(B);

    /* ---- uitvalswegen ---- */
    (D.exits || []).forEach((x) => {
      const n = N.nodes.find((q) => q.dood && ((x.side === 'n' && q.y < 20) || (x.side === 's' && q.y > H - 20) || (x.side === 'w' && q.x < 20) || (x.side === 'e' && q.x > W - 20))); if (!n) return; n.uit = x.to;
      const v = x.side === 'n' || x.side === 's', cx = n.x, cy = n.y, r = v ? { x: cx - 40, y: x.side === 'n' ? 0 : H - 48, w: 80, h: 48 } : { x: x.side === 'w' ? 0 : W - 48, y: cy - 40, w: 48, h: 80 }, sx = x.side === 'w' ? 1 : x.side === 'e' ? -1 : 0, sy = x.side === 'n' ? 1 : x.side === 's' ? -1 : 0;
      const e = Object.assign(r, { to: x.to, label: x.label, side: x.side, tiles: [], gate: { cx: v ? cx : sx > 0 ? 34 : W - 34, cy: v ? (sy > 0 ? 34 : H - 34) : cy, ax: v ? 'x' : 'y', sx, sy }, state: 'open', net: n });
      const g = e.gate, a = v ? [cx - 40, g.cy - 4, cx + 40, g.cy + 4] : [g.cx - 4, cy - 40, g.cx + 4, cy + 40]; e.cellen = []; for (let j = (a[1] / C4) | 0; j < a[3] / C4; j++) for (let i = (a[0] / C4) | 0; i < a[2] / C4; i++) e.cellen.push(j * hw + i);
      M.exitGat.push([v ? cx - 38 : -99, v ? -99 : cy - 38, v ? cx + 38 : W + 99, v ? H + 99 : cy + 38, e]); if (v) { const q = M.exitGat[M.exitGat.length - 1]; if (x.side === 'n') q[3] = 20; else q[1] = H - 20; } else { const q = M.exitGat[M.exitGat.length - 1]; if (x.side === 'w') q[2] = 20; else q[0] = W - 20; }
      M.exits.push(e);
    });

    /* [NIEUW] hoge brug: wat naast de oprit in de weg staat gaat weg, en langs de randen staat een muur */
    M.hoog.forEach((q) => {
      const bijOp = (x, z, m) => { const u = (x - q.x) * q.tx + (z - q.z) * q.tz, v = Math.abs((z - q.z) * q.tx - (x - q.x) * q.tz); return Math.abs(u) < q.R - 30 && v > 34 && v < m; }, leeg = (x, z, a, x0, z0, x1, z1) => { const c = Math.cos(a), s = Math.sin(a), r = hyp(x1 - x0, z1 - z0); for (let j = Math.max(0, ((z - r) / C4) | 0); j < Math.min(hh, (z + r) / C4); j++) for (let i = Math.max(0, ((x - r) / C4) | 0); i < Math.min(hw, (x + r) / C4); i++) { const dx = i * C4 + 2 - x, dz = j * C4 + 2 - z, u = dx * c + dz * s, v = -dx * s + dz * c, k = j * hw + i; if (u >= x0 && u <= x1 && v >= z0 && v <= z1 && hit[k] !== 4) hit[k] = 0; } };
      M.gebouwen = M.gebouwen.filter((b) => { if (b.id || b.soort !== 'huis' || !bijOp(b.x, b.z, 100)) return true; leeg(b.x, b.z, b.a, -b.w / 2 - 8, -b.d - 10, b.w / 2 + 8, 40); M.blds = M.blds.filter((o) => o.x !== b.x || o.y !== b.z); const erf = (x, z) => { const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c; return Math.abs(u) < b.w / 2 + 26 && v > -b.d - 6 && v < 34; }; M.vlakken = M.vlakken.filter((v) => !(Math.abs(v.x - b.x) < 60 && Math.abs(v.z - b.z) < 60)); M.statics = M.statics.filter((o) => { if (o.k === 't' || !erf(o.x, o.y)) return true; leeg(o.x, o.y, 0, -10, -10, 10, 10); return false; }); M.parked = M.parked.filter((o) => !erf(o.x, o.y)); return false; });
      for (let u = -q.R; u <= q.R; u += 2) for (const s of [-1, 1]) for (const v of [37.5, 40]) { const x = q.x + q.tx * u - q.tz * v * s, z = q.z + q.tz * u + q.tx * v * s, k = ((z / C4) | 0) * hw + ((x / C4) | 0); if (M.bult(x, z) > 2.5 && hit[k] !== 4) hit[k] = Math.max(hit[k], 1); }
    });

    /* Een weg die bij zijn eigen begin weer uitkomt (de ring van Tilly) kreeg daar een gat van zo'n 100 punten: de uitloop van het ene eind gumde het begin van het andere uit.
       Het goede veld gaat er pas hier in, zodat alle gebouwen, bomen en lantaarns precies op hun oude plek blijven staan */
    const gat = new Set(); for (let k = 0; k < df.length; k++) if (goed[k] < RAND && df[k] - goed[k] > 2) gat.add(k); df.set(goed);
    if (gat.size) M.statics = M.statics.filter((q) => { if ((q.k !== 't' && q.kind !== 'bush') || M.veld(q.x, q.y) > RAND + 2 || !gat.has(Math.round(q.y / C4) * gw + Math.round(q.x / C4))) return true;   // een boom die in het gat was geplant staat nu op straat: weg ermee
      for (let b = ((q.y - 9) / C4) | 0; b <= (q.y + 9) / C4; b++) for (let a = ((q.x - 9) / C4) | 0; a <= (q.x + 9) / C4; a++) { const k = b * hw + a; if (hit[k] === 1 || hit[k] === 2) hit[k] = 0; } return false; });

    /* ---- tegels voor de bestaande logica ---- */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x * T + 8, Y = y * T + 8, d = M.veld(X, Y), i = I(x, y); if (d < HALF) { M.tiles[i] = TL.ROAD; M.roadC[i] = 1; if (x > 1 && y > 1 && x < w - 2 && y < h - 2) M.roadList.push([x, y]); } else if (d < RAND + 1) M.tiles[i] = TL.WALK; else if (M.nat(X, Y)) M.tiles[i] = TL.WATER;
      let n = 0; for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const v = hit[(y * 4 + j) * hw + x * 4 + k]; if (v === 1 || v === 2 || v === 4) n++; } const m = M.hit(X, Y) || M.hit(X - 3, Y - 3) || M.hit(X + 3, Y + 3); M.solid[i] = n > 6 || (m && n > 3) ? 1 : 0;
    }
    /* ---- tien vergeelde döners op vaste nummers ---- */
    D.doners.forEach((q, i) => { const p = GT.vrijePlek(M, q[0] * T, q[1] * T); M.collect.push({ x: p[0], y: p[1], id: i }); });
    return M;
  };
  /* dichtstbijzijnde plek waar je kunt staan: geen weg, geen muur, geen water */
  GT.vrijePlek = function (M, x, y, r0) { for (let r = 0; r < 160; r += 6) for (let k = 0; k < (r ? 14 : 1); k++) { const a = k / 14 * 6.283, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; let ok = X > 20 && Y > 20 && X < M.pw - 20 && Y < M.ph - 20 && M.road(X, Y) > 2; for (let q = 0; q < 8 && ok; q++) if (M.hit(X + Math.cos(q * 0.785) * (r0 || 9), Y + Math.sin(q * 0.785) * (r0 || 9))) ok = false; if (ok) return [X, Y]; } return [x, y]; };

  /* landkaart in dezelfde tekenstijl als de 3D-wereld: egale kleuren met een schaduwtint, inktlijnen, daken, boomkruinen en luifels. 12 beeldpunten per tegel. */
  /* [NIEUW] afwisseling in de stadsrand, per zijde (n, o, z, w) in wereldmaat: [van, tot, soort]. Wat niet genoemd is krijgt de eigen muur van de stad (r3d_rand.js).
     gaas = kippengaas met prikkeldraad, bouw = bouwhekken, hout = weidehek. Uitvalswegen en water liggen buiten deze stukken. */
  GT.RANDPLAN = {
    /* dorp: muur achter de huizen, gaas om de voetbalclub en achter de parkeerplaats, weidehek langs akker, strand en park, bouwhekken waar het strand wordt uitgebreid */
    kets: { n: [[1560, 2048, 'gaas']], o: [[0, 345, 'gaas'], [345, 960, 'hout'], [960, 1536, 'bouw']], z: [[1500, 2048, 'bouw'], [430, 860, 'gaas'], [0, 430, 'hout']], w: [[640, 1536, 'hout'], [0, 250, 'hout']] },
    /* fabrieksstad: baksteen met graffiti blijft de baas, gaas langs politie en industrie, bouwhekken bij de verbouwing in het noorden en de fabriek, weiland in het zuidwesten en zuidoosten */
    tilly: { n: [[0, 210, 'gaas'], [1130, 1500, 'bouw']], o: [[690, 1130, 'gaas']], z: [[1290, 1800, 'hout'], [380, 720, 'bouw'], [0, 380, 'hout']], w: [[0, 430, 'gaas'], [960, 1536, 'hout']] },
    /* moderne stad: wit en staal bij het centrum en de campus, nieuwbouw achter bouwhekken, weidehek langs het groen, gaas bij de buitenwijk en het sportpark */
    eindje: { n: [[0, 420, 'hout'], [1200, 1620, 'bouw']], o: [[0, 500, 'hout'], [1130, 1536, 'gaas']], z: [[1700, 2048, 'gaas'], [560, 1020, 'bouw'], [0, 330, 'hout']], w: [[760, 1100, 'gaas'], [1100, 1536, 'hout']] },
  };
  GT.miniKaart = function (M, maat) {
    const F = maat || 12, INK = '#1c1424', c = document.createElement('canvas'); c.width = M.w * F; c.height = M.h * F; const g = c.getContext('2d'), s = F / T; g.scale(s, s);
    const W = M.w * T, H = M.h * T, pad = (p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
    const vl = (p, k, r) => { pad(p); g.closePath(); if (r) { g.strokeStyle = INK; g.lineWidth = r; g.stroke(); } g.fillStyle = k; g.fill(); };
    let zaad = 7; const rnd = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 2147483647; };
    g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#7cc04c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#6db043'; for (let n = 0; n < W * H / 9000; n++) { const x = rnd() * W, y = rnd() * H, r = 14 + rnd() * 30; g.beginPath(); g.ellipse(x, y, r, r * 0.55, rnd() * 3, 0, 7); g.fill(); }
    const golf = (doe) => { g.save(); doe(); g.clip(); g.strokeStyle = '#8fe0e4'; g.lineWidth = 3; for (let n = 0; n < W * H / 5000; n++) { const x = rnd() * W, y = rnd() * H; g.beginPath(); g.arc(x, y, 9, 0.5, 2.6); g.stroke(); } g.restore(); };
    if (M.net) {
      const ZK = { stad: '#e2d5bd', fabriek: '#c9b08a', kade: '#cfc6b8', park: '#8ed05a', veld: '#4f9f3e', zand: '#f2dc9c', plein: '#d98a62', parkeer: '#75707f', akker: '#a9b850', ijs: '#dff3fb' };
      M.zones.forEach((z) => vl(z.p, ZK[z.soort] || '#8ed05a', z.soort === 'park' ? 0 : 5));
      M.water.forEach((p) => { if (!M.C.gracht) vl(p, '#e9d9a4', 20); vl(p, '#35a9b8', 5); }); if (M.water.length > 1) M.water.forEach((p) => vl(p, '#35a9b8', 0)); M.water.forEach((p) => { golf(() => { pad(p); g.closePath(); }); });
      const lijn = (b, k, st) => { g.strokeStyle = k; g.lineWidth = b; g.setLineDash(st || []); M.net.lines.forEach((L) => { pad(L); g.stroke(); }); g.setLineDash([]); };
      lijn(RAND * 2 + 7, INK); lijn(RAND * 2, '#ead9b4'); lijn(HALF * 2 + 5, INK); lijn(HALF * 2, '#5d5768'); g.lineCap = 'butt'; lijn(3.4, '#ffe9a8', [14, 13]); g.lineCap = 'round';
    } else {   // tussenversie voor steden die nog op tegels staan
      const K = (t) => (t === TL.ROAD ? '#5d5768' : t === TL.WALK ? '#ead9b4' : t === TL.SAND ? '#f2dc9c' : t === TL.WATER ? '#35a9b8' : t === TL.BRICK ? '#d98a62' : t === TL.ASPH ? '#75707f' : null), tl = (x, y) => (x < 0 || y < 0 || x >= M.w || y >= M.h ? -1 : M.tiles[y * M.w + x]);
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const k = K(tl(x, y)); if (k) { g.fillStyle = k; g.fillRect(x * T, y * T, T + 0.5, T + 0.5); } }
      g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const t = tl(x, y), r = tl(x + 1, y), o = tl(x, y + 1); if (r >= 0 && K(r) !== K(t)) { g.moveTo((x + 1) * T, y * T); g.lineTo((x + 1) * T, (y + 1) * T); } if (o >= 0 && K(o) !== K(t)) { g.moveTo(x * T, (y + 1) * T); g.lineTo((x + 1) * T, (y + 1) * T); } } g.stroke();
      golf(() => { g.beginPath(); for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (tl(x, y) === TL.WATER) g.rect(x * T, y * T, T, T); });
    }
    if (M.club) { const C = M.club, m = (C.x0 + C.x1) / 2, y = (C.y0 + C.y1) / 2; g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.strokeRect(C.x0, C.y0, C.x1 - C.x0, C.y1 - C.y0); g.beginPath(); g.moveTo(m, C.y0); g.lineTo(m, C.y1); g.moveTo(m + 34, y); g.arc(m, y, 34, 0, 7); g.stroke(); g.strokeRect(C.x0, y - 52, 52, 104); g.strokeRect(C.x1 - 52, y - 52, 52, 104); }
    /* [NIEUW] de muur om de stad, met een opening bij elke uitvalsweg */
    if (M.net) { const k = { kets: '#c9503a', tilly: '#a9523c', eindje: '#f3f2ee' }[M.id] || '#c9503a', open = M.net.nodes.filter((n) => n.dood && n.uit), ring = (b, kl, r) => { g.strokeStyle = kl; g.lineWidth = b; g.lineCap = 'butt'; [[0, r, W, r, 'x'], [0, H - r, W, H - r, 'x'], [r, 0, r, H, 'y'], [W - r, 0, W - r, H, 'y']].forEach((q) => { const v = q[4], o = open.find((n) => (v === 'x' ? Math.abs(n.y - q[1]) < 30 : Math.abs(n.x - q[0]) < 30)), s = (a, e) => { g.beginPath(); if (v === 'x') { g.moveTo(a, q[1]); g.lineTo(e, q[1]); } else { g.moveTo(q[0], a); g.lineTo(q[0], e); } g.stroke(); }, L = v === 'x' ? W : H; if (o) { s(0, o[v] - 44); s(o[v] + 44, L); } else s(0, L); }); g.lineCap = 'round'; }; ring(22, INK, 8); ring(12, k, 8); const pl = (GT.RANDPLAN || {})[M.id] || {}; g.lineCap = 'butt'; g.lineWidth = 12; for (const z in pl) pl[z].forEach((q) => { g.strokeStyle = { gaas: '#b4bcc6', bouw: '#f2953a', hout: '#a5713f' }[q[2]]; const r = z === 'n' || z === 'w' ? 8 : z === 'o' ? W - 8 : H - 8, a = Math.max(q[0], 2), b = Math.min(q[1], (z === 'n' || z === 'z' ? W : H) - 2); g.beginPath(); if (z === 'n' || z === 'z') { g.moveTo(a, r); g.lineTo(b, r); } else { g.moveTo(r, a); g.lineTo(r, b); } g.stroke(); }); g.lineCap = 'round'; }
    /* bomen: kruin met schaduwkant */
    const bm = []; M.statics.forEach((q) => { if (q.k === 't') bm.push([q.x, q.y, 11 + (q.x * 7 + q.y * 3) % 5]); });
    [[2.5, 3.5, 2.6, INK], [0, 0, 0, '#3f8f3a'], [-2.4, -2.6, -3.6, '#62b844']].forEach((q) => { g.fillStyle = q[3]; g.beginPath(); bm.forEach((b) => { g.moveTo(b[0] + q[0] + b[2] + q[2], b[1] + q[1]); g.arc(b[0] + q[0], b[1] + q[1], b[2] + q[2], 0, 7); }); g.fill(); });
    /* gebouwen: slagschaduw, dak in twee tinten, winkels met een gestreepte luifel aan de straatkant */
    const lijst = M.net ? M.gebouwen.map((b) => ({ x: b.x, y: b.z != null ? b.z : b.y, a: b.a || 0, w: b.w, d: b.d, poi: b.id, dak: b.key && b.key.roof })) : M.blds.map((b) => ({ x: (b.bx + b.bw / 2) * T, y: (b.by + b.bh) * T, a: 0, w: b.bw * T, d: b.bh * T, poi: b.poi, dak: b.key && b.key.roof }));
    const doos = (b, m, k) => { g.fillStyle = k; g.fillRect(-b.w / 2 - m, -b.d - m, b.w + m * 2, b.d + m * 2); };
    const DAK = ['#c8553f', '#a8483c', '#d9784a', '#8a5a6a'];
    lijst.forEach((b) => { g.save(); g.translate(b.x + 6, b.y + 8); g.rotate(b.a); doos(b, 2, 'rgba(28,20,36,.42)'); g.restore(); });
    lijst.forEach((b, i) => {
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); const wk = b.poi && GT.SHOPS[b.poi], k = b.poi === 'garagebox' ? '#7fa8e8' : wk ? '#ffb23e' : typeof b.dak === 'string' && b.dak[0] === '#' ? b.dak : DAK[i % 4];
      doos(b, 3, INK); doos(b, 0, k); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-b.w / 2, -b.d, b.w, b.d * 0.46); g.fillStyle = INK; g.fillRect(-b.w / 2, -b.d * 0.54 - 1.2, b.w, 2.4);
      if (wk) { const n = Math.max(4, Math.round(b.w / 9)), q = b.w / n; g.fillStyle = INK; g.fillRect(-b.w / 2 - 3, -9, b.w + 6, 15); for (let z = 0; z < n; z++) { g.fillStyle = z % 2 ? '#fff6e0' : '#e8483a'; g.fillRect(-b.w / 2 + z * q, -6.5, q + 0.3, 10); } }
      g.restore();
    });
    c.schaal = F; return c;
  };
})();
