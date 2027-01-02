/* GTArge - 3D: nieuwe voertuigen (cel-shaded). Alle zestien; de rijeigenschappen en maten (l, w) staan in sprites.js en zijn niet veranderd.
   Lokale maten in wereldeenheden: voorkant = +x, omhoog = +y, opzij = z. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, R = (GT.r3d = GT.r3d || {});
  const { M3, mul, tr, rotX, rotY, rotZ } = R.mx, hx = R.hx, mulc = R.mulc, mixc = R.mixc, PI = Math.PI;
  const A = M3(), W = M3(), E = M3(), t = M3(), rm = M3(), WHITE = [1, 1, 1];
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));

  /* zijaanzicht (punten tegen de klok in: x naar rechts, y omhoog) uitgetrokken over de breedte, met een afgeronde rand van maat b.
     hw(x, y) = halve breedte op dat punt. cols[i] = kleur van het dakvlak tussen punt i en i+1 */
  function slab(d, m, P, hw, b, col, cols) {
    const n = P.length, N = [], In = []; let mx = 0, my = 0; P.forEach((p) => { mx += p[0] / n; my += p[1] / n; });
    const en = P.map((p, i) => { const q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    for (let i = 0; i < n; i++) { const a = en[(i + n - 1) % n], c = en[i]; let x = a[0] + c[0], y = a[1] + c[1]; const l = Math.hypot(x, y) || 1; N.push([x / l, y / l]); const k = Math.min(1.6, 1 / Math.max(0.5, (x / l) * c[0] + (y / l) * c[1])); In.push([P[i][0] - x / l * b * k, P[i][1] - y / l * b * k]); }
    const V = (p, z) => [m[0] * p[0] + m[1] * p[1] + m[2] * z + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * z + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * z + m[11]];
    const D = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; return [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]; };
    const put = (p, n1, h, c) => { const i = d.n; d.vert(p[0], p[1], p[2], n1[0], n1[1], n1[2], c, 1, d.white[0], d.white[1]); d.hn[i * 3] = h[0]; d.hn[i * 3 + 1] = h[1]; d.hn[i * 3 + 2] = h[2]; };
    const w = P.map((p) => hw(p[0], p[1]));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ci = cols && cols[i] ? cols[i] : col, wi = w[i], wj = w[j], soft = en[(i + n - 1) % n][0] * en[i][0] + en[(i + n - 1) % n][1] * en[i][1] > 0.82, softj = en[i][0] * en[j][0] + en[i][1] * en[j][1] > 0.82;
      const ni = soft ? N[i] : en[i], nj = softj ? N[j] : en[i], a = V(P[i], wi - b), c = V(P[j], wj - b), a2 = V(P[i], -wi + b), c2 = V(P[j], -wj + b);
      const f0 = D(ni[0], ni[1], 0), f1 = D(nj[0], nj[1], 0), h = (k, z) => D(N[k][0], N[k][1], z);
      // boven/onder/voor/achter
      put(a, f0, h(i, 0.6), ci); put(a2, f0, h(i, -0.6), ci); put(c2, f1, h(j, -0.6), ci); put(a, f0, h(i, 0.6), ci); put(c2, f1, h(j, -0.6), ci); put(c, f1, h(j, 0.6), ci);
      for (let s = 1; s >= -1; s -= 2) {   // schuine rand en zijvlak
        const p0 = s > 0 ? a : a2, p1 = s > 0 ? c : c2, q0 = V(In[i], s * wi), q1 = V(In[j], s * wj), e0 = D(N[i][0], N[i][1], s * 1.1), e1 = D(N[j][0], N[j][1], s * 1.1), z = D(0, 0, s), hi = h(i, s * 0.6), hj = h(j, s * 0.6), q0h = h(i, s * 1.4), q1h = h(j, s * 1.4);
        const T = s > 0 ? [[p0, e0, hi], [p1, e1, hj], [q1, e1, q1h], [p0, e0, hi], [q1, e1, q1h], [q0, e0, q0h]] : [[p0, e0, hi], [q1, e1, q1h], [p1, e1, hj], [p0, e0, hi], [q0, e0, q0h], [q1, e1, q1h]];
        T.forEach((v) => put(v[0], v[1], v[2], col));
        const c0 = V([mx, my], s * hw(mx, my)); if (s > 0) { put(c0, z, z, col); put(q0, z, q0h, col); put(q1, z, q1h, col); } else { put(c0, z, z, col); put(q1, z, q1h, col); put(q0, z, q0h, col); }
      }
    }
  }
  /* vlakje uit 4 lokale punten (tegen de klok in van buiten gezien) */
  function patch(d, m, a, b, c, e, col) {
    const V = (p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
    const A1 = V(a), B1 = V(b), C1 = V(c), E1 = V(e), ux = B1[0] - A1[0], uy = B1[1] - A1[1], uz = B1[2] - A1[2], vx = E1[0] - A1[0], vy = E1[1] - A1[1], vz = E1[2] - A1[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; d.face(A1, B1, C1, E1, nx / l, ny / l, nz / l, col, 1, d.white);
  }
  R.slab = slab; R.patch = patch;

  /* ondergrond per wiel: elk wiel staat op zijn eigen stukje grond en de bak kantelt mee. Kijkt iets vooruit, zodat een wiel de stoeprand oprijdt en er nooit in staat */
  let TW = 0, TLX = 1, TLZ = 1;
  R.ondergrond = function (M, c) {
    const D = GT.CARS[c.type], lx = D.l * 0.31, lz = Math.max(0.6, D.w / 2 - 1), co = Math.cos(c.ang), si = Math.sin(c.ang), sp = Math.abs(c.sp || 0), re = 2.6 + sp * 0.03, g = c._gr || (c._gr = { t: -9, h: null, x: c.x, y: c.y }), dt = cl(S.time - g.t, 0, 0.1);
    if (c.laag && (D.boot || M.bult && M.bult(c.x, c.y) > 0)) { const b = D.boot ? 1 : 0, sp1 = Math.min(1, sp / 90); return { y: (-0.5 + Math.sin(S.time * 1.5 + c.id) * 0.3) * b, nk: (Math.sin(S.time * 1.1 + c.id * 2) * 0.008 + sp1 * 0.022) * b, kz: (Math.sin(S.time * 1.3 + c.id) * 0.016 + (c.om || 0) * 0.07) * b, tw: 0, lx, lz }; }   // [NIEUW] op het water, ook onder de hoge brug
    const vers = !g.h || Math.hypot(c.x - g.x, c.y - g.y) > 40 || S.time - g.t > 0.5, h = g.h || (g.h = [0, 0, 0, 0]); g.t = S.time; g.x = c.x; g.y = c.y;
    for (let i = 0; i < 4; i++) { const u = i < 2 ? lx : -lx, v = i % 2 ? lz : -lz; let m = 0;
      for (const p of [[0, 0], [re, 0], [-re, 0], [0, 1.3], [0, -1.3], [1.6, 1], [1.6, -1], [-1.6, 1], [-1.6, -1]]) { const a = u + p[0], b = v + p[1], q = R.groundH(M, c.x + a * co - b * si, c.y + a * si + b * co); if (q > m) m = q; }
      h[i] = vers ? m : h[i] + (m - h[i]) * Math.min(1, dt * (m > h[i] ? 45 : 14)); }
    return { y: (h[0] + h[1] + h[2] + h[3]) / 4, nk: Math.atan((h[0] + h[1] - h[2] - h[3]) / (4 * lx)), kz: -Math.atan((h[1] + h[3] - h[0] - h[2]) / (4 * lz)), tw: (h[1] - h[0] - h[3] + h[2]) / 4, lx, lz };
  };
  function helling(o) { const g = o.gr; TW = 0; if (!g) return; TW = g.tw; TLX = g.lx; TLZ = g.lz; rotZ(rm, g.nk); mul(A, rm, A); rotX(rm, g.kz); mul(A, rm, A); }

  /* wiel met draaiende velg; miss = wieldop kwijt */
  function wheel(d, m, x, y, z, r, w, spin, steer, miss, velg) {
    const s = Math.sign(z), K = R.toon.ink; tr(t, x, y + TW * cl(x / TLX, -1.2, 1.2) * cl(z / TLZ, -1.2, 1.2), z); mul(m, t, W); if (steer) { rotY(rm, -steer); mul(W, rm, W); } rotX(rm, s * PI / 2); mul(W, rm, W); rotY(rm, s * spin); mul(W, rm, W);   // lokale +y = naar buiten
    d.tube(W, 0, 0, -w, w * 0.72, r, r, r, r, K(hx('#16141a')), null, 16, false, true); d.tube(W, 0, 0, w * 0.72, w, r, r, r * 0.86, r * 0.86, K(hx('#16141a')), null, 16, true, false);
    d.ow = 0; const rc = hx(velg || (miss ? '#6b6470' : '#d3d6dc'));
    d.tube(W, 0, 0, w, w + 0.1, r * 0.64, r * 0.64, r * 0.6, r * 0.6, rc, null, 14, true, false);
    if (miss) for (let i = 0; i < 4; i++) { const a = i * PI / 2; tr(t, Math.cos(a) * r * 0.3, w + 0.12, Math.sin(a) * r * 0.3); mul(W, t, E); d.box(E, 0.17, 0.08, 0.17, '#2c2832'); }
    else { for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; rotY(rm, a); mul(W, rm, E); tr(t, r * 0.37, w + 0.12, 0); mul(E, t, E); d.box(E, r * 0.17, 0.05, r * 0.1, '#4b4652'); } d.tube(W, 0, 0, w + 0.1, w + 0.24, r * 0.17, r * 0.17, r * 0.12, r * 0.12, '#f4f2ea', null, 8, true, false); }
    d.ow = 1;
  }

  /* veren, wielen en stuur: puur beeld, het rijden zelf verandert er niet door */
  function motion(c, L) {
    const now = S.time, v = c._v || (c._v = { t: now, sp: c.sp, ang: c.ang, spin: 0, st: 0, roll: 0, rv: 0, pit: 0, pv: 0 }), dt = cl(now - v.t, 0, 0.05); if (dt <= 0) return v;
    const acc = (c.sp - v.sp) / dt, dA = GT.angDiff(v.ang, c.ang) / dt; v.t = now; v.sp = c.sp; v.ang = c.ang;
    v.spin = (v.spin + c.sp * dt / 2.45) % (2 * PI); v.st += (cl(Math.abs(c.sp) > 6 ? dA * L * 0.55 / Math.max(28, Math.abs(c.sp)) * Math.sign(c.sp || 1) * 2.2 : 0, -0.6, 0.6) - v.st) * Math.min(1, dt * 12);
    const spr = (x, vv, goal) => { vv += ((goal - x) * 190 - vv * 11) * dt; return [x + vv * dt, vv]; };
    let q = spr(v.roll, v.rv, cl(dA * c.sp * 0.00042, -0.13, 0.13)); v.roll = q[0]; v.rv = q[1]; q = spr(v.pit, v.pv, cl(acc * 0.00034, -0.09, 0.09)); v.pit = q[0]; v.pv = q[1]; return v;
  }

  function hatch(d, c, o) {
    const K = R.toon.ink, fl = o.flash ? 0.6 : 0, F = (x) => { x = K(typeof x === 'string' ? hx(x) : x); return fl ? mixc(x, WHITE, fl) : x; };
    const col = F(c.wreck ? '#3a3436' : c.col), lo = F(mulc(hx(c.wreck ? '#3a3436' : c.col), 0.72)), prim = F(c.wreck ? '#2e2a2c' : '#8b8890'), blk = F('#201d26'), glass = F(c.wreck ? '#1c1a20' : '#35516e'), shine = F('#9fd6ea'), chrome = F('#d6d8dc');
    const v = motion(c, 22), hl = 11, hw = 6;
    rotY(rm, -c.ang); tr(t, o.x, o.y, o.z); mul(t, rm, A); helling(o);
    // wielen staan op de grond, de bak veert erboven
    const WX = 6.7, WR = 2.35, WZ = hw - 0.75;
    [[WX, -1], [WX, 1], [-WX + 0.1, -1], [-WX + 0.1, 1]].forEach((p) => wheel(d, A, p[0], WR, p[1] * WZ, WR, 0.95, v.spin, p[0] > 0 ? v.st : 0, p[0] < 0 && p[1] > 0));
    tr(t, 0, 2.0, 0); mul(A, t, A); rotX(rm, v.roll); mul(A, rm, A); rotZ(rm, v.pit); mul(A, rm, A); tr(t, 0, -2.0 + (c.wreck ? -0.5 : 0) + Math.abs(Math.sin(S.time * 31 + c.id)) * (c.driver && !c.wreck ? 0.05 : 0), 0); mul(A, t, A);

    d.gl = c.wreck ? 0 : 0.9;
    // onderbak: hoekig jaren-tachtigmodel met een iets aflopende neus
    const hwB = (x, y) => hw - 0.15 - (y > 5 ? (y - 5) * 0.28 : 0) - (y < 2.4 ? (2.4 - y) * 0.3 : 0) - (Math.abs(x) > 9 ? (Math.abs(x) - 9) * 0.22 : 0);
    const body = [[-10.7, 1.7], [10.2, 1.7], [10.9, 2.5], [10.95, 4.7], [10.3, 5.55], [4.4, 6.35], [-9.9, 6.45], [-10.85, 5.7], [-10.95, 2.6]];
    slab(d, A, body, hwB, 0.45, col, [lo, lo, null, null, null, null, null, null, null]);
    // kuip met ramen: schuine voorruit, bijna rechte achterklep
    const y0 = 6.0, y1 = 10.35, hwC = (x, y) => hw - 0.55 - (y - y0) * 0.24;
    slab(d, A, [[-10.0, y0], [5.2, y0], [1.5, 10.0], [0.9, y1], [-7.6, y1 + 0.1], [-8.5, 9.9]], hwC, 0.4, col);
    d.gl = 0; d.ow = 0;
    // zijramen (volgen de schuine wand) met glansstrepen en een deurstijl
    for (let s = -1; s <= 1; s += 2) {
      const z = (y) => s * (hwC(0, y) + 0.05), W4 = (a, b, c2, e, cc, off) => { const f = (p) => [p[0], p[1], z(p[1]) + s * (off || 0)]; s > 0 ? patch(d, A, f(a), f(b), f(c2), f(e), cc) : patch(d, A, f(b), f(a), f(e), f(c2), cc); };
      W4([-2.6, 6.75], [3.7, 6.75], [1.05, 9.7], [-2.6, 9.7], glass); W4([-8.75, 6.75], [-3.5, 6.75], [-3.5, 9.7], [-7.7, 9.7], glass);
      W4([-1.5, 6.75], [-0.5, 6.75], [1.05, 9.7], [0.05, 9.7], shine, 0.04); W4([0.0, 6.75], [0.4, 6.75], [1.5, 9.0], [1.35, 9.4], shine, 0.04); W4([-7.1, 6.75], [-6.2, 6.75], [-4.9, 9.7], [-5.8, 9.7], shine, 0.04);
      // deurnaad, stootstrip, greep
      const zb = s * (hw - 0.1), B1 = (x, y, X, Y, cc, off, Z) => { tr(t, x, y, zb + s * (off || 0)); mul(A, t, E); d.box(E, X, Y, Z || 0.05, cc); };
      B1(3.55, 4.3, 0.09, 1.9, blk); B1(-3.05, 4.3, 0.09, 1.9, blk); B1(-0.1, 3.55, 3.55, 0.28, blk, 0.02, 0.12); B1(-2.1, 5.35, 0.62, 0.16, blk, 0.05, 0.12);
      if (s > 0 && !c.wreck) { patch(d, A, [-0.05 - 2.9, 2.35, zb + 0.06], [3.45, 2.35, zb + 0.06], [3.45, 3.25, zb + 0.06], [-2.95, 3.25, zb + 0.06], prim); patch(d, A, [-2.95, 3.85, zb + 0.06], [3.45, 3.85, zb + 0.06], [3.45, 5.0, zb + 0.06], [-2.95, 5.0, zb + 0.06], prim); }   // vervangen deur, nooit overgespoten
    }
    // voorruit en achterruit
    { const f = (k, z, off) => [5.2 - 3.7 * k + 0.05 * off, y0 + 4.0 * k + 0.05 * off, z]; patch(d, A, f(0.14, 4.75, 1), f(0.14, -4.75, 1), f(0.95, -4.1, 1), f(0.95, 4.1, 1), glass); patch(d, A, f(0.14, 1.6, 2), f(0.14, 0.2, 2), f(0.95, 1.5, 2), f(0.95, 2.8, 2), shine); patch(d, A, f(0.14, -0.6, 2), f(0.14, -1.1, 2), f(0.95, 0.35, 2), f(0.95, 0.85, 2), shine);
      const g = (k, z, off) => [-10.0 + 1.5 * k - 0.06 * off, y0 + 3.9 * k, z]; patch(d, A, g(0.22, -4.5, 1), g(0.22, 4.5, 1), g(0.92, 4.0, 1), g(0.92, -4.0, 1), glass); patch(d, A, g(0.22, -1.6, 2), g(0.22, -0.4, 2), g(0.92, 0.9, 2), g(0.92, -0.3, 2), shine);
      tr(t, 5.25, 6.35, 1.2); mul(A, t, E); rotZ(rm, 0.12); mul(E, rm, E); d.box(E, 0.1, 0.08, 2.1, blk); }
    d.ow = 0.8;
    // wielkasten: donkere boog met een dikke rand
    for (const p of [[WX, -1], [WX, 1], [-WX + 0.1, -1], [-WX + 0.1, 1]]) {
      const zz = p[1] * (hw - 0.3), ar = []; for (let i = 0; i <= 10; i++) { const a = -0.12 + (PI + 0.24) * i / 10; ar.push([p[0] + Math.cos(a) * 3.0, 2.1 + Math.sin(a) * 3.0, zz, -Math.sin(a), Math.cos(a), 0, 0.42, 0.62]); }
      d.ow = 0; for (let i = 0; i < 10; i++) { const a = ar[i], b = ar[i + 1], z2 = zz + p[1] * 0.28, C0 = [p[0], 2.1, z2]; p[1] > 0 ? patch(d, A, C0, [a[0], a[1], z2], [b[0], b[1], z2], C0, blk) : patch(d, A, C0, [b[0], b[1], z2], [a[0], a[1], z2], C0, blk); }
      d.ow = 0.8; d.loft(A, ar, 8, p[0] < 0 && p[1] < 0 ? prim : lo, { sq: 3 });
    }
    // bumpers, grille, lampen, nummerplaat
    const BX = (x, y, z, X, Y, Z, cc) => { tr(t, x, y, z); mul(A, t, E); d.box(E, X, Y, Z, cc, null, true); };
    d.loft(A, [[10.75, 2.35, -5.7, 0, 0, 1, 0.62, 0.7], [11.2, 2.35, -4.4, 0.1, 0, 1, 0.62, 0.7], [11.3, 2.35, 0, 0, 0, 1, 0.62, 0.7], [11.2, 2.35, 4.4, -0.1, 0, 1, 0.62, 0.7], [10.75, 2.35, 5.7, 0, 0, 1, 0.62, 0.7]], 8, blk, { sq: 3.5, c0: 0.2, c1: 0.2, up: [1, 0, 0] });
    { const hang = c.wreck ? 0.16 : 0.055; tr(t, -11.05, 2.45, 0); mul(A, t, W); rotX(rm, hang); mul(W, rm, W); d.loft(W, [[0.35, 0, -5.7, 0, 0, 1, 0.62, 0.7], [-0.15, 0, -4.4, 0, 0, 1, 0.62, 0.7], [-0.2, 0, 0, 0, 0, 1, 0.62, 0.7], [-0.15, 0, 4.4, 0, 0, 1, 0.62, 0.7], [0.35, 0, 5.7, 0, 0, 1, 0.62, 0.7]], 8, blk, { sq: 3.5, c0: 0.2, c1: 0.2, up: [1, 0, 0] });
      d.ow = 0; tr(t, -0.1, 0, 3.6); mul(W, t, E); rotX(rm, 0.2); mul(E, rm, E); d.box(E, 0.85, 0.78, 0.55, '#b9bcc2', null, true); d.ow = 0.8; }   // scheve achterbumper met een reep ducttape
    d.ow = 0; BX(10.98, 4.1, 0, 0.08, 0.72, 2.9, blk); for (let i = 0; i < 3; i++) BX(11.06, 3.62 + i * 0.48, 0, 0.05, 0.09, 2.75, chrome);
    BX(11.95, 2.4, 0, 0.06, 0.55, 1.75, '#ffc928'); BX(-11.98, 2.5, -0.4, 0.06, 0.5, 1.7, '#ffc928'); for (let i = 0; i < 6; i++) if (i % 3 !== 2) { BX(12.02, 2.4, 1.2 - i * 0.48, 0.03, 0.26, 0.15, blk); BX(-12.04, 2.5, -1.6 + i * 0.48, 0.03, 0.24, 0.15, blk); }
    const nacht = GT.nightFactor() > 0.15 && c.driver && !c.wreck, lamp = c.wreck ? F('#4a4648') : nacht ? [1.5, 1.45, 1.1] : F('#fff3c4');
    for (let s = -1; s <= 1; s += 2) {
      tr(t, 10.95, 4.15, s * 4.1); mul(A, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.ow = 0.7; d.tube(E, 0, 0, -0.2, 0.22, 0.98, 0.98, 0.98, 0.98, chrome, null, 14, true, false); d.ow = 0; d.tube(E, 0, 0, 0.22, 0.3, 0.78, 0.78, 0.7, 0.7, s < 0 && c.hp < c.maxHp * 0.6 ? F('#55515a') : lamp, null, 14, true, false);
      BX(10.75, 3.0, s * 4.4, 0.12, 0.28, 0.8, '#ff9a2e'); BX(-10.98, 4.55, s * 4.55, 0.1, 0.95, 0.72, o.brake ? '#ff4a30' : '#b81f22'); BX(-11.02, 3.95, s * 4.55, 0.1, 0.28, 0.66, '#ff9a2e');
      d.ow = 0.7; tr(t, 4.0, 7.0, s * (hw + 0.35)); mul(A, t, E); d.loft(E, [[0, 0, -0.7, 0, 0, 1, 0.5, 0.42], [0, 0.05, 0.6, 0, 0, 1, 0.55, 0.45]], 8, s < 0 ? blk : col, { sq: 3, c0: 0.1, c1: 0.15, up: [1, 0, 0] });
    }
    // uitlaat, dakrails-restje en een veel te lange antenne die meezwaait
    d.ow = 0.6; tr(t, -11.3, 1.5, 3.6); mul(A, t, E); rotZ(rm, PI / 2); mul(E, rm, E); d.tube(E, 0, 0, -0.9, 0.5, 0.42, 0.42, 0.42, 0.42, '#77727c', null, 9, true, false);
    { const wv = Math.sin(S.time * 9 + c.id) * 0.05 * cl(Math.abs(c.sp) / 60, 0, 1) - cl(c.sp * 0.0022, -0.1, 0.32); const L = [], n = 5; for (let i = 0; i <= n; i++) { const k = i / n; L.push([1.0 - 0.4 * k + wv * k * k * 5.5, 10.2 + 5.2 * k - Math.abs(wv) * k * k, -3.6, wv * k * 2 - 0.08, 1, 0, 0.1, 0.1]); } d.ow = 0.45; d.loft(A, L, 5, blk); d.sph(A, L[n][0], L[n][1] + 0.35, -3.6, 0.46, 0.46, 0.46, '#ff5a3c', 9, 6); }
    // deuk in de motorkap en roestplekken
    d.ow = 0; if (!c.wreck) { const rst = F('#a4552c'); [[8.9, 2.45, 1.3, 0.35], [-8.9, 2.6, 0.9, 0.5], [-4.3, 2.25, 0.8, 0.28]].forEach((q) => { for (let s = -1; s <= 1; s += 2) { const z = s * (hwB(q[0], 3) + 0.08), p = (x, y) => [q[0] + x * q[2], q[1] + y * q[3], z]; const a = p(-1, -0.6), b = p(0.8, -1), c2 = p(1, 0.5), e = p(-0.4, 1); s > 0 ? patch(d, A, a, b, c2, e, rst) : patch(d, A, b, a, e, c2, rst); } }); }
    d.ow = 1; d.gl = 0;
    return A;
  }
  /* ---------- gereedschapskist voor de andere vijftien ---------- */
  const T1 = M3(), PM = M3();
  function begin(d, c, o, opt) {
    opt = opt || {}; const K = R.toon.ink, fl = o.flash ? 0.6 : 0, wr = !!c.wreck, F = (x) => { x = K(typeof x === 'string' ? hx(x) : x); return fl ? mixc(x, WHITE, fl) : x; };
    const TY = GT.CARS[c.type], L = TY.l, hl = L / 2, hw = TY.w / 2, v = motion(c, L), base = hx(wr ? '#3a3436' : c.col), hi = d.k > 0.62;
    const k = { d, c, o, F, wr, L, hl, hw, v, hi, A, col: F(base), lo: F(mulc(base, 0.72)), licht: F(mixc(base, WHITE, 0.22)), prim: F(wr ? '#2e2a2c' : '#8b8890'), blk: F('#201d26'), glas: F(wr ? '#1c1a20' : '#35516e'), glans: F('#9fd6ea'), chroom: F('#d6d8dc') };
    rotY(rm, -c.ang); tr(t, o.x, o.y, o.z); mul(t, rm, A); helling(o);
    k.nacht = GT.nightFactor() > 0.15 && c.driver && !wr; k.lamp = wr ? F('#4a4648') : k.nacht ? [1.5, 1.45, 1.1] : F('#fff3c4');
    k.wielen = (P, r, w, velg) => { P.forEach((q) => wheel(d, A, q[0], q[3] || r, q[1], q[3] || r, q[4] || w, v.spin * 2.45 / (q[3] || r), q[2] ? v.st : 0, false, velg)); };
    k.veer = (h, sterk) => { sterk = sterk || 1; tr(t, 0, h, 0); mul(A, t, A); rotX(rm, v.roll * sterk); mul(A, rm, A); rotZ(rm, v.pit * sterk + (opt.neus || 0)); mul(A, rm, A); tr(t, 0, -h - (wr ? 0.5 : 0) + Math.abs(Math.sin(S.time * 31 + c.id)) * (c.driver && !wr ? opt.tril || 0.05 : 0), 0); mul(A, t, A); };
    k.B = (x, y, z, X, Y, Z, cc, a, b) => { tr(t, x, y, z); mul(A, t, E); if (a) { rotZ(rm, a); mul(E, rm, E); } if (b) { rotX(rm, b); mul(E, rm, E); } d.box(E, X, Y, Z, typeof cc === 'string' ? F(cc) : cc, null, true); };
    k.buis = (x, y, z, as, h0, h1, r0, r1, cc, n, c1, dek) => { tr(t, x, y, z); mul(A, t, E); if (as === 'x') { rotZ(rm, -PI / 2); mul(E, rm, E); } if (as === 'z') { rotX(rm, PI / 2); mul(E, rm, E); } d.tube(E, 0, 0, h0, h1, r0, r0, r1, r1, typeof cc === 'string' ? F(cc) : cc, c1 ? F(c1) : null, n || 12, dek !== false, dek !== false); };
    k.bol = (x, y, z, X, Y, Z, cc, n, oo) => d.sph(A, x, y, z, X, Y, Z, typeof cc === 'string' ? F(cc) : cc, n || 12, Math.ceil((n || 12) * 0.6), oo);
    /* vlakje op een zijkant: punten [x,y]; z = functie van y */
    k.zij = (sd, P, z, cc) => { const f = (q) => [q[0], q[1], sd * (typeof z === 'function' ? z(q[1], q[0]) : z)]; cc = typeof cc === 'string' ? F(cc) : cc; const [a, b, e, g] = P; sd > 0 ? patch(d, A, f(a), f(b), f(e), f(g), cc) : patch(d, A, f(b), f(a), f(g), f(e), cc); };
    /* cabine: trapezium xa..xb op hoogte y0 naar xc..xd op y1; ramen rondom met glansstrepen. stijl = x-plekken van de raamstijlen */
    k.cabine = (q) => {
      const { xa, xb, xc, xd, y0, y1 } = q, hc = q.hc || ((y) => hw - 0.55 - (y - y0) * 0.24), H = y1 - y0, xL = (y) => xa + (xc - xa) * (y - y0) / H, xR = (y) => xb + (xd - xb) * (y - y0) / H;
      d.gl = wr ? 0 : 0.9; d.ow = 1; slab(d, A, [[xa, y0], [xb, y0], [xd + (xb - xd) * 0.09, y1 - H * 0.09], [xd - 0.6, y1], [xc + 0.6, y1 + (q.bol || 0)], [xc + (xa - xc) * 0.09, y1 - H * 0.09]], (x, y) => hc(y), 0.42, q.col || k.col); d.gl = 0; d.ow = 0;
      const ya = y0 + (q.dy || 0.65), yb = y1 - 0.7, e = 0.95, xs = [null].concat(q.stijl || [], [null]), z = (y) => hc(y) + 0.05;
      for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < xs.length - 1; i++) {
        const l = (y) => (xs[i] == null ? xL(y) + e : xs[i] + 0.3), r = (y) => (xs[i + 1] == null ? xR(y) - e : xs[i + 1] - 0.3); if (r(yb) - l(yb) < 0.3) continue;
        k.zij(sd, [[l(ya), ya], [r(ya), ya], [r(yb), yb], [l(yb), yb]], z, k.glas); if (!hi) continue;
        const w = Math.min(r(ya) - l(ya), r(yb) - l(yb)), s0 = Math.max(l(ya), l(yb)) + w * 0.18; k.zij(sd, [[s0, ya], [s0 + w * 0.16, ya], [s0 + w * 0.5, yb], [s0 + w * 0.34, yb]], (y) => z(y) + 0.04, k.glans);
      }
      const ruit = (x0, x1, sg) => { const nx = H, ny = (x0 - x1), l = Math.hypot(nx, ny) * sg, f = (u, zz, off) => { const y = y0 + H * u; return [x0 + (x1 - x0) * u + nx / l * off * (sg > 0 ? 1 : 1), y + ny / l * off * sg * sg, zz]; }, u0 = (ya - y0) / H, u1 = (yb - y0) / H + 0.02, za = hc(ya) - 0.55, zb = hc(yb) - 0.5;
        const Q = (a, b, c2, e2, cc) => (sg > 0 ? patch(d, A, a, b, c2, e2, cc) : patch(d, A, b, a, e2, c2, cc));
        Q(f(u0, za, 0.06), f(u0, -za, 0.06), f(u1, -zb, 0.06), f(u1, zb, 0.06), k.glas); if (hi) { Q(f(u0, za * 0.45, 0.1), f(u0, za * 0.1, 0.1), f(u1, za * 0.4, 0.1), f(u1, za * 0.72, 0.1), k.glans); Q(f(u0, -za * 0.05, 0.1), f(u0, -za * 0.15, 0.1), f(u1, za * 0.15, 0.1), f(u1, za * 0.26, 0.1), k.glans); } };
      ruit(xb, xd, 1); if (!q.dicht) ruit(xa, xc, -1); d.ow = 1;
    };
    k.kast = (P, r, cc, y) => P.forEach((q) => {   // wielkasten: donkere holte met een dikke rand
      const s2 = Math.sign(q[1]), zz = s2 * (hw - 0.3), y1 = y || 2.1, n = hi ? 10 : 6, ar = []; for (let i = 0; i <= n; i++) { const a = -0.12 + (PI + 0.24) * i / n; ar.push([q[0] + Math.cos(a) * r, y1 + Math.sin(a) * r, zz, -Math.sin(a), Math.cos(a), 0, 0.4, 0.62]); }
      d.ow = 0; for (let i = 0; i < n; i++) { const a = ar[i], b = ar[i + 1], z2 = zz + s2 * 0.28, C0 = [q[0], y1, z2]; s2 > 0 ? patch(d, A, C0, [a[0], a[1], z2], [b[0], b[1], z2], C0, k.blk) : patch(d, A, C0, [b[0], b[1], z2], [a[0], a[1], z2], C0, k.blk); }
      d.ow = 0.8; d.loft(A, ar, 8, cc || k.lo, { sq: 3 }); d.ow = 1; });
    k.bumper = (x, y, cc, h) => { const s2 = Math.sign(x), w = hw - 0.3; d.ow = 0.85; d.loft(A, [[x - s2 * 0.45, y, -w, s2 * 0.2, 0, 1, h || 0.62, 0.7], [x, y, -w * 0.76, s2 * 0.1, 0, 1, h || 0.62, 0.7], [x + s2 * 0.1, y, 0, 0, 0, 1, h || 0.62, 0.7], [x, y, w * 0.76, -s2 * 0.1, 0, 1, h || 0.62, 0.7], [x - s2 * 0.45, y, w, -s2 * 0.2, 0, 1, h || 0.62, 0.7]], 8, cc || k.blk, { sq: 3.5, c0: 0.2, c1: 0.2, up: [1, 0, 0] }); d.ow = 1; };
    k.plaat = (x, y, z) => { const s2 = Math.sign(x); d.ow = 0; k.B(x, y, z || 0, 0.06, 0.52, 1.7, '#ffc928'); if (hi) for (let i = 0; i < 6; i++) if (i % 3 !== 2) k.B(x + s2 * 0.07, y, (z || 0) + 1.2 - i * 0.48, 0.03, 0.25, 0.15, k.blk); d.ow = 1; };
    k.koplamp = (x, y, z, r) => { tr(t, x, y, z); mul(A, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.ow = 0.7; d.tube(E, 0, 0, -0.3, 0.22, r, r, r, r, k.chroom, null, 14, true, false); d.ow = 0; d.tube(E, 0, 0, 0.22, 0.32, r * 0.8, r * 0.8, r * 0.7, r * 0.7, k.lamp, null, 14, true, false); d.ow = 1; };
    k.achter = (x, y, z, Y, Z) => { d.ow = 0.6; for (let s2 = -1; s2 <= 1; s2 += 2) { k.B(x, y, s2 * z, 0.12, Y, Z, o.brake ? [1.4, 0.35, 0.25] : '#b81f22'); d.ow = 0; k.B(x - 0.02, y - Y - 0.22, s2 * z, 0.1, 0.2, Z, '#ff9a2e'); d.ow = 0.6; } d.ow = 1; };
    k.spiegel = (x, y, z, cc, g) => { g = g || 1; d.ow = 0.7; for (let s2 = -1; s2 <= 1; s2 += 2) { tr(t, x, y, s2 * z); mul(A, t, E); d.loft(E, [[0, 0, -0.7 * g, 0, 0, 1, 0.5 * g, 0.42 * g], [0, 0.05, 0.6 * g, 0, 0, 1, 0.55 * g, 0.45 * g]], 8, cc || k.blk, { sq: 3, c0: 0.1, c1: 0.15, up: [1, 0, 0] }); } d.ow = 1; };
    k.zwaai = (x, y, w) => { const on = c.siren && !wr ? (Math.floor(S.time * 7) % 2 ? 1 : 2) : 0; d.ow = 0.8; k.B(x, y, 0, 1.0, 0.25, w + 0.2, k.blk); for (let s2 = -1; s2 <= 1; s2 += 2) { const br = on === (s2 > 0 ? 1 : 2); tr(t, x, y + 0.75, s2 * w * 0.55); mul(A, t, E); d.gl = 1; d.loft(E, [[0, 0, -w * 0.42, 0, 0, 1, 0.55, 0.85], [0, 0, w * 0.42, 0, 0, 1, 0.55, 0.85]], 10, s2 > 0 ? (br ? [0.5, 0.9, 1.7] : F('#2a55d8')) : (br ? [1.7, 0.45, 0.4] : F('#c8302c')), { sq: 3, c0: 0.2, c1: 0.2, up: [1, 0, 0] }); d.gl = 0; } d.ow = 1; };
    k.naad = (x, y0, y1, z) => { if (!hi) return; d.ow = 0; for (let s2 = -1; s2 <= 1; s2 += 2) k.B(x, (y0 + y1) / 2, s2 * z, 0.08, (y1 - y0) / 2, 0.05, k.blk); d.ow = 1; };
    k.klink = (x, y, z) => { if (!hi) return; d.ow = 0; for (let s2 = -1; s2 <= 1; s2 += 2) k.B(x, y, s2 * z, 0.6, 0.15, 0.12, k.blk); d.ow = 1; };
    k.vlek = (sd, x, y, r, r2, z, cc, n) => { cc = F(cc); d.ow = 0; const P = []; n = n || 9; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, q = 1 + 0.35 * Math.sin(i * 2.4 + x * 3); P.push([x + Math.cos(a) * r * q, y + Math.sin(a) * r2 * q]); } for (let i = 0; i < n; i++) k.zij(sd, [[x, y], P[i], P[(i + 1) % n], [x, y]], z, cc); d.ow = 1; };
    return k;
  }
  const VIER = (x0, x1, z) => [[x0, -z, 1], [x0, z, 1], [x1, -z, 0], [x1, z, 0]];

  /* ---------- personenwagens ---------- */
  function sedan(d, c, o) {   // Besjefte Wagon: brave gezinsbak, van onder tot boven onder de vlekken
    const k = begin(d, c, o), { hl, hw, B } = k, P = VIER(8.3, -8.2, hw - 0.75); k.wielen(P, 2.35, 0.95); k.veer(2);
    const w = (x, y) => hw - 0.15 - (y > 5 ? (y - 5) * 0.28 : 0) - (y < 2.4 ? (2.4 - y) * 0.3 : 0) - (Math.abs(x) > 11 ? (Math.abs(x) - 11) * 0.3 : 0);
    d.gl = k.wr ? 0 : 0.8; slab(d, A, [[-13.1, 1.7], [12.5, 1.7], [13.3, 2.6], [13.35, 4.6], [12.7, 5.5], [6.4, 6.15], [-7.0, 6.35], [-12.7, 6.0], [-13.35, 5.2], [-13.4, 2.6]], w, 0.5, k.col, [k.lo]);
    k.cabine({ xa: -8.3, xb: 6.4, xc: -5.9, xd: 2.9, y0: 5.9, y1: 9.9, stijl: [-1.6] });
    k.naad(5.2, 2.4, 6, hw - 0.1); k.naad(-1.6, 2.4, 6, hw - 0.1); k.klink(-0.3, 5.3, hw - 0.05); k.klink(-7.0, 5.3, hw - 0.05); d.ow = 0; for (let s = -1; s <= 1; s += 2) B(0, 3.7, s * (hw - 0.05), 4.9, 0.22, 0.12, k.chroom); d.ow = 1;
    k.kast(P, 3.0); k.bumper(13.5, 2.35, k.chroom); k.bumper(-13.5, 2.35, k.chroom); d.ow = 0; B(13.36, 4.1, 0, 0.1, 0.75, 2.5, k.blk); for (let i = -4; i <= 4; i++) B(13.46, 4.1, i * 0.55, 0.05, 0.7, 0.08, k.chroom); d.ow = 1;
    k.koplamp(13.2, 4.15, 3.7, 0.85); k.koplamp(13.2, 4.15, -3.7, 0.85); k.achter(-13.4, 4.75, 4.2, 0.5, 1.2); k.plaat(14.25, 2.4); k.plaat(-14.25, 2.5); k.spiegel(5.2, 6.9, hw + 0.3, k.col);
    if (!k.wr) { const z = (y, x) => w(x, y) + 0.09; [[-9.5, 3.4, 1.7, 1.0], [1.5, 2.7, 2.3, 0.7], [10.6, 3.2, 1.2, 0.9], [-3.8, 4.6, 0.8, 0.5]].forEach((q) => { k.vlek(1, q[0], q[1], q[2], q[3], z, '#6b4423'); k.vlek(-1, -q[0] * 0.8, q[1], q[2], q[3], z, '#6b4423'); });
      d.ow = 0.6; k.bol(-2.2, 10.0, 1.4, 1.2, 0.32, 0.9, '#f4f2ea', 9, { lat0: 0 }); k.bol(-3.0, 10.1, -1.8, 0.7, 0.3, 0.6, '#f4f2ea', 8, { lat0: 0 }); k.bol(1.0, 10.0, -0.4, 0.5, 0.25, 0.7, '#f4f2ea', 8, { lat0: 0 }); d.ow = 0; k.bol(-2.1, 10.25, 1.4, 0.4, 0.2, 0.35, '#7d8a5a', 7, { lat0: 0 }); d.ow = 1; }   // meeuwen hebben hem gevonden
    k.buis(-13.6, 1.4, -3.6, 'x', -1, 0.6, 0.42, 0.42, '#77727c', 9); return A;
  }
  function boete(d, c, o) {   // [NIEUW] Rijdende Boete: lage, lange coupe met eindeloze motorkap en druppelstaart; de bonnen zitten nog onder de ruitenwisser
    const k = begin(d, c, o, { tril: 0.08 }), { hw, B } = k, P = VIER(9.7, -9.0, hw - 0.65); k.wielen([[9.7, -hw + 0.65, 1], [9.7, hw - 0.65, 1], [-9.0, -hw + 0.7, 0, 2.7, 1.25], [-9.0, hw - 0.7, 0, 2.7, 1.25]], 2.6, 1.05, '#565660'); k.veer(1.6);
    const w = (x, y) => hw + 0.05 - (y > 4.4 ? (y - 4.4) * 0.42 : 0) - (y < 2.2 ? (2.2 - y) * 0.25 : 0) - (x > 11 ? (x - 11) * (x - 11) * 0.085 : 0) - (x < -9.5 ? (x + 9.5) * (x + 9.5) * 0.045 : 0) - (Math.abs(x) < 5 ? 0.3 : 0), rood = o.brake ? [1.5, 0.35, 0.25] : k.F('#d3202a'), smal = k.F('#3a3842');
    d.gl = k.wr ? 0 : 1; slab(d, A, [[-14.4, 1.5], [14.2, 1.1], [15.2, 1.7], [15.4, 3.2], [14.6, 4.5], [11.2, 5.35], [4.6, 5.85], [-7.0, 6.1], [-12.4, 5.75], [-15.4, 5.35], [-15.0, 4.2], [-15.3, 2.7]], w, 0.55, k.col, [k.blk]);
    k.cabine({ xa: -12.6, xb: 4.4, xc: -4.6, xd: -0.9, y0: 5.5, y1: 8.9, hc: (y) => hw - 1.0 - (y - 5.5) * 0.44, stijl: [-4.0], bol: 0.12 }); d.gl = 0;
    k.kast(P.slice(0, 2), 3.05, k.col, 2.3); k.kast(P.slice(2), 3.2, k.col, 2.35);
    // motorkap: lange vouwen en twee ontluchters
    d.ow = 0; const Y = (x) => (x > 11.2 ? 4.5 + (14.6 - x) * 0.25 : x > 4.6 ? 5.35 + (11.2 - x) * 0.0758 : 5.85) + 0.05, kap = (x0, x1, z0, z1, br, cc) => patch(d, A, [x0, Y(x0), z0 + br], [x1, Y(x1), z1 + br], [x1, Y(x1), z1 - br], [x0, Y(x0), z0 - br], cc);
    for (let s = -1; s <= 1; s += 2) { kap(4.9, 11.1, s * 2.5, s * 1.7, 0.1, k.lo); kap(11.3, 14.4, s * 1.68, s * 1.3, 0.1, k.lo); if (k.hi) for (let i = 0; i < 3; i++) kap(6.4 + i * 0.8, 6.85 + i * 0.8, s * 3.5, s * 3.45, 0.75, k.blk); }
    // neus: brede grille met staande spijlen, boze smalle lampen, splitter
    B(15.12, 2.95, 0, 0.35, 0.95, 2.35, k.blk); for (let i = -4; i <= 4; i++) B(15.5, 2.95, i * 0.5, 0.06, 0.85, 0.09, k.chroom); d.ow = 0.7; B(14.5, 1.15, 0, 1.15, 0.16, 5.0, k.blk);
    for (let s = -1; s <= 1; s += 2) { d.ow = 0.5; B(14.55, 3.85, s * 3.95, 0.55, 0.36, 1.25, k.blk, 0, s * 0.2); d.ow = 0; B(15.06, 3.85, s * 3.85, 0.1, 0.16, 1.05, k.lamp, 0, s * 0.2); B(14.6, 2.1, s * 4.0, 0.45, 0.55, 0.95, k.blk);
      // zijkant: ontluchter achter het voorwiel, sierstrip, dorpel
      k.zij(s, [[4.4, 2.7], [5.9, 2.7], [5.4, 4.3], [4.9, 4.3]], (y, x) => w(x, y) + 0.1, k.blk); k.zij(s, [[-5.2, 2.0], [5.6, 2.0], [5.4, 2.3], [-5.0, 2.3]], (y, x) => w(x, y) + 0.1, smal); }
    k.naad(3.6, 2.4, 5.6, hw - 0.2); k.naad(-4.6, 2.4, 5.6, hw - 0.2); k.klink(-3.2, 4.9, hw - 0.35);
    // staart: doorlopende lichtbalk, spoilertje, diffuser en vier pijpen
    B(-15.2, 4.72, 0, 0.14, 0.17, 4.5, rood); B(-15.05, 2.1, 0, 0.3, 0.7, 4.3, k.blk); for (let i = -2; i <= 2; i++) B(-15.35, 1.75, i * 0.62, 0.25, 0.6, 0.07, smal); d.ow = 0.8; B(-14.5, 5.72, 0, 0.95, 0.2, 4.3, k.col, -0.16); d.ow = 1;
    for (const s of [-1, 1]) for (const y of [1.75, 2.75]) k.buis(-15.0, y, s * 3.35, 'x', -0.85, 0.3, 0.47, 0.47, k.chroom, 10);
    k.plaat(-15.5, 3.55); k.plaat(15.65, 1.75); k.spiegel(3.0, 6.5, hw + 0.05, k.col);
    if (!k.wr) { d.ow = 0.35; for (const q of [[3.35, 6.6, 1.9, 0.25], [3.25, 6.65, 0.9, -0.2], [3.4, 6.6, -2.1, 0.1]]) { tr(t, q[0], q[1], q[2]); mul(A, t, E); rotZ(rm, -0.57); mul(E, rm, E); rotY(rm, q[3]); mul(E, rm, E); d.box(E, 0.75, 0.05, 0.42, k.F('#fff3b0'), null, true); } d.ow = 1; }   // bonnen
    return A;
  }
  function sport(d, c, o) {   // Geïmporteerde Jankbolide: wig met een veel te grote spoiler
    const k = begin(d, c, o, { tril: 0.12 }), { hw, B } = k, P = VIER(8.2, -8.2, hw - 0.6); k.wielen([[8.2, -hw + 0.6, 1], [8.2, hw - 0.6, 1], [-8.2, -hw + 0.7, 0, 2.6, 1.3], [-8.2, hw - 0.7, 0, 2.6, 1.3]], 2.25, 1.05, '#f2c530'); k.veer(1.6);
    const w = (x, y) => hw + 0.05 - (y > 4 ? (y - 4) * 0.35 : 0) - (Math.abs(x) > 10 ? (Math.abs(x) - 10) * 0.32 : 0) - (Math.abs(x) < 4 ? 0.35 : 0);
    d.gl = k.wr ? 0 : 1; slab(d, A, [[-12.6, 1.4], [12.6, 1.0], [13.4, 1.6], [13.2, 2.5], [8.5, 4.2], [4.5, 4.9], [-11.8, 5.6], [-12.9, 5.2], [-13.0, 2.2]], w, 0.5, k.col, [k.blk]);
    k.cabine({ xa: -8.6, xb: 5.0, xc: -3.6, xd: -0.6, y0: 4.7, y1: 8.0, hc: (y) => hw - 0.8 - (y - 4.7) * 0.42, stijl: [-2.6] }); d.gl = 0;
    k.kast(P.slice(0, 2), 2.75, k.col, 2.0); k.kast(P.slice(2), 3.1, k.col, 2.2); d.ow = 0;
    // racestrepen en vlammen
    if (!k.wr) { const st = k.F('#fff6ea'), Y = (x) => (x > 8.5 ? 2.5 + (13.2 - x) * 0.3617 : x > 4.5 ? 4.2 + (8.5 - x) * 0.175 : 4.9) + 0.06; for (const z of [-1.15, 1.15]) { const S2 = (a, b) => patch(d, A, [a, Y(a), z - 0.42], [a, Y(a), z + 0.42], [b, Y(b), z + 0.42], [b, Y(b), z - 0.42], st); [[13.1, 8.5], [8.5, 5.1]].forEach((q) => { const [b, a] = q; patch(d, A, [a, Y(a), z + 0.42], [b, Y(b), z + 0.42], [b, Y(b), z - 0.42], [a, Y(a), z - 0.42], st); }); void S2; B(-2.1, 8.03, z, 1.0, 0.04, 0.42, st); }
      const vl = (sd, x, y, l, h, cc) => k.zij(sd, [[x, y - h], [x + 0.6, y + h * 0.2], [x - l, y + h], [x - l * 0.45, y]], (yy, xx) => w(xx, yy) + 0.09, cc); for (let sd = -1; sd <= 1; sd += 2) { [[5.2, 2.6, 6.5, 0.9], [5.0, 3.6, 4.6, 0.75], [4.9, 1.9, 4.0, 0.5]].forEach((q) => { vl(sd, q[0], q[1], q[2], q[3], '#ffd23f'); }); [[5.1, 2.6, 4.0, 0.5], [4.9, 3.6, 2.8, 0.4]].forEach((q) => k.zij(sd, [[q[0], q[1] - q[3]], [q[0] + 0.5, q[1]], [q[0] - q[2], q[1] + q[3]], [q[0] - q[2] * 0.4, q[1]]], (yy, xx) => w(xx, yy) + 0.13, '#e2302a')); } }
    d.ow = 1; B(8.0, 4.75, 0, 1.6, 0.55, 1.3, k.blk, -0.13); d.ow = 0; B(9.6, 4.6, 0, 0.1, 0.3, 1.0, '#0e0b12'); d.ow = 1;   // luchthapper
    for (let s = -1; s <= 1; s += 2) { B(-10.6, 6.9, s * 3.6, 0.5, 1.6, 0.18, k.blk, 0.2); B(-11.3, 8.5, s * 6.3, 1.5, 0.95, 0.16, k.col); } B(-11.3, 8.55, 0, 1.45, 0.2, 6.2, k.col, 0.12);
    k.koplamp(12.6, 2.6, 4.1, 0.62); k.koplamp(12.6, 2.6, -4.1, 0.62); d.ow = 0; B(13.45, 1.75, 0, 0.12, 0.38, 3.2, k.blk); B(-13.02, 4.4, 0, 0.12, 0.35, 4.6, o.brake ? [1.4, 0.35, 0.25] : '#b81f22'); d.ow = 1; k.plaat(-13.1, 3.0); k.plaat(13.6, 1.3); k.spiegel(3.4, 5.9, hw - 0.1, k.col);
    for (const z of [-2.9, -1.9, 1.9, 2.9]) k.buis(-13.0, 1.7, z, 'x', -0.9, 0.4, 0.5, 0.5, k.chroom, 10);
    if (!k.wr && c.driver && Math.abs(c.sp) > 120 && R.dynFx) { const f = 0.7 + 0.3 * Math.sin(S.time * 60), ca = Math.cos(c.ang), sa = Math.sin(c.ang); d.ow = 0; for (const z of [-2.4, 2.4]) { k.buis(-13.9, 1.7, z, 'x', -2.4 * f, 0, 0.05, 0.55, [1.5, 0.8, 0.2], 7); } d.ow = 1; void ca; void sa; }
    return A;
  }
  function taxi(d, c, o) {   // zwarte taxi: lang, glimmend, gordijntjes, meter loopt
    const k = begin(d, c, o), { hw, B } = k, P = VIER(8.5, -8.3, hw - 0.7); k.wielen(P, 2.35, 0.95, '#f0eee6'); k.veer(2);
    const w = (x, y) => hw - 0.1 - (y > 5 ? (y - 5) * 0.3 : 0) - (Math.abs(x) > 11.4 ? (Math.abs(x) - 11.4) * 0.3 : 0);
    d.gl = k.wr ? 0 : 1; slab(d, A, [[-13, 1.7], [12.8, 1.7], [13.4, 2.6], [13.3, 5.0], [12.4, 5.9], [6.0, 6.5], [-8, 6.7], [-12.9, 5.9], [-13.5, 4.8], [-13.4, 2.4]], w, 0.6, k.col, [k.lo]);
    k.cabine({ xa: -8.8, xb: 5.9, xc: -6.9, xd: 3.4, y0: 6.2, y1: 10.3, stijl: [-1.2] }); d.gl = 0; d.ow = 0;
    if (!k.wr) for (let s = -1; s <= 1; s += 2) { k.zij(s, [[-7.0, 7.0], [-5.6, 7.0], [-5.0, 9.5], [-6.0, 9.5]], (y) => hw - 0.55 - (y - 6.2) * 0.24 + 0.12, '#8a1a2a'); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) B(-6.6 + i * 0.95, 4.4 + j * 0.55, s * (hw - 0.04), 0.47, 0.27, 0.05, '#ffd23f'); }
    d.ow = 1; k.naad(-1.2, 2.4, 6.3, hw - 0.05); k.klink(0.2, 5.7, hw - 0.05); k.klink(-7.0, 5.7, hw - 0.05); k.kast(P, 3.0, k.col); k.bumper(13.6, 2.4, k.chroom, 0.7); k.bumper(-13.6, 2.4, k.chroom, 0.7);
    d.gl = 0.6; B(13.3, 4.6, 0, 0.3, 1.25, 1.7, k.chroom); d.gl = 0; d.ow = 0; for (let i = -3; i <= 3; i++) B(13.63, 4.55, i * 0.44, 0.04, 1.05, 0.12, k.blk); d.ow = 0.7; B(13.4, 6.4, 0, 0.12, 0.5, 0.12, k.chroom); d.ow = 1;
    k.koplamp(13.1, 4.4, 3.6, 0.95); k.koplamp(13.1, 4.4, -3.6, 0.95); k.achter(-13.5, 4.7, 4.3, 0.9, 0.6); k.plaat(14.4, 2.4); k.plaat(-14.4, 2.4); k.spiegel(4.8, 7.3, hw + 0.3, k.chroom);
    d.ow = 0.9; { tr(t, -1.0, 11.0, 0); mul(A, t, E); d.loft(E, [[0, 0, -2.6, 0, 0, 1, 0.75, 1.0], [0, 0, 2.6, 0, 0, 1, 0.75, 1.0]], 10, k.wr ? k.blk : k.nacht ? [1.45, 1.2, 0.5] : k.F('#ffd23f'), { sq: 4, c0: 0.25, c1: 0.25, up: [1, 0, 0] }); d.ow = 0; for (let i = -2; i <= 2; i++) if (i % 2) B(0.05, 11.0, i * 0.9, 0.05, 0.4, 0.5, k.blk); } d.ow = 1; return A;
  }
  function cop(d, c, o) {   // Bonzende Boevenbak: wit met schuine banen en een duwbumper
    const k = begin(d, c, o), { hw, B } = k, P = VIER(8.4, -8.2, hw - 0.7); k.wielen(P, 2.4, 1.0); k.veer(2);
    const w = (x, y) => hw - 0.1 - (y > 5 ? (y - 5) * 0.28 : 0) - (y < 2.4 ? (2.4 - y) * 0.3 : 0) - (Math.abs(x) > 11 ? (Math.abs(x) - 11) * 0.26 : 0);
    d.gl = k.wr ? 0 : 0.8; slab(d, A, [[-13.1, 1.7], [12.6, 1.7], [13.3, 2.6], [13.2, 4.7], [12.3, 5.6], [6.0, 6.35], [-9.2, 6.6], [-12.9, 6.3], [-13.4, 5.2], [-13.4, 2.6]], w, 0.5, k.col, [k.lo]);
    k.cabine({ xa: -11.6, xb: 6.2, xc: -10.2, xd: 2.6, y0: 6.1, y1: 10.1, stijl: [-1.8, -7.2] }); d.gl = 0; d.ow = 0;
    if (!k.wr) for (let s = -1; s <= 1; s += 2) { const z = (y, x) => w(x, y) + 0.07; k.zij(s, [[-11.9, 2.7], [11.9, 2.7], [11.9, 3.2], [-11.9, 3.2]], z, '#1c2a60'); for (let i = 0; i < 7; i++) { const x = -4.6 + i * 1.65; k.zij(s, [[x, 3.35], [x + 0.95, 3.35], [x + 2.35, 5.2], [x + 1.4, 5.2]], z, i % 2 ? '#ff6a2a' : '#1c2a60'); } }
    d.ow = 1; k.naad(5.0, 2.4, 6.2, hw - 0.05); k.naad(-1.8, 2.4, 6.2, hw - 0.05); k.klink(-0.4, 5.6, hw - 0.03); k.klink(-6.4, 5.6, hw - 0.03); k.kast(P, 3.05); k.bumper(13.5, 2.35); k.bumper(-13.5, 2.35);
    d.ow = 0.8; for (const z of [-2.2, 2.2]) B(14.6, 3.6, z, 0.35, 1.7, 0.35, k.blk); B(14.7, 4.9, 0, 0.3, 0.3, 3.4, k.blk); B(14.7, 3.4, 0, 0.3, 0.3, 3.4, k.blk); d.ow = 0; B(6.0 + 3.3, 6.07, 0, 2.6, 0.06, 3.6, '#1c2a60', -0.116); d.ow = 1;
    k.koplamp(13.05, 4.1, 4.0, 0.85); k.koplamp(13.05, 4.1, -4.0, 0.85); k.achter(-13.4, 5.0, 4.5, 0.9, 0.7); k.plaat(-14.25, 2.5); k.spiegel(5.0, 7.1, hw + 0.3, k.col); k.zwaai(-2.4, 10.35, 4.0);
    d.ow = 0.45; k.buis(-10.4, 10.1, 2.5, 'y', 0, 4.4, 0.1, 0.08, k.blk, 5); d.ow = 1; return A;
  }
  function droom(d, c, o) {   // Vurige Droomkever: bolle kever met regenboog, bloem en wimpers
    const k = begin(d, c, o, { tril: 0.1 }), { hw, B } = k, P = VIER(6.6, -6.6, hw - 0.9); k.wielen(P, 2.4, 1.0, '#ffd23f'); k.veer(2);
    d.gl = k.wr ? 0 : 1; d.loft(A, [[10.3, 3.2, 0, -1, 0, 0, 1.0, 2.6], [8.2, 4.0, 0, -1, 0.1, 0, 2.1, 4.0], [4.5, 4.5, 0, -1, 0, 0, 2.6, 4.8], [0, 4.6, 0, -1, 0, 0, 2.75, 5.0], [-5, 4.6, 0, -1, 0, 0, 2.7, 4.8], [-8.6, 4.1, 0, -1, -0.1, 0, 2.1, 3.9], [-10.4, 3.3, 0, -1, 0, 0, 1.1, 2.6]], 18, k.col, { sq: 2.6, c0: 0.5, c1: 0.5 });
    d.loft(A, [[-0.9, 5.6, 0, 0, 1, 0, 6.7, 4.6], [-1.0, 7.6, 0, 0, 1, 0, 5.7, 4.25], [-1.2, 9.3, 0, 0, 1, 0, 4.2, 3.5], [-1.4, 10.4, 0, 0, 1, 0, 2.3, 2.2]], 20, k.col, { sq: 2.3, c1: 0.4 });
    d.ow = 0.5; const W2 = (a0, a1, cc) => { const L = []; for (let j = 0; j <= 4; j++) { const u = j / 4, y = 6.9 + 2.3 * u, g = y < 7.6 ? (y - 5.6) / 2 : (y - 7.6) / 1.7, rx = y < 7.6 ? 6.7 - g : 5.7 - 1.5 * g, rz = y < 7.6 ? 4.6 - 0.35 * g : 4.25 - 0.75 * g; L.push([y, rx, rz]); } d.gl = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const q = (jj, ii) => { const a = a0 + (a1 - a0) * ii / 5, l = L[jj], ex = 2 / 2.3, ca = Math.cos(a), sa = Math.sin(a); return [-1.0 - (jj * 0.05) + Math.sign(ca) * Math.pow(Math.abs(ca), ex) * (l[1] + 0.14), l[0], Math.sign(sa) * Math.pow(Math.abs(sa), ex) * (l[2] + 0.14)]; }; patch(d, A, q(j, i + 1), q(j, i), q(j + 1, i), q(j + 1, i + 1), cc); } };
    d.ow = 0; W2(-0.62, 0.62, k.glas); W2(0.85, 1.5, k.glas); W2(1.64, 2.3, k.glas); W2(-1.5, -0.85, k.glas); W2(-2.3, -1.64, k.glas); W2(2.6, 3.68, k.glas); d.ow = 1;
    d.gl = k.wr ? 0 : 0.9; P.forEach((q) => { d.loft(A, [[q[0] + 3.4, 2.0, q[1] * 1.02, 0.2, 1, 0, 0.35, 1.25], [q[0] + 2.6, 4.1, q[1] * 1.02, -0.8, 1, 0, 0.6, 1.35], [q[0], 5.2, q[1] * 1.02, -1, 0, 0, 0.7, 1.4], [q[0] - 2.6, 4.1, q[1] * 1.02, -0.8, -1, 0, 0.6, 1.35], [q[0] - 3.4, 2.0, q[1] * 1.02, 0.2, -1, 0, 0.35, 1.25]], 10, k.licht, { sq: 2.4, c0: 0.2, c1: 0.2 }); }); d.gl = 0;
    if (!k.wr) { d.ow = 0; ['#ff5a5a', '#ffd23f', '#5ae0a0', '#5a9aff'].forEach((cc, i) => { d.loft(A, [[-10.9 + i * 0.05, 5.15 - i * 0.6, -2.3, 0, 0, 1, 0.3, 0.1], [-11.2, 5.15 - i * 0.6, 0, 0, 0, 1, 0.3, 0.1], [-10.9, 5.15 - i * 0.6, 2.3, 0, 0, 1, 0.3, 0.1]], 5, k.F(cc), { up: [1, 0, 0] }); for (let s = -1; s <= 1; s += 2) k.zij(s, [[-3.3, 2.5 + i * 0.62], [3.3, 2.5 + i * 0.62], [3.3, 3.12 + i * 0.62], [-3.3, 3.12 + i * 0.62]], 5.12 - Math.abs(i - 2.4) * 0.05, cc); });
      d.ow = 0.6; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + S.time * 0.8; k.bol(-1.4 + Math.cos(a) * 1.35, 11.2, Math.sin(a) * 1.35, 0.85, 0.28, 0.85, '#ffffff', 8); } k.bol(-1.4, 11.45, 0, 0.8, 0.42, 0.8, '#ffd23f', 10); d.ow = 1; }
    d.ow = 1; k.bumper(11.0, 2.3, k.chroom, 0.5); k.bumper(-11.0, 2.3, k.chroom, 0.5); for (let s = -1; s <= 1; s += 2) { tr(t, 9.9, 4.5, s * 3.5); mul(A, t, E); d.ow = 0.8; d.sph(E, 0, 0, 0, 1.0, 1.2, 1.15, k.chroom, 12, 7); d.ow = 0; d.sph(E, 0.42, 0.02, 0, 0.8, 1.0, 0.95, k.lamp, 12, 7); d.sph(E, 1.08, 0, -s * 0.2, 0.12, 0.42, 0.36, '#0e0b12', 8, 4); for (let i = -1; i <= 1; i++) { tr(t, 0.75, 1.25, i * 0.55); mul(E, t, PM); rotX(rm, i * 0.45); mul(PM, rm, PM); rotZ(rm, -0.6); mul(PM, rm, PM); d.box(PM, 0.08, 0.5, 0.09, '#0e0b12'); } } d.ow = 0;
    d.loft(A, [[11.05, 3.35, -1.8, -0.1, -0.5, 1, 0.14, 0.14], [11.35, 2.95, 0, 0, 0, 1, 0.18, 0.18], [11.05, 3.35, 1.8, 0.1, 0.5, 1, 0.14, 0.14]], 6, k.blk, { up: [1, 0, 0], c0: 0.1, c1: 0.1 }); d.ow = 1; k.achter(-10.4, 4.4, 3.2, 0.6, 0.5); void B; return A;
  }

  /* ---------- hoge bakken ---------- */
  function bak(d, c, o, q) {   // busje: laadbak met schuine neus en cabine in één zijaanzicht
    const k = begin(d, c, o, { tril: 0.09 }), { hl, hw, B } = k, P = VIER(hl - 6.2, -hl + 6, hw - 0.7); k.wielen(P, 2.55, 1.05, q.velg); k.veer(2.2, 1.3);
    const top = q.top, w = (x, y) => hw - 0.08 - (y > 8 ? (y - 8) * 0.16 : 0) - (x > hl - 4 ? (x - hl + 4) * 0.16 : 0);
    d.gl = k.wr ? 0 : 0.5; slab(d, A, [[-hl + 0.3, 1.7], [hl - 0.9, 1.7], [hl - 0.1, 2.6], [hl - 0.2, 4.9], [hl - 1.0, 5.9], [hl - 3.4, 6.4], [hl - 6.3, top - 0.6], [hl - 7.2, top], [-hl + 0.6, top], [-hl + 0.1, top - 0.6], [-hl, 2.4]], w, 0.5, k.col, [k.lo]); d.gl = 0; d.ow = 0;
    // voorruit en portierramen
    { const a = [hl - 3.4, 6.4], b = [hl - 6.3, top - 0.6], f = (u, z, off) => [a[0] + (b[0] - a[0]) * u + 0.075 * off, a[1] + (b[1] - a[1]) * u + 0.055 * off, z], z = hw - 1.1; patch(d, A, f(0.1, z, 1), f(0.1, -z, 1), f(0.92, -z + 0.3, 1), f(0.92, z - 0.3, 1), k.glas); if (k.hi) { patch(d, A, f(0.1, 2.4, 1.6), f(0.1, 1.0, 1.6), f(0.92, 2.4, 1.6), f(0.92, 3.8, 1.6), k.glans); patch(d, A, f(0.1, 0.4, 1.6), f(0.1, 0, 1.6), f(0.92, 1.4, 1.6), f(0.92, 1.8, 1.6), k.glans); }
      const zz = (y) => w(0, y) + 0.06; for (let s = -1; s <= 1; s += 2) { k.zij(s, [[hl - 8.6, 6.6], [hl - 4.4, 6.6], [hl - 6.6, top - 1.0], [hl - 8.6, top - 1.0]], (y) => zz(y) - 0.02, k.glas); if (k.hi) k.zij(s, [[hl - 7.9, 6.6], [hl - 7.1, 6.6], [hl - 6.8, top - 1.0], [hl - 7.6, top - 1.0]], (y) => zz(y) + 0.03, k.glans); }
      if (q.gaas) { d.ow = 0; for (let i = -4; i <= 4; i++) { const zc = i * (z / 4.6), p = f(0.5, zc, 3); B(p[0], p[1], p[2], 0.07, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.44, 0.09, k.blk, Math.atan2(a[0] - b[0], b[1] - a[1])); } } }
    d.ow = 1; k.naad(hl - 9.0, 2.3, top - 0.8, hw - 0.02); k.klink(hl - 8.0, 5.5, hw); k.kast(P, 3.2, q.kast, 2.2); k.bumper(hl + 0.2, 2.3, q.bump); k.bumper(-hl - 0.2, 2.3, q.bump);
    k.koplamp(hl - 0.3, 4.1, hw - 1.7, 0.95); k.koplamp(hl - 0.3, 4.1, -hw + 1.7, 0.95); d.ow = 0; B(hl - 0.12, 4.1, 0, 0.12, 0.7, hw - 3.2, k.blk); if (k.hi) for (let i = 0; i < 3; i++) B(hl, 3.65 + i * 0.45, 0, 0.06, 0.09, hw - 3.4, k.chroom); d.ow = 1;
    k.achter(-hl - 0.02, 4.4, hw - 0.9, 1.1, 0.45); k.plaat(hl + 0.95, 2.3); k.plaat(-hl - 0.95, 2.35); k.spiegel(hl - 4.0, 6.9, hw + 0.5, k.blk, 1.25); d.ow = 0; if (k.hi) { B(-hl - 0.03, top / 2 + 1, 0, 0.05, top / 2 - 1.8, 0.09, k.blk); B(-hl - 0.1, 5.2, 0.6, 0.1, 0.5, 0.14, k.chroom); }
    for (let s = -1; s <= 1; s += 2) if (!q.dicht) B(-hl - 0.04, top - 2.2, s * (hw / 2 - 0.2), 0.05, 1.0, hw / 2 - 1.1, k.glas); d.ow = 1; k.w = w; return k;
  }
  function van(d, c, o) {   // Verschrikkelijke Begaaibak: klusbus die zijn eigen klussen niet overleeft
    const k = bak(d, c, o, { top: 9.9, bump: null }), { hl, hw, B } = k, z = (y, x) => k.w(x, y) + 0.08; d.ow = 0;
    if (!k.wr) { for (let s = -1; s <= 1; s += 2) { k.zij(s, [[-hl + 1.4, 4.7], [hl - 9.4, 4.7], [hl - 9.4, 5.35], [-hl + 1.4, 5.35]], z, '#2f6ad8'); k.vlek(s, -4.5, 3.4, 1.7, 0.6, z, '#a4552c'); k.vlek(s, 2.4, 8.2, 1.2, 0.5, z, '#a4552c'); k.vlek(s, -hl + 3, 8.3, 0.8, 0.7, z, '#a4552c'); k.vlek(s, hl - 2.2, 3.1, 0.9, 0.5, z, '#a4552c'); }
      const tp = k.F('#b9bcc2'); k.zij(1, [[-1.6, 6.2], [2.8, 7.6], [2.6, 8.3], [-1.8, 6.9]], (y, x) => z(y, x) + 0.04, tp); k.zij(1, [[-1.2, 7.9], [2.0, 5.9], [2.4, 6.5], [-0.8, 8.5]], (y, x) => z(y, x) + 0.08, tp); }
    d.ow = 0.8; for (const x of [-9.5, 0.5]) B(x, 10.5, 0, 0.22, 0.6, hw - 1.4, k.blk); for (const zz of [-2.6, -0.4]) B(-3.6, 11.3, zz, 12.0, 0.2, 0.22, '#d99a3a', 0.02); for (let i = 0; i < 9; i++) B(-14.2 + i * 2.65, 11.3 + (i - 4) * 0.05, -1.5, 0.16, 0.15, 1.1, '#d99a3a'); { tr(t, -4.5, 11.25, 2.7); mul(A, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.tube(E, 0, 0, -8, 7, 0.55, 0.55, 0.55, 0.55, k.F('#c9c2b4'), null, 9, true, true); }
    if (!k.wr) { d.ow = 0.8; B(-14.6, 10.2, -1.5, 0.05, 1.0, 0.6, '#e2302a'); } d.ow = 1; return A;
  }
  function icecream(d, c, o) {   // Aangekoekte IJsbak: glazuur druipt van het dak, hoorn als kroon
    const k = bak(d, c, o, { top: 9.9, bump: k0('#f8a8c8'), velg: '#f8a8c8', dicht: true }), { hl, hw, B, F } = k, z = (y, x) => k.w(x, y) + 0.07;
    d.gl = k.wr ? 0 : 1; d.ow = 0.9; const roze = F(k.wr ? '#3a3034' : '#f48fb8'); d.loft(A, [[-hl + 0.6, 10.05, 0, 1, 0, 0, 0.5, hw - 0.4], [-hl + 1.2, 10.15, 0, 1, 0, 0, 0.72, hw - 0.15], [hl - 8.2, 10.15, 0, 1, 0, 0, 0.72, hw - 0.15], [hl - 7.4, 10.0, 0, 1, 0, 0, 0.4, hw - 0.7]], 14, roze, { sq: 4, c0: 0.2, c1: 0.2 });
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 8; i++) { const l = 0.8 + 0.9 * Math.abs(Math.sin(i * 2.3 + s)); d.loft(A, [[-hl + 2 + i * 2.75, 10.2, s * (hw - 0.35), 0, -1, 0, 1.0, 0.45], [-hl + 2 + i * 2.75, 10.0 - l, s * (hw - 0.05), 0, -1, 0, 0.62, 0.4]], 8, roze, { c1: 0.6 }); } d.gl = 0;
    // verkoopluik met luifel
    for (let s = -1; s <= 1; s += 2) { d.ow = 0; k.zij(s, [[-9.5, 4.9], [-0.5, 4.9], [-0.5, 8.2], [-9.5, 8.2]], z, '#4a2c3a'); if (!k.wr) { const ij = ['#f8a8c8', '#8a5a30', '#fff6ea', '#7ad0a8', '#ffd23f']; for (let i = 0; i < 5; i++) k.vlek(s, -8.4 + i * 1.7, 5.6, 0.62, 0.62, (y, x) => z(y, x) + 0.04, ij[i], 7); k.zij(s, [[-12.6, 2.6], [hl - 9.6, 2.6], [hl - 9.6, 3.9], [-12.6, 3.9]], z, '#5ba4e6'); }
      d.ow = 0.8; B(-5, 4.75, s * (hw + 0.6), 4.9, 0.18, 0.75, '#fff6ea'); d.ow = 0.7; for (let i = 0; i < 8; i++) { const x = -9.6 + i * 1.15 + 0.57; tr(t, x, 8.45, s * (hw + 0.9)); mul(A, t, E); rotX(rm, s * 0.42); mul(E, rm, E); d.box(E, 0.575, 0.1, 1.15, F(i % 2 ? '#fff6ea' : '#e2302a')); } }
    // enorme hoorn op het dak
    d.ow = 1; const x0 = -4.4, wb = Math.sin(S.time * 7 + c.id) * 0.03 * cl(Math.abs(c.sp) / 40, 0, 1) - k.v.roll * 0.6; tr(t, x0, 10.6, 0); mul(A, t, W); rotX(rm, wb); mul(W, rm, W); d.tube(W, 0, 0, 0, 5.2, 0.9, 0.9, 2.6, 2.6, F('#d99a4a'), null, 14, false, true); d.ow = 0; if (k.hi) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; for (const dir of [-1, 1]) { const f = (u) => { const b = a + dir * u * 1.3, r = 0.9 + 1.7 * u + 0.05; return [Math.cos(b) * r, 5.2 * u, Math.sin(b) * r, 0, 1, 0, 0.09, 0.09]; }; d.loft(W, [f(0.02), f(0.35), f(0.68), f(0.99)], 4, F('#a8682a')); } }
    d.ow = 1; d.gl = 0.7; d.sph(W, 0, 6.0, 0, 3.1, 2.3, 3.1, F(k.wr ? '#5a5056' : '#f8a8c8'), 16, 10); d.sph(W, 0.2, 8.2, 0.2, 2.4, 1.9, 2.4, F(k.wr ? '#5a5056' : '#fff6ea'), 15, 9); d.sph(W, 0, 10.2, 0, 1.0, 1.0, 1.0, F('#d8203a'), 11, 7); d.gl = 0; d.ow = 0.7; if (!k.wr) { tr(t, -1.3, 9.0, -1.0); mul(W, t, E); rotZ(rm, 0.45); mul(E, rm, E); d.box(E, 0.35, 2.2, 0.35, F('#8a5228')); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; d.loft(W, [[Math.cos(a) * 2.7, 5.6, Math.sin(a) * 2.7, 0, -1, 0, 0.6, 0.6], [Math.cos(a) * 2.75, 4.3 - (i % 2) * 0.8, Math.sin(a) * 2.75, 0, -1, 0, 0.4, 0.4]], 7, F('#f8a8c8'), { c1: 0.4 }); } } d.ow = 1; return A;
  }
  const k0 = (h) => R.toon.ink(hx(h));
  function me(d, c, o) {   // Flinke Klapperbak: ME-bus met gaas, schuif en deuken
    const k = bak(d, c, o, { top: 10.2, gaas: true, dicht: true }), { hl, hw, B } = k, z = (y, x) => k.w(x, y) + 0.08; d.ow = 0;
    for (let s = -1; s <= 1; s += 2) { k.zij(s, [[-hl + 1, 5.0], [hl - 9.4, 5.0], [hl - 9.4, 5.75], [-hl + 1, 5.75]], z, '#eef1f2'); for (let i = 0; i < 3; i++) { const x = -hl + 2.2 + i * 6; k.zij(s, [[x, 6.6], [x + 4.8, 6.6], [x + 4.8, 8.9], [x, 8.9]], z, k.glas); if (k.hi) for (let j = 0; j < 5; j++) B(x + 0.5 + j * 0.95, 7.75, s * (hw + 0.12), 0.07, 1.25, 0.06, '#77727c'); } if (k.hi) for (let j = 0; j < 4; j++) B(hl - 8.2 + j * 0.9, 7.7, s * (hw + 0.12), 0.06, 1.1, 0.06, '#77727c'); }
    // schuif voorop
    d.ow = 1; { tr(t, hl + 2.4, 2.9, 0); mul(A, t, W); rotZ(rm, 0.18); mul(W, rm, W); d.loft(W, [[-0.9, 0, -hw - 0.6, 0.3, 0, 1, 1.75, 0.3], [0, 0, -hw * 0.5, 0.1, 0, 1, 1.75, 0.3], [0.3, 0, 0, 0, 0, 1, 1.75, 0.3], [0, 0, hw * 0.5, -0.1, 0, 1, 1.75, 0.3], [-0.9, 0, hw + 0.6, -0.3, 0, 1, 1.75, 0.3]], 8, k.F('#6d7078'), { sq: 4, up: [1, 0, 0], c0: 0.1, c1: 0.1 }); d.ow = 0; if (!k.wr) for (let i = 0; i < 6; i++) { tr(t, 0.42 - Math.abs(i - 2.5) * 0.17, -0.1, (i - 2.5) * 2.5); mul(W, t, E); rotX(rm, 0.6); mul(E, rm, E); d.box(E, 0.08, 1.35, 0.55, i % 2 ? '#ffd23f' : '#201d26'); } }
    d.ow = 0.9; B(-6, 10.6, 0, 6.5, 0.35, hw - 1.6, k.lo); k.buis(-9.5, 11.2, 0, 'y', 0, 1.2, 1.3, 1.1, '#6d7078', 12); k.zwaai(hl - 9.6, 10.45, 5.0); d.ow = 1; return A;
  }
  function bus(d, c, o) {   // stadsbus: lang, moe, en alles rammelt
    const k = begin(d, c, o, { tril: 0.16 }), { hl, hw, B, F } = k, P = VIER(hl * 0.62, -hl * 0.55, hw - 0.7); k.wielen(P, 2.7, 1.1); k.veer(2.5, 1.5);
    const w = (x, y) => hw - 0.05 - (y > 11 ? (y - 11) * 0.25 : 0) - (Math.abs(x) > hl - 1.5 ? (Math.abs(x) - hl + 1.5) * 0.35 : 0), z = (y, x) => w(x, y) + 0.06;
    d.gl = k.wr ? 0 : 0.6; slab(d, A, [[-hl + 0.4, 1.8], [hl - 0.7, 1.8], [hl - 0.05, 2.7], [hl, 6.5], [hl - 0.7, 12.0], [hl - 1.6, 12.7], [-hl + 1.2, 12.7], [-hl + 0.3, 12.0], [-hl, 2.6]], w, 0.6, k.col, [k.lo]); d.gl = 0; d.ow = 0;
    for (let s = -1; s <= 1; s += 2) { const n = 7; for (let i = 0; i < n; i++) { const x = -hl + 2.4 + i * 5.2; if (s < 0 && (i === 6 || i === 3)) continue; k.zij(s, [[x, 7.0], [x + 4.5, 7.0], [x + 4.5, 10.8], [x, 10.8]], z, k.glas); if (k.hi) k.zij(s, [[x + 0.8, 7.0], [x + 1.6, 7.0], [x + 3.0, 10.8], [x + 2.2, 10.8]], (y, xx) => z(y, xx) + 0.04, k.glans); }
      k.zij(s, [[-hl + 1, 5.4], [hl - 1.2, 5.4], [hl - 1.2, 6.1], [-hl + 1, 6.1]], z, '#fff6ea'); }
    // klapdeuren aan de stoepkant
    for (const x of [hl - 4.6, 1.0]) { k.zij(-1, [[x - 2.3, 2.3], [x + 2.3, 2.3], [x + 2.3, 11.0], [x - 2.3, 11.0]], (y, xx) => z(y, xx) + 0.03, k.blk); for (const q of [-1.15, 1.15]) k.zij(-1, [[x + q - 0.9, 3.2], [x + q + 0.9, 3.2], [x + q + 0.9, 10.4], [x + q - 0.9, 10.4]], (y, xx) => z(y, xx) + 0.07, k.glas); }
    // voorkant: ruit, bestemmingsfilm, gezicht
    { const f = (y, zz, off) => [(y > 6.5 ? hl - (y - 6.5) * 0.127 : hl) + 0.06 * off, y, zz], h = hw - 1.0; patch(d, A, f(5.9, h, 1), f(5.9, -h, 1), f(10.2, -h, 1), f(10.2, h, 1), k.glas); patch(d, A, f(5.9, 2.2, 2), f(5.9, 0.7, 2), f(10.2, 2.4, 2), f(10.2, 3.9, 2), k.glans); patch(d, A, f(10.5, h - 0.4, 1.4), f(10.5, -h + 0.4, 1.4), f(11.9, -h + 0.4, 1.4), f(11.9, h - 0.4, 1.4), k.blk); for (let i = 0; i < 9; i++) if (i !== 4) { const q = -4 + i; patch(d, A, f(10.8, q + 0.32, 2.4), f(10.8, q - 0.32, 2.4), f(11.0 + 0.6 * Math.abs(Math.sin(i * 2)), q - 0.32, 2.4), f(11.0 + 0.6 * Math.abs(Math.sin(i * 2)), q + 0.32, 2.4), k.nacht ? [1.5, 1.0, 0.3] : F('#ffb52e')); }
      d.ow = 0.6; for (const q of [-1.8, 1.6]) { tr(t, hl + 0.2, 6.0, q); mul(A, t, E); rotX(rm, 0.5 + 0.0 * q); mul(E, rm, E); d.box(E, 0.1, 1.7, 0.1, k.blk); } }
    d.ow = 0; { const g = (y, zz) => [-hl - 0.06 + (y - 2.6) * 0.03, y, zz]; patch(d, A, g(7.2, -4.4), g(7.2, 4.4), g(10.8, 4.4), g(10.8, -4.4), k.glas); for (let i = 0; i < 4; i++) B(-hl - 0.05, 3.4 + i * 0.5, 0, 0.08, 0.13, 3.2, k.blk); }
    d.ow = 1; k.kast(P, 3.4, null, 2.3); k.bumper(hl + 0.15, 2.4); k.bumper(-hl - 0.15, 2.4); for (let s = -1; s <= 1; s += 2) k.koplamp(hl - 0.1, 4.0, s * (hw - 1.6), 0.95); k.achter(-hl - 0.05, 5.0, hw - 1.0, 1.0, 0.5); k.plaat(hl + 0.95, 2.4); k.plaat(-hl - 0.95, 2.4);
    d.ow = 0.8; for (let s = -1; s <= 1; s += 2) { B(hl + 1.0, 10.9, s * (hw + 0.1), 1.1, 0.14, 0.14, k.blk); B(hl + 2.0, 9.8, s * (hw + 0.1), 0.2, 1.1, 0.6, k.blk); } d.ow = 1; B(-4.5, 13.2, 0, 4.5, 0.65, 3.4, '#c9ccd2'); B(8, 13.0, 0, 2.2, 0.4, 2.2, '#c9ccd2'); d.ow = 0; for (let i = 0; i < 5; i++) B(-7.4 + i * 1.5, 13.88, 0, 0.35, 0.05, 2.6, k.blk);
    if (!k.wr) { [[-hl + 6.5, 3.6, 1.8, 0.7], [hl - 9.5, 3.2, 1.4, 0.6], [2, 4.3, 1.0, 0.5]].forEach((q) => { k.vlek(1, q[0], q[1], q[2], q[3], z, '#7a4a24'); k.vlek(-1, q[0] - 4, q[1], q[2], q[3], z, '#7a4a24'); }); } d.ow = 1; return A;
  }
  function tractor(d, c, o) {   // Ouwe Mesttrekker
    const k = begin(d, c, o, { tril: 0.22 }), { hl, hw, B, F, v } = k; wheel(d, A, -5.6, 4.6, -hw + 1.2, 4.6, 1.5, v.spin * 0.53, 0, false, '#ffce3a'); wheel(d, A, -5.6, 4.6, hw - 1.2, 4.6, 1.5, v.spin * 0.53, 0, false, '#ffce3a'); wheel(d, A, 7.2, 2.6, -hw + 2.2, 2.6, 1.0, v.spin * 0.94, v.st, false, '#ffce3a'); wheel(d, A, 7.2, 2.6, hw - 2.2, 2.6, 1.0, v.spin * 0.94, v.st, false, '#ffce3a');
    // nokken op de achterbanden
    if (k.hi) for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI - v.spin * 0.53; B(-5.6 + Math.cos(a) * 4.6, 4.6 + Math.sin(a) * 4.6, s * (hw - 1.2), 0.3, 0.32, 1.35, k.blk, a); }
    k.veer(4, 0.6); d.gl = k.wr ? 0 : 0.6; slab(d, A, [[-1.4, 3.6], [10.0, 3.6], [10.9, 4.4], [10.9, 8.0], [10.0, 8.9], [-1.4, 9.3]], () => 2.5, 0.5, k.col); d.gl = 0; B(0.5, 3.2, 0, 7.5, 0.7, 1.7, k.blk); B(7.2, 2.7, 0, 0.6, 0.5, hw - 2.8, k.blk);
    d.ow = 0; B(10.95, 6.2, 0, 0.08, 1.8, 1.9, k.blk); for (let i = 0; i < 5; i++) B(11.02, 4.9 + i * 0.65, 0, 0.05, 0.12, 1.8, '#ffce3a'); if (k.hi) for (let s = -1; s <= 1; s += 2) { for (let i = 0; i < 4; i++) B(4 + i * 1.2, 6.6, s * 2.52, 0.35, 1.0, 0.05, k.lo); B(4.5, 8.4, s * 2.52, 4.6, 0.22, 0.05, '#ffce3a'); } d.ow = 1;
    for (let s = -1; s <= 1; s += 2) { const L = []; for (let i = 0; i <= 6; i++) { const a = 0.15 + (PI - 0.5) * i / 6; L.push([-5.6 + Math.cos(a) * 5.4, 4.6 + Math.sin(a) * 5.4, s * (hw - 1.4), -Math.sin(a), Math.cos(a), 0, 0.28, 1.5]); } d.gl = k.wr ? 0 : 0.5; d.loft(A, L, 8, k.col, { sq: 4, c0: 0.1, c1: 0.1 }); d.gl = 0; k.koplamp(10.6, 8.6, s * 1.6, 0.8); }
    B(-4.6, 6.6, 0, 3.4, 0.6, 3.0, k.lo); B(-6.0, 8.0, 0, 1.6, 0.45, 1.7, '#3a2a24'); B(-7.5, 9.8, 0, 0.35, 1.7, 1.6, '#3a2a24', 0.15); k.buis(-1.2, 9.2, 0, 'y', 0, 1.6, 0.16, 0.16, k.blk, 6); { tr(t, -1.7, 10.9, 0); mul(A, t, E); rotZ(rm, 0.5); mul(E, rm, E); d.tube(E, 0, 0, -0.12, 0.12, 1.35, 1.35, 1.35, 1.35, k.blk, null, 14, true, true); }
    // rolbeugel met scheef dakje
    d.ow = 0.8; for (let s = -1; s <= 1; s += 2) { B(-9.4, 13.3, s * 3.5, 0.26, 6.7, 0.26, '#d6d6d6'); B(-1.2, 13.7, s * 3.5, 0.22, 6.0, 0.22, '#d6d6d6'); } d.ow = 1; B(-5.4, 20.0, 0, 5.4, 0.34, 4.5, k.licht, -0.05, 0.05);
    k.buis(6.2, 9.0, 1.4, 'y', 0, 4.2, 0.38, 0.38, '#4a4652', 9); { const f = Math.abs(Math.sin(S.time * 14)) * 0.5; tr(t, 6.2, 13.2, 1.4); mul(A, t, E); rotZ(rm, 0.3 + f * (c.driver ? 1 : 0)); mul(E, rm, E); d.ow = 0.6; d.box(E, 0.5, 0.08, 0.45, '#4a4652'); d.ow = 1; }
    if (c.driver && !k.wr && R.dynFx) { const m = A, x0 = m[0] * 6.2 + m[1] * 13.4 + m[2] * 1.4 + m[3], y0 = m[4] * 6.2 + m[5] * 13.4 + m[6] * 1.4 + m[7], z0 = m[8] * 6.2 + m[9] * 13.4 + m[10] * 1.4 + m[11]; for (let i = 0; i < 5; i++) { const g = (S.time * 1.1 + i / 5) % 1, q = 1.6 + g * 4; R.dynFx.fxB.sprite(x0 - Math.cos(c.ang) * g * c.sp * 0.06, y0 + g * 9, z0 - Math.sin(c.ang) * g * c.sp * 0.06, q, q, R.dynFx.FUV('rook'), [0.42, 0.4, 0.44], 0.75 * (1 - g)); } }
    if (!k.wr) { d.ow = 0; for (let s = -1; s <= 1; s += 2) { k.vlek(s, 1.4, 5.0, 1.8, 0.9, 2.56, '#6b4423'); k.vlek(s, 8.6, 4.6, 1.2, 0.6, 2.56, '#6b4423'); } d.ow = 0.8; k.bol(-9.6, 5.2, 0, 1.2, 0.9, 1.6, '#6b4423', 9); } k.achter(-9.4, 8.2, 3.9, 0.4, 0.5); d.ow = 1; void F; void hl; return A;
  }

  /* ---------- zweefbakken ---------- */
  function hover(d, c, o) {
    const pol = c.type === 'copHover', k = begin(d, c, o, { tril: 0.1 }), { hl, hw, B, F, v } = k, da = !k.wr && c._dans; if (da) { tr(t, 0, da.h + 3, 0); mul(A, t, A); rotX(rm, da.rol); mul(A, rm, A); rotZ(rm, da.pit); mul(A, rm, A); tr(t, 0, -3, 0); mul(A, t, A); } k.veer(4, 2.2);   // [NIEUW] dansmodus, zie nieuw_dans.js
   
    const rub = F(k.wr ? '#2a2628' : '#33303c'), pf = 1 + 0.02 * Math.sin(S.time * 18), up = [0, 1, 0]; void up;
    d.loft(A, [[0, 0.2, 0, 0, 1, 0, hl - 1.4, hw - 1.3], [0, 1.4, 0, 0, 1, 0, (hl - 0.1) * pf, (hw - 0.1) * pf], [0, 2.8, 0, 0, 1, 0, hl - 0.2, hw - 0.2], [0, 3.7, 0, 0, 1, 0, hl - 1.2, hw - 1.2]], 26, rub, { sq: 3.2 }); d.ow = 0.5; if (k.hi) for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI, e = 2 / 3.2, ca = Math.cos(a), sa = Math.sin(a), x = Math.sign(ca) * Math.pow(Math.abs(ca), e) * hl, z = Math.sign(sa) * Math.pow(Math.abs(sa), e) * hw; d.sph(A, x * 0.985, 1.5, z * 0.985, 0.55, 1.1, 0.55, F('#4a4652'), 6, 4); } d.ow = 1;
    d.gl = k.wr ? 0 : 0.9; d.loft(A, [[0, 3.5, 0, 0, 1, 0, hl - 1.0, hw - 1.0], [0, 4.6, 0, 0, 1, 0, hl - 0.9, hw - 0.9], [0.1, 6.4, 0, 0, 1, 0, hl - 1.7, hw - 1.7], [0.1, 7.1, 0, 0, 1, 0, hl - 3.0, hw - 2.8]], 24, k.col, { sq: 3, c1: 0.15 }); d.gl = 0; d.ow = 0;
    if (!k.wr) { const band = (y, h, cc) => d.loft(A, [[0, y - h, 0, 0, 1, 0, hl - 0.83, hw - 0.83], [0, y + h, 0, 0, 1, 0, hl - 0.86, hw - 0.86]], 24, F(cc), { sq: 3 }); if (pol) { band(4.35, 0.5, '#1c2a60'); } else { band(4.65, 0.2, '#ffd23f'); band(4.25, 0.2, '#e02f2f'); band(5.03, 0.18, '#2e9a34'); } } d.ow = 1;
    k.cabine({ xa: -4.6, xb: 9.2, xc: -3.4, xd: 5.4, y0: 6.6, y1: 11.6, hc: (y) => hw - 3.4 - (y - 6.6) * 0.2, stijl: [1.6], dy: 0.8 });
    // grote propeller in een ring
    const x = -hl + 3.0; d.ow = 1; { const r = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; r.push(x, 9.8 + 4.3 * Math.cos(a), 4.3 * Math.sin(a)); } d.loop(A, r, 0.42, F(pol ? '#1c2a60' : '#e8b52a'), 6); } B(x - 0.6, 7.0, 0, 0.35, 2.4, 0.4, k.blk); k.buis(x, 9.8, 0, 'x', -0.7, 0.7, 0.7, 0.5, k.chroom, 10); d.ow = 0.6; const fa = k.wr ? 0.4 : S.time * (16 + Math.abs(c.sp) * 0.1) + c.id; for (let i = 0; i < 3; i++) { tr(t, x, 9.8, 0); mul(A, t, E); rotX(rm, fa + i * 2.094); mul(E, rm, E); tr(t, 0, 2.2, 0); mul(E, t, E); rotY(rm, 0.5); mul(E, rm, E); d.box(E, 0.12, 1.8, 0.55, '#d6d8dc'); }
    d.ow = 1; for (let s = -1; s <= 1; s += 2) { B(-hl + 1.2, 9.6, s * 1.7, 1.0, 3.0, 0.16, k.lo, 0, 0); k.koplamp(hl - 1.9, 5.5, s * (hw - 4.4), 0.95); } k.achter(-hl + 1.75, 5.6, hw - 4.4, 0.45, 0.9);
    if (pol) k.zwaai(1.2, 11.9, 3.4);
    else if (!k.wr) {   // wietplant op het dak
      d.ow = 0.9; k.buis(1.0, 11.6, 0, 'y', 0, 1.8, 1.1, 1.5, '#b5651d', 11); k.buis(1.0, 13.2, 0, 'y', 0, 4.2, 0.22, 0.14, '#2f7a2f', 6); const wz = Math.sin(S.time * 3 + c.id) * 0.08 - v.roll - (da ? da.rol * 0.9 : 0); d.ow = 0.6; const pl = (y, a, l, cc) => { for (let j = -2; j <= 2; j++) { const b = a + j * 0.42, m = l * (1 - Math.abs(j) * 0.2), cx = Math.cos(b), sz = Math.sin(b); d.loft(A, [[1.0 + cx * 0.3, y, sz * 0.3 + wz * 3, cx, 0.35, sz, 0.05, 0.12], [1.0 + cx * m * 0.5, y + 0.6, sz * m * 0.5 + wz * 3.4, cx, 0.05, sz, 0.07, 0.46], [1.0 + cx * m, y + 0.2, sz * m + wz * 3.8, cx, -0.5, sz, 0.03, 0.05]], 5, F(cc), { up: [-sz, 0, cx] }); } }; for (let i = 0; i < 5; i++) pl(14.4, i * 1.257, 3.6, i % 2 ? '#2e9a34' : '#46b848'); for (let i = 0; i < 4; i++) pl(16.0, 0.6 + i * 1.571, 2.6, i % 2 ? '#3aa83e' : '#5cc84a'); d.sph(A, 1.0, 17.6, wz * 5, 0.6, 1.1, 0.6, F('#7ad85a'), 8, 5); d.ow = 1; }
    return A;
  }

  /* ---------- klein spul ---------- */
  function scoot(d, c, o) {   // Zoemende Zorgkar (rood, boodschappentassen) en die met aanhanger (blauw, tuinspullen); de bestuurder wordt apart getekend
    const tw = c.type === 'scootT', k = begin(d, c, o, { tril: 0.07 }), { B, F, v } = k, X = tw ? 3.6 : 0; if (X) { tr(t, X, 0, 0); mul(A, t, A); }
    wheel(d, A, -4.6, 1.95, -3.1, 1.95, 0.7, v.spin * 1.25, 0); wheel(d, A, -4.6, 1.95, 3.1, 1.95, 0.7, v.spin * 1.25, 0); if (tw) { wheel(d, A, 5.2, 1.8, -2.7, 1.8, 0.65, v.spin * 1.35, v.st); wheel(d, A, 5.2, 1.8, 2.7, 1.8, 0.65, v.spin * 1.35, v.st); } else wheel(d, A, 5.9, 1.95, 0.01, 1.95, 0.75, v.spin * 1.25, v.st);
    k.veer(2, 1.2); d.ow = 1; B(0.4, 2.7, 0, 5.4, 0.35, 2.6, k.blk); d.gl = k.wr ? 0 : 1;
    d.loft(A, [[-7.6, 4.2, 0, 1, 0, 0, 0.8, 2.4], [-6.6, 4.5, 0, 1, 0, 0, 1.4, 3.3], [-4.0, 4.4, 0, 1, 0, 0, 1.5, 3.2], [-2.8, 3.7, 0, 1, 0, 0, 0.9, 2.6]], 14, k.col, { sq: 3, c0: 0.3, c1: 0.2 });
    d.loft(A, tw ? [[2.6, 3.6, 0, 1, 0, 0, 0.8, 2.7], [4.4, 4.5, 0, 1, 0, 0, 1.5, 3.2], [6.6, 4.3, 0, 1, 0, 0, 1.3, 3.0], [7.9, 3.7, 0, 1, 0, 0, 0.7, 2.2]] : [[2.8, 3.6, 0, 1, 0.2, 0, 0.7, 2.0], [4.2, 4.9, 0, 1, 0.2, 0, 1.5, 2.1], [6.2, 4.9, 0, 1, -0.2, 0, 1.5, 1.7], [7.6, 4.1, 0, 1, -0.3, 0, 0.9, 1.1]], 14, k.col, { sq: 2.6, c0: 0.2, c1: 0.4 }); d.gl = 0;
    k.koplamp(tw ? 7.7 : 7.4, tw ? 4.6 : 5.2, 0, 0.75); d.loft(A, [[3.9, 5.2, 0, -0.15, 1, 0, 0.6, 0.6], [3.3, 9.6, 0, -0.15, 1, 0, 0.42, 0.42]], 8, k.blk); { tr(t, 3.3, 10.2, 0); mul(A, t, W); rotY(rm, -v.st * 0.6); mul(W, rm, W); d.sph(W, 0.3, 0.2, 0, 0.9, 0.7, 1.2, k.blk, 10, 6); d.loft(W, [[0.1, 0.2, -3.3, 0.2, 0, 1, 0.24, 0.24], [0.4, 0.35, 0, 0, 0, 1, 0.24, 0.24], [0.1, 0.2, 3.3, -0.2, 0, 1, 0.24, 0.24]], 6, k.chroom, { up: [1, 0, 0] }); for (let s = -1; s <= 1; s += 2) { tr(t, 0.1, 0.2, s * 3.2); mul(W, t, E); d.box(E, 0.34, 0.34, 0.7, k.blk, null, true); if (k.hi) { tr(t, 0.6, 2.0, s * 2.6); mul(W, t, E); d.sph(E, 0, 0, 0, 0.18, 0.65, 0.8, k.chroom, 8, 5); } } }
    // stoel
    d.loft(A, [[-4.2, 5.8, 0, 1, 0, 0, 0.65, 2.3], [-0.4, 5.6, 0, 1, 0, 0, 0.6, 2.2]], 12, k.blk, { sq: 3, c0: 0.3, c1: 0.4 }); d.loft(A, [[-4.5, 6.0, 0, -0.1, 1, 0, 0.55, 2.2], [-5.1, 10.4, 0, -0.1, 1, 0, 0.6, 2.4], [-5.3, 12.0, 0, 0, 1, 0, 0.5, 1.9]], 12, k.blk, { sq: 3, c0: 0.2, c1: 0.3 }); d.ow = 0.7; for (let s = -1; s <= 1; s += 2) B(-2.4, 7.7, s * 2.9, 2.0, 0.24, 0.42, k.blk); d.ow = 1; k.achter(-7.7, 4.9, 1.7, 0.35, 0.6);
    if (k.wr) return A;
    // [NIEUW] twee raketjes achterop (TURBO)
    const raket = (x, y, z, s) => {
      d.ow = 0.8; d.gl = 0.6; d.loft(A, [[x + 0.9, y, z, 1, 0, 0, 0.95, 0.95], [x + 4.3, y, z, 1, 0, 0, 1.0, 1.0]], 12, F('#e9e6dc'), { c0: 0.05, c1: 0.02 }); d.loft(A, [[x + 4.2, y, z, 1, 0, 0, 1.06, 1.06], [x + 5.3, y, z, 1, 0, 0, 0.74, 0.74], [x + 6.3, y, z, 1, 0, 0, 0.12, 0.12]], 12, F('#d8281e')); d.gl = 0;
      d.loft(A, [[x - 0.5, y, z, 1, 0, 0, 1.0, 1.0], [x + 1.0, y, z, 1, 0, 0, 0.62, 0.62]], 11, F('#4a4a54')); d.ow = 0; d.loft(A, [[x + 1.5, y, z, 1, 0, 0, 1.03, 1.03], [x + 2.1, y, z, 1, 0, 0, 1.03, 1.03]], 12, F('#ffc928')); d.sph(A, x - 0.5, y, z, 0.08, 0.72, 0.72, F(c.tk > 0 ? '#ffd23f' : '#17151c'), 10, 6);
      d.ow = 0.6; for (const a of [0.5, 2.6, -1.57]) { const cy = Math.sin(a), cz = Math.cos(a); d.loft(A, [[x - 0.2, y + cy * 1.35, z + cz * 1.35, 1, 0, 0, 0.09, 0.62], [x + 1.9, y + cy * 1.0, z + cz * 1.0, 1, 0, 0, 0.09, 0.2]], 5, F('#d8281e'), { up: [0, -cz, cy] }); }
      B(x + 3.0, y - 0.1, z - s * 1.2, 0.4, 0.35, 0.7, k.blk); d.ow = 1;
      if (c.tk > 0) { const L = c.tk * (4.6 + Math.sin(S.time * 61 + z) * 0.9 + Math.sin(S.time * 97) * 0.5); d.ow = 0; d.loft(A, [[x - 0.5, y, z, -1, 0, 0, 0.72, 0.72], [x - 0.5 - L * 0.35, y, z, -1, 0, 0, 0.95, 0.95], [x - 0.5 - L, y, z, -1, 0, 0, 0.05, 0.05]], 9, F('#ff7a14')); d.loft(A, [[x - 0.55, y, z, -1, 0, 0, 0.74, 0.74], [x - 0.5 - L * 0.2, y + 0.45, z, -1, 0, 0, 0.6, 0.6], [x - 0.5 - L * 0.7, y + 0.5, z, -1, 0, 0, 0.05, 0.05]], 8, F('#ffe98a')); d.ow = 1; }
    };
    const RP = GT.extras.raketten[c.type];
    const tas = (x, y, z, X1, Y1, Z1, cc) => { d.loft(A, [[x, y - Y1, z, 0, 1, 0, X1 * 0.92, Z1 * 0.9], [x, y - Y1 * 0.3, z, 0, 1, 0, X1 * 1.12, Z1 * 1.15], [x, y + Y1, z, 0, 1, 0, X1 * 0.8, Z1 * 0.55]], 10, F(cc), { sq: 2.6, c0: 0.3, c1: 0.1 }); d.ow = 0.5; for (const q of [-0.35, 0.35]) B(x + q * X1, y + Y1 + 0.5, z, 0.1, 0.6, 0.1, cc); d.ow = 1; };
    if (!tw) {   // tassen die meezwaaien
      for (let s = -1; s <= 1; s += 2) raket(RP.x, RP.y, s * RP.z, s);
      const w = v.roll * 6; tas(5.0, 7.9, 0.2 + w, 1.5, 1.9, 2.1, '#2e86e0'); d.ow = 0; B(6.6, 8.0, 0.2 + w, 0.05, 0.45, 1.3, '#f4f4f4'); d.ow = 1; tas(-0.8, 5.2, 4.0 + w, 1.4, 1.8, 0.75, '#f4f4f4'); d.ow = 0; for (let i = 0; i < 5; i++) k.bol(-1.7 + (i % 3) * 0.9, 4.6 + (i % 2) * 1.1, 4.85 + w, 0.27, 0.27, 0.08, '#d33', 7); d.ow = 1; tas(-1.0, 5.1, -3.9 + w, 1.3, 1.6, 0.7, '#e8c840'); tas(-6.6, 7.2, 0.6, 0.9, 1.2, 1.3, '#d8d3c8');
      d.ow = 0.45; k.buis(-7.0, 5.4, -2.4, 'y', 0, 11.5, 0.1, 0.1, '#d6d8dc', 5); d.ow = 0.7; const z0 = Math.sin(S.time * 6) * 0.25; d.loft(A, [[-7.1, 16.2, -2.4, -1, 0, 0, 0.75, 0.06], [-8.4, 16.1 + z0, -2.4 + z0, -1, 0, 0, 0.45, 0.06], [-9.8, 16.0 - z0, -2.4 - z0, -1, 0, 0, 0.08, 0.05]], 5, F('#ff7a1a')); d.ow = 1;
    } else {   // aanhanger
      const a = -v.st * 0.4; tr(t, -8.4, 0, 0); mul(A, t, A); rotY(rm, a); mul(A, rm, A); wheel(d, A, -5.0, 2.0, -4.0, 2.0, 0.6, v.spin * 1.2, 0, false, '#c8332b'); wheel(d, A, -5.0, 2.0, 4.0, 2.0, 0.6, v.spin * 1.2, 0, false, '#c8332b'); d.ow = 0.8; B(-0.4, 3.0, 0, 1.6, 0.22, 0.3, k.blk); d.ow = 1; B(-4.8, 3.6, 0, 3.0, 0.25, 3.2, '#5a5a62'); for (let s = -1; s <= 1; s += 2) B(-4.8, 5.0, s * 3.2, 3.0, 1.2, 0.18, '#a5672f'); B(-7.7, 5.0, 0, 0.18, 1.2, 3.2, '#a5672f'); B(-1.9, 5.0, 0, 0.18, 1.2, 3.2, '#a5672f'); for (let s = -1; s <= 1; s += 2) raket(RP.x - X + 8.4, RP.y, s * RP.z, s);
      k.buis(-5.6, 4.0, -1.5, 'y', 0, 2.6, 1.0, 1.4, '#b5651d', 10); d.ow = 0.9; k.bol(-5.6, 7.9, -1.5, 1.9, 1.6, 1.8, '#3a8a3a', 11); k.bol(-4.9, 9.0, -1.0, 1.2, 1.1, 1.2, '#4aa04a', 10); d.ow = 0.6; [[-4.3, 9.7, -0.4], [-6.9, 8.6, -0.5], [-5.4, 9.3, -2.6]].forEach((q) => k.bol(q[0], q[1], q[2], 0.5, 0.5, 0.5, '#e85a8a', 8)); d.ow = 1; B(-3.6, 5.6, 1.5, 1.2, 1.1, 1.3, '#dfe6ee'); B(-3.6, 6.9, 1.5, 1.3, 0.25, 1.4, '#4a90d8');
      d.ow = 0.6; k.buis(-6.9, 4.0, 2.3, 'y', 0, 11.0, 0.16, 0.16, '#a5824a', 6); B(-6.9, 15.2, 2.3, 0.16, 0.25, 1.4, '#77727c'); for (let i = -2; i <= 2; i++) B(-6.6, 14.7, 2.3 + i * 0.6, 0.1, 0.45, 0.08, '#77727c'); k.buis(-6.6, 4.0, 0.9, 'y', 0, 9.4, 0.16, 0.16, '#a5824a', 6); d.loft(A, [[-6.6, 13.2, 0.9, 0, 1, 0, 0.12, 0.75], [-6.6, 15.4, 0.9, 0, 1, 0, 0.1, 0.45]], 6, F('#77727c'), { c1: 0.3 }); d.ow = 1; }
    return A;
  }
  function bike(d, c, o) {   // Afgetrapte 180 cc: opgevoerde scooter; de rijder wordt apart getekend
    const k = begin(d, c, o, { tril: 0.14 }), { B, F, v } = k, wh = c.wh || 0; if (wh) { tr(t, -5.0, 1.6, 0); mul(A, t, A); rotZ(rm, wh * 0.75); mul(A, rm, A); tr(t, 5.0, -1.6, 0); mul(A, t, A); }
    { const om = c._om = (c._om || 0) + ((c.om || 0) - (c._om || 0)) * 0.3; if (om) { rotX(rm, om * 1.3); mul(A, rm, A); } }   // omgetrapt: ligt op zijn kant
    rotX(rm, v.roll * 3.2); mul(A, rm, A); wheel(d, A, -5.0, 1.95, 0.01, 1.95, 0.75, v.spin * 1.25, 0, false, '#d6d8dc'); wheel(d, A, 5.4, 1.95, 0.01, 1.95, 0.7, v.spin * 1.25, v.st, false, '#d6d8dc'); tr(t, 0, Math.abs(Math.sin(S.time * 40)) * (c.driver ? 0.08 : 0), 0); mul(A, t, A);
    d.gl = k.wr ? 0 : 1; d.loft(A, [[-7.9, 6.3, 0, 1, -0.2, 0, 0.35, 0.5], [-6.2, 5.6, 0, 1, -0.2, 0, 1.0, 1.15], [-3.4, 4.8, 0, 1, -0.1, 0, 1.4, 1.35], [-0.9, 3.4, 0, 1, -0.3, 0, 0.8, 1.2]], 12, k.col, { sq: 2.6, c0: 0.2, c1: 0.2 }); B(0.8, 2.6, 0, 2.2, 0.3, 1.5, k.blk);
    d.loft(A, [[2.6, 2.6, 0, 0.25, 1, 0, 0.5, 1.3], [3.3, 5.0, 0, 0.1, 1, 0, 0.65, 1.95], [3.1, 7.4, 0, -0.2, 1, 0, 0.6, 1.5], [2.7, 8.8, 0, -0.2, 1, 0, 0.5, 0.9]], 12, k.col, { sq: 2.6, c0: 0.2, c1: 0.3 }); d.loft(A, [[3.6, 4.0, 0, 1, -0.1, 0, 0.25, 0.8], [5.4, 4.3, 0, 1, -0.2, 0, 0.28, 0.95], [7.2, 3.3, 0, 0.7, -0.7, 0, 0.2, 0.7]], 9, k.col, { c1: 0.2 }); d.gl = 0;
    d.loft(A, [[-7.0, 6.9, 0, 1, -0.05, 0, 0.35, 0.8], [-4.6, 6.75, 0, 1, 0, 0, 0.5, 1.15], [-1.4, 6.4, 0, 1, -0.1, 0, 0.5, 0.95]], 10, k.blk, { sq: 2.6, c0: 0.2, c1: 0.3 }); d.ow = 0.8; for (let s = -1; s <= 1; s += 2) d.loft(A, [[3.3, 6.4, s * 0.75, 0.6, -1, 0, 0.2, 0.2], [5.3, 2.1, s * 0.9, 0.6, -1, 0, 0.2, 0.2]], 6, k.chroom);
    d.loft(A, [[-0.6, 2.2, 1.3, -1, 0, 0.1, 0.25, 0.25], [-3.2, 2.0, 1.55, -1, 0.1, 0, 0.35, 0.35], [-6.4, 3.2, 1.7, -1, 0.35, 0, 0.62, 0.62], [-8.2, 3.9, 1.7, -1, 0.35, 0, 0.55, 0.55]], 9, k.chroom, { c1: 0.05 });
    { tr(t, 2.7, 9.2, 0); mul(A, t, W); rotY(rm, -v.st); mul(W, rm, W); d.gl = 0.8; d.sph(W, 0.5, 0, 0, 1.0, 0.85, 1.25, k.col, 11, 7); d.gl = 0; tr(t, 1.35, 0, 0); mul(W, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.ow = 0; d.tube(E, 0, 0, -0.1, 0.18, 0.62, 0.8, 0.5, 0.66, k.lamp, null, 11, true, false); d.ow = 0.8; d.loft(W, [[-0.5, 0.5, -2.6, 0.2, 0, 1, 0.2, 0.2], [0, 0.45, 0, 0, 0, 1, 0.22, 0.22], [-0.5, 0.5, 2.6, -0.2, 0, 1, 0.2, 0.2]], 6, k.blk, { up: [1, 0, 0], c0: 0.1, c1: 0.1 }); for (let s = -1; s <= 1; s += 2) { tr(t, 0.2, 1.7, s * 1.9); mul(W, t, E); d.sph(E, 0, 0.5, 0, 0.16, 0.42, 0.62, k.chroom, 8, 5); d.box(E, 0.08, 0.7, 0.08, k.blk); } }
    k.B(-8.0, 5.9, 0, 0.12, 0.28, 0.6, o.brake ? [1.4, 0.35, 0.25] : '#b81f22'); B(-8.2, 4.7, 0, 0.06, 0.5, 0.7, '#ffc928', 0.25); if (!k.wr) { d.ow = 0; for (let s = -1; s <= 1; s += 2) { k.zij(s, [[-5.6, 5.0], [-2.6, 4.4], [-2.2, 4.8], [-5.4, 5.5]], 1.42, '#fff6ea'); } B(3.72, 5.9, -0.7, 0.06, 0.2, 0.75, '#b9bcc2', -0.1, 0.5); } void F; d.ow = 1; return A;
  }
  /* [NIEUW] Kreupele Omafiets: het rek-model, maar dan rijdend; de rijder wordt apart getekend en trapt mee */
  function fiets(d, c, o) {
    const k = begin(d, c, o, { tril: 0 }), { B, F, v } = k, om = c._om = (c._om || 0) + ((c.om || 0) - (c._om || 0)) * 0.3, los = !c.driver && !om ? 0.14 : 0;
    rotX(rm, om * 1.38 + los + v.roll * 3 + Math.sin(S.time * 34) * 0.16 * (c.schok || 0)); mul(A, rm, A); if (c.wh > 0.01) { tr(t, -3.9, 2.9, 0); mul(A, t, A); rotZ(rm, c.wh * 0.62); mul(A, rm, A); tr(t, 3.9, -2.9, 0); mul(A, t, A); }   // wheelie: draait om de achteras
    const wiel = (x, st) => { tr(t, x, 2.9, 0); mul(A, t, W); if (st) { rotY(rm, -st); mul(W, rm, W); } const P = [], a0 = -v.spin * 0.85; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; P.push(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0); } d.ow = 0.8; d.loop(W, P, 0.36, k.blk, 5); d.ow = 0; for (let i = 0; i < 3; i++) { rotZ(rm, a0 + i * PI / 3); mul(W, rm, E); d.box(E, 2.35, 0.08, 0.08, k.chroom); } };
    wiel(-3.9, 0); wiel(3.9, v.st); d.ow = 0.8; const b = (x0, y0, x1, y1, r, cc) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; d.loft(A, [[x0, y0, 0, dx / l, dy / l, 0, r, r], [x1, y1, 0, dx / l, dy / l, 0, r, r]], 7, cc, { c0: 0.1, c1: 0.1 }); };
    b(-3.9, 2.9, -1.7, 6.4, 0.24, k.col); b(-3.9, 2.9, -0.4, 2.5, 0.24, k.col); b(-0.4, 2.5, -2.0, 7.0, 0.32, k.col); b(-0.4, 2.5, 2.9, 5.2, 0.36, k.col); b(-1.5, 5.4, 2.8, 6.6, 0.3, k.col); b(3.9, 2.9, 2.7, 7.4, 0.28, k.col); b(2.7, 7.0, 2.4, 8.8, 0.2, k.chroom);
    d.loft(A, [[-3.5, 7.2, 0, 1, 0, 0, 0.35, 1.05], [-1.9, 7.35, 0, 1, 0, 0, 0.38, 0.85], [-0.5, 7.25, 0, 1, 0, 0, 0.26, 0.32]], 9, k.blk, { c0: 0.4, c1: 0.5 });   // zadel
    tr(t, 2.4, 8.8, 0); mul(A, t, W); rotY(rm, -v.st); mul(W, rm, W); d.loft(W, [[-1.5, 0.15, -2.5, 0.6, 0, 1, 0.2, 0.2], [0, 0.2, -1.2, 0.3, 0, 1, 0.2, 0.2], [0, 0.2, 1.2, -0.3, 0, 1, 0.2, 0.2], [-1.5, 0.15, 2.5, -0.6, 0, 1, 0.2, 0.2]], 6, k.chroom, { up: [1, 0, 0], c0: 0.2, c1: 0.2 }); d.sph(W, -0.3, 0.55, -1.3, 0.38, 0.3, 0.38, k.chroom, 7, 5);
    B(-4.9, 6.4, 0, 1.7, 0.14, 0.9, k.blk); d.ow = 0.6; { const L = []; for (let i = 0; i <= 6; i++) { const a = 0.5 + i / 6 * 2.4; L.push([-3.9 + Math.cos(a) * 3.2, 2.9 + Math.sin(a) * 3.2, 0, -Math.sin(a), Math.cos(a), 0, 0.12, 0.5]); } d.loft(A, L, 6, k.col); }   // bagagedrager en spatbord
    const tp = c._trap = (c._trap || 0); for (let s = -1; s <= 1; s += 2) { const a = tp + (s > 0 ? PI : 0); B(-0.4 + Math.cos(a) * 0.75, 2.5 + Math.sin(a) * 0.75, s * 0.75, 0.75, 0.13, 0.13, k.chroom, a); B(-0.4 + Math.cos(a) * 1.5, 2.5 + Math.sin(a) * 1.5, s * 1.25, 0.55, 0.14, 0.45, k.blk); }
    B(3.6, 7.2, 0, 0.35, 0.35, 0.4, '#f4e9a0'); B(-5.9, 5.4, 0, 0.12, 0.3, 0.35, '#e2302a'); d.ow = 1; void F; return A;
  }
  /* waar de bestuurder zit, in autocoördinaten: x, hoogte boven de grond, stuur (naar voren, omhoog, opzij) gerekend vanaf de zitplek */
  R.zitplek = { scoot: { x: -2.4, y: 5.0, bars: [7.0, 11.6, 3.7] }, scootT: { x: 1.2, y: 5.0, bars: [7.0, 11.6, 3.7] }, bike: { x: -4.0, y: 5.8, bars: [7.6, 11.4, 2.9], helm: 1 }, fiets: { x: -2.0, y: 8.2, bars: [4.6, 9.6, 2.6], fiets: 1 }, tractor: { x: -6.4, y: 7.6, bars: [5.6, 10.6, 1.2] } };
  /* [NIEUW] vrachtschuit: zwarte romp met gekleurde band, stuurhut achterop, luiken, autobanden als stootkussen en de opgeviste pakketten op het voordek */
  function boot(d, c, o) {
    const k = begin(d, c, o, {}), { B, F } = k, hout = F('#b98a5a');
    d.ow = 1; d.loft(A, [[-30.6, 2.3, 0, 1, 0, 0, 3.4, 8.8], [-28, 2.2, 0, 1, 0, 0, 3.6, 9.6], [13, 2.2, 0, 1, 0, 0, 3.6, 9.6], [22, 2.5, 0, 1, 0, 0, 3.7, 7.6], [28, 2.9, 0, 1, 0, 0, 3.7, 4], [31.4, 3.4, 0, 1, 0, 0, 3.4, 0.6]], 18, F('#33303c'), { sq: 5, c0: 0.4 });
    d.loft(A, [[-30.8, 4.6, 0, 1, 0, 0, 0.8, 9], [-28, 4.6, 0, 1, 0, 0, 0.8, 9.85], [13, 4.6, 0, 1, 0, 0, 0.8, 9.85], [22, 4.9, 0, 1, 0, 0, 0.8, 7.85], [28, 5.3, 0, 1, 0, 0, 0.8, 4.25], [31.7, 5.8, 0, 1, 0, 0, 0.8, 0.8]], 14, k.col, { sq: 5, c0: 0.3, c1: 0.4 });
    d.ow = 0.6; B(-7.5, 5.9, 0, 21, 0.22, 8.9, hout); d.loft(A, [[13, 5.9, 0, 1, 0, 0, 0.22, 8.9], [22, 6.2, 0, 1, 0, 0, 0.22, 7], [28.4, 6.7, 0, 1, 0, 0, 0.22, 3.3]], 8, hout, { sq: 5, c1: 0.2 });
    d.ow = 1; B(0, 7, 0, 11, 1, 6.6, '#8d8896'); for (let i = 0; i < 4; i++) B(-8 + i * 5.4, 8.3, 0, 2.5, 0.45, 6.2, i % 2 ? '#77727f' : '#a8a3b0');
    d.ow = 1; B(-20, 11, 0, 7, 5.1, 6.4, '#f3ead4'); B(-20, 16.7, 0, 7.9, 0.65, 7.3, k.col); d.ow = 0; const ruit = (x, y, z, X, Y, Z) => B(x, y, z, X, Y, Z, k.nacht ? F('#ffd98a') : k.glas);
    ruit(-12.95, 13, 0, 0.08, 1.9, 5.2); ruit(-27.05, 13, 0, 0.08, 1.9, 4.6); for (const s of [-1, 1]) { ruit(-17.4, 13, s * 6.45, 3.1, 1.9, 0.08); ruit(-24.4, 13, s * 6.45, 1.6, 1.9, 0.08); B(-12.85, 13, s * 0.3, 0.1, 1.9, 0.2, '#f3ead4'); B(-17.9, 13, s * 6.55, 0.35, 1.9, 0.06, k.glans, 0.5); }
    d.ow = 0.7; k.buis(-24.5, 17, 3.4, 'y', 0, 1.9, 0.9, 0.8, '#33303c', 9); for (const s of [-1, 1]) for (const x of [-17, -1, 12]) k.buis(x, 3.7, s * 9.7, 'z', s > 0 ? 0 : -1.3, s > 0 ? 1.3 : 0, 1.9, 1.9, '#201d26', 10, '#4a4652');
    { const r = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; r.push(-21.3 + Math.cos(a) * 1.5, 9.3 + Math.sin(a) * 1.5, 6.9); } d.loop(A, r, 0.42, F('#e2432f'), 5); }
    k.buis(25, 6.6, 0, 'y', 0, 1.9, 0.6, 0.6, '#33303c', 8); k.koplamp(-12.6, 16.7, 0, 0.8);
    for (let i = 0; i < (c.vracht || 0); i++) R.pakket(d, k, A, 15.5 + (i % 2) * 4.3, 6.2 + (i === 4 ? 3.6 : 0), i === 4 ? 0 : i < 2 ? -3 : 3);
    d.ow = 1; return A;
  }
  /* pakket in bruin papier met plakband en een klapperend kunstgebit dat eruit steekt */
  R.pakket = function (d, k, m, x, y, z) { const F = k ? k.F : (q) => R.toon.ink(hx(q)), W0 = new Float32Array(12), q = (X, Y, Z, a, b, e, cc) => { tr(t, X, Y, Z); mul(m, t, W0); d.box(W0, a, b, e, F(cc), null, true); }, h = Math.abs(Math.sin(S.time * 9 + x)) * 0.5; d.ow = 0.8; q(x, y + 1.7, z, 2, 1.7, 2.3, '#c48a50'); d.ow = 0; q(x, y + 1.72, z, 2.04, 1.71, 0.4, '#f0dca0'); d.ow = 0.5; q(x + 0.2, y + 3.6, z, 0.8, 0.22, 0.9, '#e87a8a'); q(x + 0.2, y + 4.4 + h, z, 0.8, 0.22, 0.9, '#e87a8a'); d.ow = 0; q(x + 0.3, y + 3.9, z, 0.7, 0.16, 0.8, '#fffaf0'); q(x + 0.3, y + 4.1 + h, z, 0.7, 0.16, 0.8, '#fffaf0'); d.ow = 1; };
  R.cars = { boot, hatch, sedan, boete, sport, taxi, cop, droom, van, icecream, me, bus, tractor, hover, copHover: hover, scoot, scootT: scoot, bike, fiets };
  R.carKit = { slab, patch, wheel, motion };
})();
