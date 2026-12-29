/* GTArge - 3D: nieuwe voertuigen (cel-shaded). F1: de Duffe Bak (type 'hatch'); de andere vijftien volgen in F2 en gebruiken tot dan het oude model.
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
        const p0 = s > 0 ? a : a2, p1 = s > 0 ? c : c2, q0 = V(In[i], s * wi), q1 = V(In[j], s * wj), e0 = D(ni[0], ni[1], s * 1.1), e1 = D(nj[0], nj[1], s * 1.1), z = D(0, 0, s), hi = h(i, s * 0.6), hj = h(j, s * 0.6), q0h = h(i, s * 1.4), q1h = h(j, s * 1.4);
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

  /* wiel met draaiende velg; miss = wieldop kwijt */
  function wheel(d, m, x, y, z, r, w, spin, steer, miss) {
    const s = Math.sign(z), K = R.toon.ink; tr(t, x, y, z); mul(m, t, W); if (steer) { rotY(rm, -steer); mul(W, rm, W); } rotX(rm, s * PI / 2); mul(W, rm, W); rotY(rm, s * spin); mul(W, rm, W);   // lokale +y = naar buiten
    d.tube(W, 0, 0, -w, w * 0.72, r, r, r, r, K(hx('#16141a')), null, 16, false, true); d.tube(W, 0, 0, w * 0.72, w, r, r, r * 0.86, r * 0.86, K(hx('#16141a')), null, 16, true, false);
    d.ow = 0; const rc = hx(miss ? '#6b6470' : '#d3d6dc');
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
    rotY(rm, -c.ang); tr(t, o.x, o.y, o.z); mul(t, rm, A);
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
  R.cars = { hatch };
  R.carKit = { slab, patch, wheel, motion };
})();
