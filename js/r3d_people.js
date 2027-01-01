/* GTArge - 3D: nieuwe personages (cel-shaded, Family Guy-verhoudingen: groot hoofd, ronde buik, korte benen, dunne armen).
   Eén tekenfunctie voor iedereen: held, winkeliers, voorbijgangers, politie en de vier vaste figuren. Het uiterlijk komt uit 'look' (content.js),
   de houding uit o (r3d_dyn.js). d.k = detail (1 = van dichtbij; lager = minder vlakjes, voor de drukte en de verte).
   Maten zijn 'ongeschaald'; PS maakt er wereldeenheden van. Voorkant = +x, omhoog = +y, opzij = z. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, R = (GT.r3d = GT.r3d || {});
  const { M3, mul, tr, rotX, rotY, rotZ, ident } = R.mx, hx = R.hx, mulc = R.mulc, mixc = R.mixc, PI = Math.PI;
  const PS = 0.80, HIP = 6.3, SHO = 12.5;
  const A = M3(), B = M3(), C = M3(), F = M3(), H = M3(), E = M3(), t = M3(), rm = M3();
  const mix3 = (a, b, k) => a + (b - a) * k, cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (x) => x * x * (3 - 2 * x);
  const WHITE = [1, 1, 1];

  /* gebogen ledemaat door drie punten (heup-knie-enkel of schouder-elleboog-pols) als één gladde slang; rad(k) = straal op deel k van de lengte */
  function limb(d, m, a, b, c, rad, seg, col, o, cf) {
    const L = [], n = d.k > 0.7 ? 9 : d.k > 0.5 ? 6 : 4;
    for (let i = 0; i <= n; i++) {
      const k = i / n, bl = 0.24;   // rond het gewricht een vloeiende bocht
      const lin = (u) => (u < 0.5 ? [mix3(a[0], b[0], u * 2), mix3(a[1], b[1], u * 2), mix3(a[2], b[2], u * 2)] : [mix3(b[0], c[0], u * 2 - 1), mix3(b[1], c[1], u * 2 - 1), mix3(b[2], c[2], u * 2 - 1)]);
      let p; if (Math.abs(k - 0.5) < bl) { const u = (k - 0.5 + bl) / (2 * bl), p0 = lin(0.5 - bl), p2 = lin(0.5 + bl), q = 1 - u; p = [q * q * p0[0] + 2 * q * u * b[0] + u * u * p2[0], q * q * p0[1] + 2 * q * u * b[1] + u * u * p2[1], q * q * p0[2] + 2 * q * u * b[2] + u * u * p2[2]]; } else p = lin(k);
      const r = rad(k); L.push([p[0], p[1], p[2], 0, 0, 0, r, r, cf ? cf(k) : null]);
    }
    for (let i = 0; i <= n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n, i + 1)]; L[i][3] = q[0] - p[0]; L[i][4] = q[1] - p[1]; L[i][5] = q[2] - p[2]; const l = Math.hypot(L[i][3], L[i][4], L[i][5]) || 1; L[i][3] /= l; L[i][4] /= l; L[i][5] /= l; }
    d.loft(m, L, seg, col, o); return L[n];
  }

  const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const L1 = 3.0, L2 = 2.75, A1 = 3.35, A2 = 3.1, V = M3(), G = M3();
  /* hoe hoog een liggend lijf boven de grond ligt (de Boston crab rekent hier ook mee) */
  const liftOf = (q) => 3.0 + Math.max(0, q.fat) * 0.75;

  function draw(d, q, o) {
    const fl = o.flash ? 0.6 : 0, K = (c) => { if (typeof c === 'string') c = hx(c); c = R.toon.ink(c); return fl ? mixc(c, WHITE, fl) : c; };
    const T = S.time || 0, id = o.id || 0, run = cl(((o.rate || 0) - 8.6) / 2.6, 0, 1), still = o.dead || o.sit ? 1 : 0, amp = still ? 0 : o.amp || 0, ph = (o.ph || 0) * 0.5, idle = 1 - amp;
    const hi = d.k > 0.7, ver = d.k < 0.5, acc = q.acc, has = (k) => acc.indexOf(k) >= 0, hood = q.style === 'hood', hoodie = hood || q.hoodie, fem = q.fem, v = q.v;
    const fat = q.fat, fk = 1 + (fat < 0 ? 0.24 * fat : 0.1 * fat), belly = Math.max(0, fat) * 0.72;
    const shirt = K(q.shirt), pants = mixc(K(q.pants), [0.42, 0.5, 0.72], q.pants[0] + q.pants[1] + q.pants[2] < 0.5 ? 0.2 : 0), hair = K(q.hair), rib = lum(shirt) < 0.3 ? mixc(shirt, WHITE, 0.1) : mulc(shirt, 0.84), dark = K('#1b1822');
    const ang = o.angry ? 1 : 0, sc = o.scared ? 1 : 0, skin = K(q.skin), skinH = ang && !hood ? mixc(skin, [0.93, 0.2, 0.16], 0.36) : skin;
    const kick = o.kick || 0, air = o.air || 0;
    const bob = amp * (0.4 + 1.0 * run) * Math.abs(Math.cos(ph)) - amp * 0.35, breathe = Math.sin(T * 2.1 + id) * idle * (o.dead ? 0.4 : 1);
    const lean = -(0.06 + 0.3 * run) * amp + (o.lean || 0);   // positief = achterover
    const sway = Math.sin(ph) * amp;   // -1..1: welk been voor staat
    // basis: plaats, richting, schaal; liggen = om de voeten gekanteld, zitten = lager
    rotY(rm, -o.ang); tr(t, o.x, o.y + bob * PS, o.z); mul(t, rm, A);
    if (o.dead) { rotZ(rm, (o.helling || 0) * o.dead - PI / 2 * o.dead * (o.rug ? -1 : 1)); mul(A, rm, A); A[7] += liftOf(q) * o.dead * PS; }
    if (o.sit && !o.bars) A[7] -= 4.4 * PS; else if (o.bars) A[7] -= 3.2; if (o.rol) { rotX(rm, o.rol); mul(A, rm, A); } if (o.kip) { rotZ(rm, o.kip); mul(A, rm, A); }
    ident(rm); rm[0] = rm[5] = rm[10] = PS * (q.maat || 1); mul(A, rm, A);
    if (o.turn && !still) { rotX(rm, -o.turn * 0.16 * amp); mul(A, rm, A); }

    /* ---- benen: wijde broek die op de schoen valt ---- */
    const legs = [], sq0 = o.legSq != null ? o.legSq : 1;
    for (let s = -1; s <= 1; s += 2) {
      const f = ph + (s > 0 ? PI : 0), sw = Math.sin(f), cs = Math.cos(f);
      let a = sw * (0.74 + 0.5 * run) * amp + 0.16 * run * amp, kn = 0.1 + amp * (0.12 + Math.max(0, cs) * (0.75 + 0.95 * run) + Math.max(0, -sw) * 0.25 * run);
      let out = 0.07 + 0.07 * idle;
      if (o.sit) { a = 1.5; kn = o.legK != null ? o.legK : 0.12; out = o.legK != null ? 0.1 : 0.3; }
      if (o.trap != null) { const w = o.trap + (s > 0 ? PI : 0); a = 1.12 + Math.sin(w) * 0.36; kn = 1.02 - Math.sin(w + 0.7) * -0.42; out = 0.06; }   // fietsen: benen draaien met de trappers mee
      if (o.legs) { a = o.legs[s < 0 ? 0 : 1]; kn = o.legK || 0; out = 0.05; }
      if (air) { a = s > 0 ? 0.95 : -0.35; kn = s > 0 ? 1.25 : 0.95; }
      if (kick) { if (s < 0) { a = mix3(a, o.kickA || 1.5, kick); kn = mix3(kn, 0.08, kick); } else { a = mix3(a, -0.18, kick); kn = mix3(kn, 0.2, kick); } }
      const hz = s * 1.62 * fk * sq0, hy = HIP + sw * 0.12 * amp;
      const kx = Math.sin(a) * L1, ky = hy - Math.cos(a) * L1, kz = hz + s * out * L1 * 0.6, b = a - kn, ex = kx + Math.sin(b) * L2, ey = ky - Math.cos(b) * L2, ez = kz + s * out * L2 * 0.4;
      const wd = fem ? 0.86 : hoodie ? 1 : 0.93;
      limb(d, A, [0, hy, s * 1.62 * fk], [kx, ky, kz], [ex, ey, ez], q.kous ? (k) => (k < 0.42 ? mix3(1.95 * fk, 1.85 * wd, k / 0.42) : k < 0.52 ? 1.12 : k < 0.8 ? 1.2 : 1.0) : (k) => (k < 0.5 ? mix3(1.95 * fk, 1.62 * wd, k * 2) : k < 0.86 ? mix3(1.62 * wd, 1.72 * wd, (k - 0.5) / 0.36) : mix3(1.72 * wd, 1.36 * wd, (k - 0.86) / 0.14)), 12, pants, null, q.kous ? (k) => (k < 0.45 ? pants : k < 0.6 ? skin : K(q.kous)) : q.sok ? (k) => (k < 0.52 ? pants : K(q.sok)) : null);
      legs.push([s, ex, ey, ez, o.sit ? b : cl(b * 0.75 + (sw < 0 && !kick ? sw * 0.35 * amp : 0), -1.1, 1.2)]);
    }
    /* ---- schoenen ---- */
    const shoe = K(q.shoes), sole = K(lum(q.shoes) < 0.3 ? '#4a4450' : '#c9c2b4'), line = K('#8f8a94');
    const ijzer = has('schaats'); for (const l of legs) {
      tr(t, l[1], l[2], l[3]); mul(A, t, F); rotZ(rm, o.legs && o.dead ? l[4] - 0.6 : kick && l[0] < 0 ? l[4] * 0.85 : l[4]); mul(F, rm, F); rotY(rm, -l[0] * 0.16); mul(F, rm, F);
      d.gl = 0.3;
      d.loft(F, [[-1.45, 0.05, 0, 1, 0, 0, 0.95, 1.05], [-0.4, 0.2, 0, 1, 0, 0, 1.12, 1.2], [0.9, -0.05, 0, 1, 0, 0, 0.98, 1.3], [2.1, -0.32, 0, 1, 0, 0, 0.7, 1.32], [2.95, -0.45, 0, 1, 0, 0, 0.52, 1.1]], 12, shoe, { c0: 0.45, c1: 0.7, sq: 2.6 });
      d.gl = 0; if (d.k > 0.45) d.loft(F, [[-1.6, -0.98, 0, 1, 0, 0, 0.36, 1.12], [0.6, -0.98, 0, 1, 0, 0, 0.36, 1.36], [2.5, -0.95, 0, 1, 0, 0, 0.36, 1.42], [3.2, -0.9, 0, 1, 0, 0, 0.34, 1.12]], 12, sole, { c0: 0.4, c1: 0.6, sq: 3.4 });
      if (ijzer) { d.ow = 0.4; tr(t, 0.7, -1.45, 0); mul(F, t, E); d.box(E, 2.7, 0.3, 0.2, K('#cfd6de')); d.ow = 1; }
      if (hi) { d.ow = 0; for (let i = 0; i < 3; i++) { tr(t, 0.75 + i * 0.6, 0.93 - i * 0.24, 0); mul(F, t, E); rotZ(rm, -0.34); mul(E, rm, E); d.box(E, 0.13, 0.12, 0.62, line); } d.ow = 1; }
    }

    /* ---- romp: draait tegen de heupen in en buigt mee ---- */
    const tw = o.gun || o.reach || o.bars ? 0 : -sway * (0.12 + 0.14 * run) + (o.punch || 0);
    tr(t, 0, HIP - 0.4, 0); mul(A, t, B); rotZ(rm, lean); mul(B, rm, B); rotY(rm, tw); mul(B, rm, B); tr(t, 0, -(HIP - 0.4), 0); mul(B, t, B);
    const br = 1 + breathe * 0.012, up = [0, 1, 0], ws = fem ? 0.84 : 1, sh = fem ? 0.88 : 1, slim = hoodie ? 1 : 0.95;
    const ring = (y, ra, rb, x) => [x || 0, y, 0, up[0], up[1], up[2], ra * fk * slim, rb * fk * slim];
    const TOR = [ring(6.3, 2.35 + belly * 0.4, 2.95), ring(7.1, 2.75 + belly, 3.25, 0.1 + belly * 0.3), ring(8.6, 2.8 * (fem ? 0.93 : 1) + belly * 1.2, 3.2 * (fem ? 0.93 : 1) + belly * 0.3, 0.22 + belly * 0.5), ring(10.3, 2.55 * ws + belly * 0.7, 3.0 * br * ws, 0.15 + belly * 0.3), ring(11.8, 2.25 * br * (fem ? 1.04 : 1), 2.95 * br * sh, fem ? 0.2 : 0), ring(12.9, 1.9, 2.55 * sh, -0.1), ring(13.8, 1.45, 1.8 * sh, -0.15), ring(14.6, 1.1, 1.3, -0.1)];
    if (fat > 1) { TOR[1] = ring(7.2, 2.75 + belly * 1.05, 3.25 + belly * 0.22, 0.1 + belly * 0.42); TOR[2] = ring(8.9, 2.8 + belly * 1.12, 3.2 + belly * 0.4, 0.22 + belly * 0.48); TOR[3] = ring(10.6, 2.5 * ws + belly * 0.86, 3.0 * br * ws + belly * 0.25, 0.15 + belly * 0.34); TOR[4] = ring(12.0, 2.2 * br + belly * 0.32, 2.95 * br * sh, belly * 0.1); }   // ronde buik in plaats van een punt
    d.loft(B, ver ? [TOR[0], TOR[2], TOR[4], TOR[hoodie ? 7 : 6]] : hoodie ? TOR : TOR.slice(0, 7), 18, shirt, { sq: 2.2, c1: hoodie ? 0 : 0.35 });
    if (q.streep) {   // [NIEUW] verticale banen op een voetbalshirt, rondom
      const st = K(q.streep), n = 7, ys = ver ? [6.7, 9.6, 12.6] : fat > 1 ? [6.7, 7.2, 8.9, 10.6, 12, 12.9] : [6.7, 8.4, 10.2, 11.7, 12.9], op = fat > 1 ? 0.15 : 0.07, F = (a, y) => { let i = 0; while (i < TOR.length - 2 && y > TOR[i + 1][1]) i++; const p = TOR[i], u = TOR[i + 1], k = (y - p[1]) / (u[1] - p[1]), ra = mix3(p[6], u[6], k) + op, rb = mix3(p[7], u[7], k) + op, c = Math.cos(a), s = Math.sin(a), e = 2 / 2.2, x = mix3(p[0], u[0], k) + ra * Math.sign(c) * Math.pow(Math.abs(c), e), z = rb * Math.sign(s) * Math.pow(Math.abs(s), e); let nx = c / ra, nz = s / rb; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
        return [B[0] * x + B[1] * y + B[2] * z + B[3], B[4] * x + B[5] * y + B[6] * z + B[7], B[8] * x + B[9] * y + B[10] * z + B[11], (B[0] * nx + B[2] * nz) / PS, (B[4] * nx + B[6] * nz) / PS, (B[8] * nx + B[10] * nz) / PS]; };
      const w = d.white, V1 = (v) => d.vert(v[0], v[1], v[2], v[3], v[4], v[5], st, 1, w[0], w[1]); d.ow = 0;
      for (let i = 0; i < n; i++) { const m = (i + 0.5) / n * 2 * PI, h = PI / n / 2, cs = ver ? [m + h, m - h] : [m + h, m, m - h]; for (let c = 0; c < cs.length - 1; c++) for (let j = 0; j < ys.length - 1; j++) { const p = F(cs[c], ys[j]), u = F(cs[c + 1], ys[j]), r = F(cs[c + 1], ys[j + 1]), l = F(cs[c], ys[j + 1]); V1(p); V1(u); V1(r); V1(p); V1(r); V1(l); } }
      d.ow = 1;
    }
    const frontX = (y) => { for (let i = 0; i < TOR.length - 1; i++) if (y <= TOR[i + 1][1]) { const k = cl((y - TOR[i][1]) / (TOR[i + 1][1] - TOR[i][1]), 0, 1); return mix3(TOR[i][0] + TOR[i][6], TOR[i + 1][0] + TOR[i + 1][6], k); } return 1; };
    const rbAt = (y) => { for (let i = 0; i < TOR.length - 1; i++) if (y <= TOR[i + 1][1]) { const k = cl((y - TOR[i][1]) / (TOR[i + 1][1] - TOR[i][1]), 0, 1); return mix3(TOR[i][7], TOR[i + 1][7], k); } return 1; };
    const xAt = (y, z) => { const r = rbAt(y), f = frontX(y); return f * Math.pow(Math.max(0.03, 1 - Math.pow(Math.abs(z) / r, 2.2)), 0.455); };
    /* plaatje dat de bolling van buik en borst volgt: hoogtes y0..y1, halve breedte w(k) */
    const plaat = (y0, y1, w, col, off, z0) => { const L = [], n = hi ? 5 : 3; for (let i = 0; i <= n; i++) { const y = mix3(y0, y1, i / n), z = z0 || 0; L.push([xAt(y, z) + (off || 0) - 0.1, y, z, (xAt(y + 0.1, z) - xAt(y - 0.1, z)), 0.2, 0, 0.16, w(i / n)]); } d.loft(B, L, 8, col, { sq: 4, c0: 0.06, c1: 0.06 }); };
    if (hoodie) {
      d.loft(B, [ring(5.75, 2.4 + belly * 0.4, 2.95), ring(5.95, 2.62 + belly * 0.5, 3.2), ring(6.75, 2.68 + belly * 0.6, 3.24, 0.03), ring(6.95, 2.45 + belly * 0.6, 3.05, 0.06)], 18, rib, { sq: 2.2 });
      d.ow = 0.6; { const y0 = 7.35, y1 = 9.2; d.loft(B, [[frontX(y0) - 0.75, y0, 0, 0, 1, 0, 0.92, 2.15], [frontX(8.2) - 0.75, 8.2, 0, 0, 1, 0, 0.95, 2.05], [frontX(y1) - 0.75, y1, 0, 0, 1, 0, 0.88, 1.35]], 14, lum(shirt) < 0.3 ? mixc(shirt, WHITE, 0.055) : mulc(shirt, 0.92), { sq: 3.2, c0: 0.12, c1: 0.12 }); } d.ow = 1;
    } else {
      // zoom van het shirt over de broekband, nek en kraag
      d.loft(B, [ring(5.7, 2.35 + belly * 0.35, 2.95), ring(5.9, 2.5 + belly * 0.5, 3.1), ring(6.6, 2.55 + belly * 0.6, 3.15, 0.03)], 16, has('badge') || has('stripe') || has('tie') || has('bow') ? dark : shirt, { sq: 2.2 });
      d.loft(B, [[-0.2, 13.2, 0, 0.05, 1, 0, 1.25, 1.35], [-0.1, 15.3, 0, 0.05, 1, 0, 1.15, 1.25]], 10, skin);
      const cr = [], cc = has('tie') || has('bow') || has('badge') ? K(has('badge') ? q.shirt : '#f6f2e8') : rib; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; cr.push(-0.12 + 1.5 * Math.cos(a), 13.85 - 0.35 * Math.cos(a), 1.62 * Math.sin(a)); } d.ow = 0.7; d.loop(B, cr, 0.32, cc, 6); d.ow = 1;
    }

    /* ---- armen: bovenarm-onderarm-hand naar gegeven punten ---- */
    const long = q.long || hoodie, slv = long ? shirt : null, gl0 = has('handschoen') ? K('#1b1822') : skin, up1 = K(q.shirt);
    const shP = (s) => [-0.1, SHO - 0.35, s * 2.55 * fk * sh * (hoodie ? 1 : 0.95)];
    const armPt = (s, e, w, open) => {
      const p = shP(s), a0 = [p[0], p[1], p[2] - s * 0.55], th = hoodie ? 1 : 0.88;
      const q2 = limb(d, B, a0, e, w, (k) => { if (!long && k > 0.42) return k < 0.85 ? 0.98 : 0.86; return th * (k < 0.5 ? mix3(1.5, long ? 1.18 : 1.42, k * 2) : k < 0.85 ? mix3(1.18, 1.3, (k - 0.5) / 0.35) : mix3(1.3, 1.02, (k - 0.85) / 0.15)); }, 12, up1, { c0: 0.5 }, slv ? null : (k) => (k < 0.38 ? up1 : skin));
      const dx = q2[3], dy = q2[4], dz = q2[5];
      if (long && hi) d.loft(B, [[w[0] - dx * 0.1, w[1] - dy * 0.1, w[2] - dz * 0.1, dx, dy, dz, 0.98 * th, 0.98 * th], [w[0] + dx * 0.6, w[1] + dy * 0.6, w[2] + dz * 0.6, dx, dy, dz, 0.9 * th, 0.9 * th]], 10, rib, { c0: 0.1, c1: 0.1 });
      // hand: ronde knuist met duim en vingerkootjes, in het verlengde van de onderarm
      const hd = long ? 1.45 : 0.9, h0 = [w[0] + dx * hd, w[1] + dy * hd, w[2] + dz * hd], ax = Math.atan2(dx, -dy);
      tr(t, h0[0], h0[1], h0[2]); mul(B, t, H); rotZ(rm, ax); mul(H, rm, H); rotX(rm, -Math.asin(cl(dz, -1, 1))); mul(H, rm, H);
      if (open) { d.loft(H, [[0, 1.5, 0, 0, -1, 0, 0.6, 0.6], [0, 0.5, 0, 0, -1, 0, 0.55, 0.8], [0, -0.4, 0, 0, -1, 0, 0.5, 1.0], [0.1, -1.6, 0, 0, -1, 0, 0.36, 0.9]], 8, gl0, { c0: 0.3, c1: 0.4 }); d.sph(H, 0.45, -0.1, -s * 0.85, 0.36, 0.7, 0.36, gl0, 6, 4); }
      else {
        d.sph(H, 0, 0, 0, 1.05, 1.08, 0.92, gl0, 10, 7);
        if (d.k > 0.6) { d.ow = 0.6; for (let i = 0; i < 4; i++) d.sph(H, 0.42 - (i === 3 ? 0.1 : 0), -0.62 + (i === 0 || i === 3 ? 0.08 : 0), (i - 1.5) * 0.43, 0.5, 0.48, 0.27, gl0, 6, 4); d.sph(H, 0.78, 0.18, -s * 0.52, 0.42, 0.66, 0.36, gl0, 7, 5); d.ow = 1; }
      }
      return h0;
    };
    const arm = (s, a, bend, spread, open) => {   // hoek in de schouder, buiging in de elleboog
      const p = shP(s), ca = Math.cos(spread), sa = Math.sin(spread), e = [p[0] + Math.sin(a) * A1 * ca, p[1] - Math.cos(a) * A1 * ca, p[2] + s * sa * A1], b = a + bend, o2 = spread * 0.3 - 0.2 * Math.min(1, bend);
      const w = [e[0] + Math.sin(b) * A2 * Math.cos(o2), e[1] - Math.cos(b) * A2 * Math.cos(o2), e[2] + s * Math.sin(o2) * A2]; return armPt(s, e, w, open);
    };
    const armTo = (s, g, pole, k, open) => {   // hand precies naar punt g (in romp-maten); de elleboog wijst naar 'pole'
      const p = shP(s), a1 = A1 * (k || 1), hd = long ? 1.45 : 0.9, a2 = A2 * (k || 1) + hd; let x = g[0] - p[0], y = g[1] - p[1], z = g[2] - p[2], D = Math.hypot(x, y, z) || 1e-3; const m = Math.min(D, a1 + a2 - 0.05); x /= D; y /= D; z /= D; D = Math.max(m, Math.abs(a1 - a2) + 0.05);
      const u = cl((D * D + a1 * a1 - a2 * a2) / (2 * D), -a1, a1), h = Math.sqrt(Math.max(0, a1 * a1 - u * u)), P0 = pole || [-0.3, -1, s * 0.5], dd = P0[0] * x + P0[1] * y + P0[2] * z; let nx = P0[0] - x * dd, ny = P0[1] - y * dd, nz = P0[2] - z * dd; const nl = Math.hypot(nx, ny, nz) || 1;
      const e = [p[0] + x * u + nx / nl * h, p[1] + y * u + ny / nl * h, p[2] + z * u + nz / nl * h], hx0 = [p[0] + x * D, p[1] + y * D, p[2] + z * D], fx = hx0[0] - e[0], fy = hx0[1] - e[1], fz = hx0[2] - e[2], f = 1 - hd / (Math.hypot(fx, fy, fz) || 1);
      return armPt(s, e, [e[0] + fx * f, e[1] + fy * f, e[2] + fz * f], open);
    };
    const spr0 = 0.2 + 0.08 * idle + breathe * 0.015 + Math.max(0, fat) * 0.09;
    let ar, al, bR, bL, spr = spr0, doneR = false, doneL = false;
    if (o.arms) { ar = o.arms.r; al = o.arms.l; const bd = (a) => (a > 1.3 ? 0.08 : a > 0.6 ? 0.9 : a < 0 ? 0.25 : 0.55); bR = bd(ar); bL = bd(al); if (o.angry && !kick && !o.gun && !o.ks) { if (ar < 0.6) { ar = 0.75; bR = 1.75; } if (al < 0.6) { al = 0.75; bL = 1.75; } spr = 0.12; } }
    else { const sA = (0.68 + 0.5 * run) * amp; ar = Math.sin(ph) * sA + 0.02; al = -Math.sin(ph) * sA + 0.02; bR = 0.28 + run * 1.25 * amp + Math.max(0, ar) * 0.4; bL = 0.28 + run * 1.25 * amp + Math.max(0, al) * 0.4; }
    if (air && !o.gun) { ar = 2.3; al = 2.0; bR = bL = 0.35; spr = 0.55; }
    if (o.reach) {   // beide handen aan de enkels van het slachtoffer
      const w = o.reach, k2 = PS * PS, dx = w[0] - B[3], dy = w[1] - B[7], dz = w[2] - B[11], g = [(B[0] * dx + B[4] * dy + B[8] * dz) / k2, (B[1] * dx + B[5] * dy + B[9] * dz) / k2, (B[2] * dx + B[6] * dy + B[10] * dz) / k2];
      for (let s = -1; s <= 1; s += 2) armTo(s, [g[0], g[1], g[2] + s * 0.9], null, 1.55); doneR = doneL = true;
    } else if (o.bars) { if (!o.gun) { armTo(-1, [o.bars[0], o.bars[1], -o.bars[2]]); doneR = true; } if (!o.bord) { const k = o.wave || 0, b = o.bars; if (k > 0) { const m = sm(k), zw = Math.sin(T * 9) * 1.5 * m; armTo(1, [mix3(b[0], 3.2, m), mix3(b[1], 19.6, m) - Math.abs(zw) * 0.15, mix3(b[2], 5.6, m) + zw + Math.sin(m * PI) * 1.2], [-0.2, -0.6, 1], 1, k > 0.35); } else armTo(1, b); doneL = true; } }
    const mond = [3.75 * (hood ? 1 : 0.97), 15.0, -0.35];
    if (o.sm > 0) {   // hand naar de mond
      const k = sm(o.sm), g = [mix3(1.4, mond[0] + 1.3, k), mix3(9.2, mond[1] - 0.55, k), mix3(-3.2, -1.0, k)]; armTo(-1, g, [-0.1, -0.8, -0.9]); doneR = true;
      if (k > 0.25) { tr(t, g[0] + (mond[0] - g[0]) * 0.35, g[1] + 0.75, g[2] + 0.45); mul(B, t, G); rook(d, G, o.smK, o.fire, id, hi, K); }
    }
    if (o.pils != null) {   // [NIEUW] Smitje: vol vaasje in de rechtervuist voor zijn borst (o.pils 0..1 = naar de mond), linkerhand zichtbaar in zijn broekzak
      const k = sm(o.pils), h = armTo(-1, [mix3(frontX(10.4) + 1.7, mond[0] + 2.0, k), mix3(10.5, mond[1] - 1.1, k), mix3(-3.5, -1.3, k)], [-0.2, -0.7, -0.9]); doneR = true;
      tr(t, h[0] + 0.75, h[1] + 0.25, h[2] + 0.15); mul(B, t, G); rotZ(rm, -lean + 0.75 * k); mul(G, rm, G); d.ow = 0.7;
      d.tube(G, 0, 0, -1.9, -1.45, 0.86, 0.86, 0.88, 0.88, K('#fff3cf'), null, 12, false, true); d.tube(G, 0, 0, -1.45, 2.0, 0.88, 0.88, 1.16, 1.16, K('#f5a81c'), null, 12, false, false); d.tube(G, 0, 0, 2.0, 2.75, 1.2, 1.2, 1.26, 1.26, K('#fffaf0'), null, 12, false, false); d.sph(G, 0, 2.7, 0, 1.24, 0.5, 1.24, K('#fffaf0'), 12, 5); d.ow = 1;
      const zz = rbAt(6.4) + 0.35, br0 = K(q.pants); armTo(1, [0.5, 5.35, zz], [-0.9, 0, 0.8]); doneL = true;
      d.loft(B, [[0.5, 3.0, zz - 0.5, 0, 1, 0, 1.0, 0.7], [0.5, 4.2, zz - 0.15, 0, 1, 0, 1.35, 1.15], [0.5, 5.35, zz, 0, 1, 0, 1.42, 1.22]], 12, br0, { c0: 0.4 }); d.ow = 0.5; d.loft(B, [[0.5, 5.2, zz, 0, 1, 0, 1.5, 1.3], [0.5, 5.6, zz, 0, 1, 0, 1.5, 1.3]], 12, mixc(br0, WHITE, 0.16)); d.ow = 1;
    }
    if (o.gun && !(o.sm > 0)) { wapen(d, o, B, ar, K, armTo, arm, hi, id, doneL); doneR = true; if (o.gun === 'shotgun' || o.gun === 'rpg' || o.twee) doneL = true; }
    if (o.bord) { const h = armTo(1, [3.6, 13.2, 4.6], [0, -1, 0.6]); doneL = true; const zw = Math.sin(T * 2.3 + id) * 0.07; tr(t, h[0], h[1], h[2]); mul(B, t, G); rotX(rm, 0.1 + zw); mul(G, rm, G); d.ow = 0.6; d.tube(G, 0, 0, -2.2, 6.5, 0.2, 0.2, 0.2, 0.2, K('#a5824a'), null, 6, true, true); tr(t, 0.15, 8.6, 0); mul(G, t, E); d.ow = 1; d.box(E, 0.14, 2.35, 5.0, K('#fbf8ee'), R.faces.bord, true); rotY(rm, PI); mul(E, rm, E); d.ow = 0; tr(t, 0.02, 0, 0); mul(E, t, E); d.box(E, 0.14, 2.35, 5.0, K('#fbf8ee'), R.faces.bord, true); d.ow = 1; }
    if (o.vast && !doneR && !doneL && !o.arms && !sc && !o.angry) {   // [NIEUW] studenten en geleerden: stapel boeken tegen de borst of een opengeklapte laptop
      const bk = (x, y, z, X, Y, Z, c, a, b) => { tr(t, x, y, z); mul(B, t, E); if (b) { rotY(rm, b); mul(E, rm, E); } if (a) { rotZ(rm, a); mul(E, rm, E); } d.box(E, X, Y, Z, typeof c === 'string' ? K(c) : c); }, fx = frontX(9.6) + Math.max(0, belly) * 0.4;
      if (o.vast === 'laptop') { armTo(1, [fx + 1.9, 8.9, 2.1]); armTo(-1, [fx + 1.9, 9.1 + Math.sin(T * 9 + id) * 0.18, -2.1]); d.ow = 0.7; bk(fx + 2.0, 9.55, 0, 1.5, 0.16, 2.3, '#c9ced8'); bk(fx + 3.7, 11.0, 0, 0.14, 1.55, 2.3, '#aab0bc', -0.28); d.ow = 0; bk(fx + 3.5, 11.0, 0, 0.08, 1.3, 2.05, '#7fe0ff', -0.28); d.ow = 1; doneR = doneL = true; }
      else { armTo(1, [fx + 1.5, 7.6, 0.9], [0, -0.6, 1]); doneL = true; d.ow = 0.7; [['#c8402c', 0, 0.08], ['#2f6fb8', 1.05, -0.1], ['#e0a83a', 2.1, 0.05]].forEach((c, i) => { bk(fx + 1.15, 8.8 + c[1], 0.7, 1.25 - i * 0.08, 0.46, 2.0 - i * 0.12, c[0], 0, c[2]); if (hi) { d.ow = 0; bk(fx + 1.22, 8.8 + c[1], 0.7, 1.25 - i * 0.08, 0.3, 2.06 - i * 0.12, '#f6f1e0', 0, c[2]); d.ow = 0.7; } }); d.ow = 1; }
    }
    if (!doneR) arm(-1, ar, bR, spr, sc || o.open); if (!doneL) arm(1, al, bL, spr, sc || o.wave);

    /* ---- kleding en spullen op het lijf ---- */
    if (has('toga') || has('labjas')) {   // [NIEUW] wijd gewaad of witte jas over de benen
      const lab = has('labjas'), y0 = lab ? 3.6 : 1.5, zw = Math.sin(ph * 2) * 0.12 * amp, w = 3.0 + 0.5 * amp + Math.max(0, fat) * 0.4; d.loft(B, [[0.05 + zw, y0, 0, 0, 1, 0, w * (lab ? 0.9 : 1.02), w * 1.06], [0.1, 6.4, 0, 0, 1, 0, frontX(6.6) + 0.35, rbAt(6.6) + 0.4], [mix3(0.22, 0, 0.5) + belly * 0.35, 9.6, 0, 0, 1, 0, frontX(9.6) + 0.16, rbAt(9.6) + 0.24]], 14, shirt, { c0: 0.04, c1: 0.1 });
      if (lab) { d.ow = 0; plaat(6.8, 12.9, () => 0.1, K('#8d8896'), 0.3); d.ow = 1; }
    }
    if (has('jurk')) {   // [NIEUW] jurk tot over de knie
      const zw = Math.sin(ph * 2) * 0.14 * amp, w = 2.55 + 0.55 * amp + Math.max(0, fat) * 0.35; d.loft(B, [[0.05 + zw, 4.0, 0, 0, 1, 0, w, w * 1.08], [0.1, 6.6, 0, 0, 1, 0, frontX(6.6) + 0.32, rbAt(6.6) + 0.42], [0.11 + belly * 0.35, 9.6, 0, 0, 1, 0, frontX(9.6) + 0.12, rbAt(9.6) + 0.18]], 14, shirt, { c0: 0.04, c1: 0.1 });
    }
    if (has('boa')) { const sg = hi ? 7 : 5, c = K(q.kwast || '#ff6aa8'), n = hi ? 13 : ver ? 5 : 7; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; d.sph(B, 0.1 + Math.cos(a) * 2.45, 11.9 + Math.sin(i * 2.3) * 0.14, Math.sin(a) * 2.65, hi ? 0.92 : 1.3, 0.8, hi ? 0.92 : 1.3, i % 2 ? c : mulc(c, 0.88), sg, 4); } for (let i = 0; i < (hi ? 5 : 3); i++) d.sph(B, 2.75 + belly * 0.6 + i * 0.08, 11.1 - i * (hi ? 0.8 : 1.2), 1.2 + i * 0.08, 0.8, 0.74, 0.8, i % 2 ? c : mulc(c, 0.88), sg, 4); }
    if (has('bef')) { const c = K('#f8f5ea'); d.ow = 0.6; for (let s = -1; s <= 1; s += 2) plaat(10.6, 13.2, (k) => mix3(0.62, 0.4, k), c, 0.2, s * 0.55); d.ow = 1; }
    if (has('apron')) { const w = K('#f4efe4'); d.ow = 0.8; plaat(6.0, 11.6, (k) => mix3(2.55 * fk + belly * 0.25, 1.35, sm(k)), w, 0.12); d.ow = 0;
      if (hi) { [[8.4, 1.0, 0.42], [9.3, -0.9, 0.3], [7.5, -1.1, 0.35], [7.9, 0.1, 0.2]].forEach((p, i) => { tr(t, xAt(p[0], p[1]) + 0.22, p[0], p[1]); mul(B, t, E); d.sph(E, 0, 0, 0, 0.1, p[2], p[2] * 1.2, K(i % 2 ? '#c8402c' : '#d99a3a'), 7, 4); }); }
      d.ow = 1; for (let s = -1; s <= 1; s += 2) d.loft(B, [[xAt(11.5, 1.1) + 0.05, 11.5, s * 1.15, 0, 1, 0, 0.14, 0.2], [0.9, 13.5, s * 1.35, -0.6, 1, 0, 0.14, 0.2]], 5, w); }
    if (has('kraag')) { const c = mulc(shirt, 1.04); d.ow = 0.6; for (let s = -1; s <= 1; s += 2) d.loft(B, [[1.15, 13.9, s * 1.15, 0.5, -0.8, -s * 0.2, 0.2, 0.75], [xAt(12.9, 0.8) + 0.12, 12.85, s * 0.85, 0.3, -1, 0, 0.14, 0.5]], 7, c); d.ow = 0; if (hi) for (const y of [8.2, 9.6, 11.0, 12.2]) d.sph(B, xAt(y, 0) + 0.05, y, 0, 0.09, 0.15, 0.15, mulc(shirt, 0.72), 6, 4); d.ow = 1; }
    if (has('bretels')) { const c = K('#26305a'); d.ow = 0.5; for (let s = -1; s <= 1; s += 2) { plaat(6.6, 12.6, () => 0.36, c, 0.1, s * 1.75 * fk); d.loft(B, [[xAt(12.5, 1.6) + 0.1, 12.5, s * 1.75 * fk, -0.3, 1, 0, 0.14, 0.36], [0, 13.45, s * 1.8 * fk, -1, 0.1, 0, 0.14, 0.36], [-1.7, 12.6, s * 1.6 * fk, -0.3, -1, 0, 0.14, 0.36]], 6, c); } d.ow = 1; }
    if (has('col')) { d.ow = 0.8; d.loft(B, [[-0.15, 13.2, 0, 0.05, 1, 0, 1.75, 1.95], [-0.05, 14.1, 0, 0.05, 1, 0, 1.6, 1.75], [0, 14.75, 0, 0.05, 1, 0, 1.68, 1.8]], 12, rib, { c1: 0.15 }); d.ow = 1; }
    if (has('trainingspak')) { const w = K('#f4f2ea'), p = K('#e0508a'); d.ow = 0; d.loft(B, [9.7, 10.9].map((y) => [mix3(0.22, 0, 0.5) + belly * 0.35, y, 0, 0, 1, 0, frontX(y) + 0.03, rbAt(y) + 0.13]), 16, p, { sq: 2.2 }); d.loft(B, [10.9, 11.3].map((y) => [0.08 + belly * 0.3, y, 0, 0, 1, 0, frontX(y) + 0.04, rbAt(y) + 0.14]), 16, w, { sq: 2.2 }); plaat(6.6, 12.9, () => 0.12, w, 0.17); d.ow = 0.7; d.loft(B, [[-0.15, 13.0, 0, 0.05, 1, 0, 1.75, 2.0], [-0.1, 14.2, 0, 0.1, 1, 0, 1.75, 1.9]], 12, p, { c1: 0.1 }); d.ow = 1; }
    if (q.band) { d.ow = 0; const z = [[7.0, 7.7], [7.7, 8.4], [8.4, 9.1]]; z.forEach((y, i) => d.loft(B, y.map((h) => { let j = 0; while (j < TOR.length - 2 && h > TOR[j + 1][1]) j++; const p = TOR[j], u = TOR[j + 1], k = (h - p[1]) / (u[1] - p[1]); return [mix3(p[0], u[0], k), h, 0, 0, 1, 0, mix3(p[6], u[6], k) + 0.08, mix3(p[7], u[7], k) + 0.08]; }), ver ? 9 : 18, K(q.band[i]), { sq: 2.2 })); d.ow = 1; }   // [NIEUW] banen om een ijshockeyshirt
    if (has('tie')) { const c = K('#b02030'); d.ow = 0.6; plaat(9.2, 12.9, (k) => (k < 0.25 ? mix3(0.2, 0.62, k * 4) : mix3(0.62, 0.34, (k - 0.25) / 0.75)), c, 0.16); tr(t, xAt(13.2, 0) + 0.2, 13.2, 0); mul(B, t, E); d.box(E, 0.24, 0.32, 0.42, c); d.ow = 1; }
    if (has('bow')) { const c = K('#b02030'); d.ow = 0.6; for (let s = -1; s <= 1; s += 2) d.loft(B, [[xAt(13.3, 0) + 0.35, 13.35, s * 0.15, 0, 0, s, 0.2, 0.22], [xAt(13.3, 0) + 0.3, 13.4, s * 1.2, 0, 0, s, 0.25, 0.75]], 8, c, { up: [0, 1, 0], c1: 0.15 }); d.sph(B, xAt(13.3, 0) + 0.42, 13.35, 0, 0.3, 0.36, 0.32, c, 6, 4); d.ow = 1; }
    if (has('badge')) { const g = K('#f2c530'); d.ow = 0.5; d.gl = 0.8; tr(t, xAt(11.4, 1.35) + 0.12, 11.4, 1.35); mul(B, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.tube(E, 0, 0, -0.1, 0.16, 0.62, 0.62, 0.5, 0.5, g, null, 6, true, false); d.gl = 0; d.ow = 1;
      if (hi) { d.ow = 0; [[9.4, 0.1], [10.6, 0.1], [11.8, 0.1]].forEach((p) => d.sph(B, xAt(p[0], 0) + 0.06, p[0], 0, 0.1, 0.17, 0.17, g, 6, 4)); d.ow = 1; }
      // koppelriem met portofoon
      d.ow = 0.6; for (let s = -1; s <= 1; s += 2) { tr(t, 0.7, 6.3, s * 3.1 * fk); mul(B, t, E); d.box(E, 0.7, 0.75, 0.3, dark); } d.ow = 1; }
    if (has('stripe')) { d.ow = 0; const w = K('#eef1f2'); d.loft(B, [10.0, 10.75].map((y) => [mix3(0.22, 0, 0.5) + belly * 0.35, y, 0, 0, 1, 0, frontX(y) + 0.02, rbAt(y) + 0.12]), 16, w, { sq: 2.2 }); d.ow = 1; }
    if (q.logo && R.faces) {   // opdruk: ligt als inkt op de stof en volgt de bolling van de borst (zelfde kleur en licht als het shirt, alleen de letters zijn zwart)
      const G0 = R.faces.logo, F = [G0[0] + 0.012, G0[1] + 0.008, G0[2] - 0.012, G0[3] - 0.008], nu = hi ? 8 : 4, nv = hi ? 3 : 2, w = 1.72, y0 = 10.1, y1 = 11.9, V = (i, j) => { const z = w - 2 * w * i / nu, y = y0 + (y1 - y0) * j / nv, x = xAt(y, z) + 0.05, a = -(xAt(y + 0.15, z) - xAt(y - 0.15, z)) / 0.3, b = -(xAt(y, z + 0.15) - xAt(y, z - 0.15)) / 0.3, l = Math.hypot(1, a, b);
        return [B[0] * x + B[1] * y + B[2] * z + B[3], B[4] * x + B[5] * y + B[6] * z + B[7], B[8] * x + B[9] * y + B[10] * z + B[11], (B[0] + B[1] * a + B[2] * b) / l, (B[4] + B[5] * a + B[6] * b) / l, (B[8] + B[9] * a + B[10] * b) / l, F[0] + (F[2] - F[0]) * i / nu, F[1] + (F[3] - F[1]) * j / nv]; };
      const p = (v) => d.vert(v[0], v[1], v[2], v[3] / PS, v[4] / PS, v[5] / PS, shirt, 1, v[6], v[7]); d.ow = 0; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), e = V(i, j + 1); p(a); p(b); p(c); p(a); p(c); p(e); } d.ow = 1;
    }
    if (hood || q.hoodie) {
      const strg = K('#efe9dc'); d.ow = 0;
      if (hi) for (let s = -1; s <= 1; s += 2) { const sx = 0.12 * Math.sin(ph * 2 + s) * amp; d.loft(B, [[2.35, 14.0, s * 0.95, 0.1, -1, 0, 0.13, 0.13], [frontX(12.8) + 0.45, 12.9, s * 0.98, 0.2, -1, 0, 0.13, 0.13], [frontX(11.6) + 0.18 + sx, 11.7, s * 0.95, 0.1, -1, 0, 0.13, 0.13]], 6, strg, { c0: 0.05, c1: 0.05 }); d.sph(B, frontX(11.5) + 0.18 + sx, 11.45, s * 0.95, 0.2, 0.32, 0.2, '#b9b2c4', 6, 4); }
      d.ow = 1;
      if (!hood) { d.loft(B, [[-0.35, 12.9, 0, 0, 1, 0, 2.15, 2.75], [-0.35, 13.7, 0, 0.05, 1, 0, 2.45, 2.85], [-0.4, 14.4, 0, 0.1, 1, 0, 2.0, 2.3]], 14, shirt); d.sph(B, -2.4, 13.2, 0, 1.5, 1.7, 2.4, shirt, 10, 6); }
    }
    if (has('chain')) {
      const gold = K('#f2b91e'), cp = [], n = hi ? 18 : 10; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, f = Math.cos(a); cp.push(0.05 + (f > 0 ? 2.75 : 2.7) * f, 13.35 - (f > 0 ? 2.3 * Math.pow(f, 2.2) : 0), (hoodie ? 2.72 : 2.1) * Math.sin(a) * (f > 0 ? 1 - 0.35 * f : 1)); }
      for (let i = 0; i < n; i++) { if (cp[i * 3] > 0.8) cp[i * 3] = xAt(cp[i * 3 + 1], cp[i * 3 + 2]) + 0.22; else if (!hoodie) cp[i * 3] *= 0.7; }
      d.ow = 0.5; d.gl = 1; d.loop(B, cp, 0.24, gold, 6);
      tr(t, frontX(10.5) + 0.36, 10.55, 0); mul(B, t, E); rotZ(rm, -PI / 2 + 0.06); mul(E, rm, E); d.tube(E, 0, 0, -0.16, 0.16, 0.78, 0.78, 0.78, 0.78, gold, null, 12, true, true); d.gl = 0; d.ow = 1;
    }

    /* ---- hoofd: knikt mee en kijkt rechtuit ---- */
    tr(t, 0, 14.2, 0); mul(B, t, C); rotY(rm, -tw * 0.8 - (still ? 0 : (o.turn || 0) * 0.25)); mul(C, rm, C); rotZ(rm, (o.dead ? (o.rug ? -0.3 : o.nek || 0.35) * o.dead : R.camTP ? 0 : 0.17) - lean * 0.75 + (o.knik || 0) + Math.sin(ph * 2) * 0.035 * amp + breathe * 0.012); mul(C, rm, C); tr(t, 0, -14.2, 0); mul(C, t, C);
    const jw = v.kaak, helm = has('helm'), me = has('stripe') && has('cap');
    d.loft(C, ver ? [[0.4, 14.3, 0, 0, 1, 0, 2.0 * jw, 2.0 * jw], [0.4, 16.0, 0, 0, 1, 0, 2.6, 2.55], [0.1, 18.8, 0, 0, 1, 0, 2.3, 2.3]] : [[0.3, 14.15, 0, 0, 1, 0, 1.75 * jw, 1.75 * jw], [0.46, 14.9, 0, 0, 1, 0, 2.38 * mix3(1, jw, 0.6), 2.34 * jw], [0.4, 16.0, 0, 0, 1, 0, 2.55, 2.52 * mix3(1, jw, 0.5)], [0.3, 17.3, 0, 0, 1, 0, 2.6, 2.55], [0.15, 18.6, 0, 0, 1, 0, 2.35, 2.35], [0, 19.6, 0, 0, 1, 0, 1.6, 1.7]], 16, skinH, { c0: 0.75, c1: 0.5 });
    d.ow = 0.6; d.sph(C, 1.62, 14.7, 0, 1.15, 0.8 * v.kin, 1.3 * jw, has('beard') ? hair : skinH, 12, 7);
    if (fat > 1) d.sph(C, 0.9, 13.9, 0, 1.9, 0.85, 1.9, skinH, 12, 6);   // onderkin
    d.ow = 1;
    if (hood && !helm) {
      d.loft(B, [[-0.35, 12.9, 0, 0, 1, 0, 2.15, 2.75], [-0.35, 13.7, 0, 0.05, 1, 0, 2.55, 2.95], [-0.3, 14.6, 0, 0.1, 1, 0, 2.35, 2.6], [-0.2, 15.3, 0, 0.1, 1, 0, 1.9, 2.1]], 16, shirt);
      // kap: open aan de voorkant, met een punt die naar achteren zakt
      const hb = Math.abs(Math.sin(ph)) * 0.15 * amp;
      d.loft(C, [[2.05, 17.05, 0, -1, 0.04, 0, 3.0, 2.62], [1.3, 17.15, 0, -1, 0.04, 0, 3.4, 3.02], [0.1, 17.25, 0, -1, 0.02, 0, 3.68, 3.3], [-1.3, 17.2 + hb, 0, -1, -0.1, 0, 3.5, 3.15], [-2.6, 16.9 + hb, 0, -1, -0.3, 0, 2.7, 2.5], [-3.5, 16.45 + hb, 0, -1, -0.45, 0, 1.55, 1.5]], 18, shirt, { c1: 0.75, sq: 2.1 });
      const rp = [], n = hi ? 20 : 12; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; rp.push(2.0 + 0.22 * Math.cos(a), 17.05 + 3.05 * Math.cos(a), 2.66 * Math.sin(a)); }
      d.ow = 0.7; d.loop(C, rp, 0.52, rib, 7); d.ow = 1; if (q.held) haar(d, q, hair, has, hi, amp, ph);
    } else {
      if (!helm && !me) { d.ow = 0.8; if (!ver) for (let s = -1; s <= 1; s += 2) { d.sph(C, -0.05, 16.75, s * 2.62, 0.62, 0.92, 0.36, skinH, 8, 5); if (hi) d.sph(C, 0.08, 16.7, s * 2.86, 0.34, 0.55, 0.16, mulc(skinH, 0.8), 6, 4); } d.ow = 1; haar(d, q, hair, has, hi, amp, ph); }
      hoed(d, q, K, has, hi, helm, me);
    }

    /* ---- gezicht ---- */
    const bt = (T * 0.31 + id * 0.37) % 1, blink = o.dead > 0.9 || (!ang && !sc && bt > 0.965) ? 1 : 0, look = idle * Math.sin(T * 0.7 + id) * 0.18, zonne = has('shades'), bril = has('glasses') || has('bril');
    if (!helm) for (let s = -1; s <= 1; s += 2) {
      const z = s * 0.93, ex = 2.5, ey = 17.35;
      if (zonne) { d.ow = 0.7; d.gl = 1; d.loft(C, [[2.95, ey + 0.05, z * 1.12 - 0.92, 0, 0, 1, 0.42, 0.72], [3.05, ey, z * 1.12, 0, 0, 1, 0.46, 0.95], [2.85, ey + 0.08, z * 1.12 + 0.92, 0, 0, 1, 0.42, 0.7]], 10, dark, { up: [0, 1, 0], c0: 0.15, c1: 0.15, sq: 3 }); d.gl = 0; if (hi) { d.ow = 0; tr(t, 3.5, ey + 0.2, z * 1.12 - 0.2); mul(C, t, E); rotX(rm, 0.5); mul(E, rm, E); d.box(E, 0.03, 0.5, 0.1, '#8fa6c8'); } d.ow = 0.6; tr(t, 1.3, ey + 0.35, s * 2.45); mul(C, t, E); d.box(E, 1.4, 0.14, 0.1, dark); d.ow = 1; continue; }
      if (ver) { d.ow = 0; d.sph(C, ex, ey, z, 0.72, 1.0, 0.95, '#fdfaf2', 12, 6); tr(t, ex + 0.7, ey - 0.1, z - s * 0.24); mul(C, t, E); d.box(E, 0.06, 0.3, 0.28, '#0e0b12'); tr(t, ex + 0.4, ey + (ang ? 0.9 : 1.2), z); mul(C, t, E); d.box(E, 0.3, 0.2, 0.9, hair); continue; }
      const kl = v.oog; d.ow = 0.62; d.gl = 0; d.sph(C, ex, ey, z, 0.72, 1.02 * kl, 0.95, '#fdfaf2', 12, 8);
      const lid = blink ? -1.2 : ang ? 0.5 : sc ? 1.15 : v.lid;
      d.sph(C, ex + 0.02, ey, z, 0.8, 1.1 * kl, 1.02, fem && !blink ? mixc(skinH, K(q.pants), 0.4) : mulc(skinH, 0.93), 12, blink ? 8 : 4, { lat0: lid });
      if (!blink) { d.ow = 0; d.sph(C, ex + 0.66, ey - (ang ? 0.2 : 0.1), z - s * 0.24 + look, 0.13, sc ? 0.2 : 0.32, sc ? 0.19 : 0.29, '#0e0b12', 8, 5); }
      if (fem && hi) { d.ow = 0; for (let i = 0; i < 3; i++) { tr(t, ex + 0.5 - i * 0.1, ey + (blink ? -0.9 : 0.75) - i * 0.12, z + s * (0.62 + i * 0.22)); mul(C, t, E); rotX(rm, s * (0.5 + i * 0.35)); mul(E, rm, E); d.box(E, 0.07, 0.36, 0.07, '#0e0b12'); } }
      if (bril) { const lp = [], n = hi ? 12 : 8; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; lp.push(3.3 - 0.12 * Math.abs(Math.sin(a)), ey + 1.12 * Math.cos(a), z * 1.12 + 1.02 * Math.sin(a)); } d.ow = 0; d.loop(C, lp, 0.17, dark, 5); tr(t, 1.6, ey + 0.2, s * 2.42); mul(C, t, E); d.box(E, 1.5, 0.13, 0.08, dark); }
      const wb = fem ? 0.6 : v.brauw; d.ow = 0; tr(t, ex + 0.42, ey + (ang ? 0.98 : sc ? 1.75 : 1.38), z * 1.04); mul(C, t, E); rotX(rm, s * (ang ? -0.42 : sc ? 0.3 : -0.14 + v.scheef * s)); mul(E, rm, E);
      d.loft(E, [[0, 0, -0.85, 0, 0, 1, 0.2 * wb, 0.2 * wb], [0.12, 0.08, 0, 0, 0, 1, 0.27 * wb, 0.27 * wb], [0, 0, 0.85, 0, 0, 1, 0.18 * wb, 0.18 * wb]], 7, hair, { c0: 0.15, c1: 0.15, up: [1, 0, 0] });
    }
    d.ow = 0.62; const ns = v.neus * (fem ? 0.82 : 1); if (!helm) d.sph(C, 3.0 + (ns - 1) * 0.4, 16.4, 0, 0.8 * ns, 0.66 * ns, 0.68 * ns, mixc(skinH, [0.95, 0.35, 0.28], v.rood), 10, 7);
    if (has('beard')) { d.ow = 0.8; d.loft(C, [[0.7, 13.2, 0, 0.1, 1, 0, 1.3, 1.5], [0.75, 14.0, 0, 0, 1, 0, 2.2, 2.2], [0.6, 15.2, 0, 0, 1, 0, 2.5, 2.52], [0.2, 16.1, 0, 0, 1, 0, 2.5, 2.62], [-0.1, 16.8, 0, 0, 1, 0, 2.2, 2.6]], 14, hair, { c0: 0.7 }); d.sph(C, 2.85, 15.65, 0, 0.4, 0.3, 1.2, hair, 8, 4); }
    if (has('langebaard')) {   // lange volle baard tot op de borst
      const zw = Math.sin(ph * 2) * 0.12 * amp; d.ow = 0.8;
      d.loft(C, [[2.0 , 10.2, zw, 0.15, 1, 0, 0.35, 0.55], [2.2, 11.3, zw * 0.7, 0.05, 1, 0, 0.95, 1.35], [1.95, 12.8, 0, -0.1, 1, 0, 1.5, 1.95], [1.35, 14.2, 0, -0.15, 1, 0, 1.95, 2.3], [0.75, 15.4, 0, -0.1, 1, 0, 2.35, 2.55], [0.1, 16.5, 0, 0, 1, 0, 2.2, 2.62]], 14, hair, { c0: 0.5, c1: 0.2 });
      for (let s = -1; s <= 1; s += 2) d.loft(C, [[3.0, 15.75, s * 0.1, 0, 0.1, s, 0.36, 0.3], [2.75, 15.45, s * 1.0, -0.3, -0.5, s, 0.36, 0.3], [2.3, 14.7, s * 1.6, -0.2, -1, s * 0.3, 0.16, 0.16]], 7, hair, { up: [1, 0, 0] }); d.ow = 1; }
    const snor = has('stache'), mx = has('beard') ? 0.28 : has('langebaard') ? 0.42 : 0;
    if (snor) { const c = mulc(hair, 0.92), y = 15.62, ty = q.stype || 'thick'; d.ow = 0.55;
      const S1 = (pts, up2) => d.loft(C, pts, 8, c, { up: up2 || [1, 0, 0], c0: 0.12, c1: 0.12 });
      if (ty === 'pencil') S1([[2.6, y - 0.1, -1.35, 0.3, 0.1, 1, 0.1, 0.1], [2.98, y, 0, 0, 0, 1, 0.13, 0.16], [2.6, y - 0.1, 1.35, -0.3, -0.1, 1, 0.1, 0.1]]);
      else if (ty === 'handlebar') S1([[2.3, y + 0.75, -2.1, 0.1, -1, 0.5, 0.12, 0.12], [2.55, y - 0.05, -1.5, 0.3, -0.3, 1, 0.26, 0.25], [3.0, y + 0.05, 0, 0, 0, 1, 0.33, 0.3], [2.55, y - 0.05, 1.5, -0.3, 0.3, 1, 0.26, 0.25], [2.3, y + 0.75, 2.1, -0.1, 1, 0.5, 0.12, 0.12]]);
      else if (ty === 'walrus') S1([[2.25, y - 1.15, -1.55, 0.2, 1, 0.5, 0.36, 0.34], [2.7, y - 0.3, -1.05, 0.2, 0.6, 1, 0.62, 0.42], [3.0, y, 0, 0, 0, 1, 0.6, 0.45], [2.7, y - 0.3, 1.05, -0.2, -0.6, 1, 0.62, 0.42], [2.25, y - 1.15, 1.55, -0.2, -1, 0.5, 0.36, 0.34]]);
      else S1([[2.45, y - 0.3, -1.45, 0.3, 0.3, 1, 0.24, 0.24], [2.85, y, -0.7, 0.1, 0.1, 1, 0.42, 0.36], [2.98, y - 0.02, 0, 0, 0, 1, 0.38, 0.36], [2.85, y, 0.7, -0.1, -0.1, 1, 0.42, 0.36], [2.45, y - 0.3, 1.45, -0.3, -0.3, 1, 0.24, 0.24]]); }
    d.ow = 0;
    if (helm || ver) { d.ow = 1; return A; }
    const my = snor ? 14.72 : 15.0, lip = K(fem ? '#d0304a' : mixc(q.skin, [0.7, 0.25, 0.25], 0.5)), mt = q.mouth | 0;
    const boog = (w, cur, r, c, dy, x) => d.loft(C, [-1, -0.5, 0, 0.5, 1].map((k) => { const z = k * w; return [2.93 + mx + (x || 0) - z * z * 0.32, my + (dy || 0) + k * k * cur, z, -k * 0.6, k * cur, 1, r, r]; }), 6, c, { c0: 0.05, c1: 0.05, up: [1, 0, 0] });
    if (ang || sc || o.praat) { const op = o.praat ? 0.25 + 0.3 * Math.abs(Math.sin(T * 11 + id)) : 0; d.sph(C, 2.62 + mx, my, 0, 0.42, op || (ang ? 0.5 : 0.62), ang ? 1.0 : 0.6, '#3a1014', 10, 6); if (ang) { tr(t, 2.86 + mx, my + 0.2, 0); mul(C, t, E); d.box(E, 0.16, 0.16, 0.72, has('grill') ? K('#f2b91e') : '#fdfaf2'); } else if (op) d.sph(C, 2.85 + mx, my - op * 0.5, 0, 0.2, op * 0.35, 0.4, '#c8485a', 7, 4); }
    else if (has('grill') || (mt === 1 && !hood)) { d.sph(C, 2.58 + mx, my, 0, 0.42, 0.46, 1.12, '#3a1014', 12, 6); tr(t, 2.84 + mx, my + 0.16, 0); mul(C, t, E); d.box(E, 0.14, 0.17, 0.82, has('grill') ? K('#f2b91e') : '#fdfaf2'); }
    else if (mt === 6) { const op = 0.62 + 0.12 * Math.sin(T * 17) * (o.knik ? 1 : 0); d.sph(C, 2.78, my - 0.1, 0, 0.42, op, 1.2, '#3a1014', 12, 7); tr(t, 3.12, my + op * 0.42, 0); mul(C, t, E); d.box(E, 0.14, 0.17, 0.78, '#fdfaf2'); d.sph(C, 3.02, my - op * 0.55, 0, 0.22, 0.2, 0.66, '#d0606a', 8, 4); }   // bulderende lach
    else if (mt === 2 && !hood) { d.sph(C, 2.75 + mx, my, 0, 0.32, 0.42, 0.48, lip, 9, 5); d.sph(C, 2.95 + mx, my, 0, 0.2, 0.24, 0.28, '#3a1014', 8, 4); }
    else if (mt === 5 && !hood || fem) { boog(0.85, 0.16, 0.2, lip, -0.1); boog(0.9, 0.18, 0.07, dark, 0.0, 0.16); }
    else if (mt === 4) boog(0.95, 0.12, 0.12, dark, 0), d.sph(C, 2.6 + mx, my + 0.2, 1.05, 0.18, 0.2, 0.14, dark, 6, 4);
    else { const mp = (z) => [2.93 + mx - z * z * 0.32, my + 0.02 + 0.16 * z + z * z * (mt === 3 ? -0.14 : 0.12), z]; const ps = [-1, -0.5, 0, 0.5, 1].map((k) => mp(k * 0.95 + 0.08)); d.loft(C, ps.map((p, i) => [p[0], p[1], p[2], -(i - 2) * 0.28, 0.08 + (i - 2) * 0.1, 1, i === 0 || i === 4 ? 0.09 : 0.13, 0.13]), 6, dark, { c0: 0.05, c1: 0.05, up: [1, 0, 0] }); }
    d.ow = 1;
    return A;
  }

  /* ---------- kapsels: schalen die schuin over de schedel vallen, plus losse plukken ---------- */
  function haar(d, q, c, has, hi, amp, ph) {
    const st = q.style, hat = has('helmopen') || has('ijshelm') || has('cap') || has('strawhat') || has('paperhat') || has('icehat') || has('baret') || st === 'beanie', v = q.v;
    const schaal = (tilt, lat, rx, ry, rz, x, y) => { tr(t, x || 0, y || 17.35, 0); mul(C, t, V); rotZ(rm, tilt); mul(V, rm, V); d.sph(V, 0, 0, 0, rx, ry, rz, c, 16, 8, { lat0: lat }); };
    const pluk = (x, y, z, dx, dy, dz, r, col) => d.loft(C, [[x, y, z, dx, dy, dz, r, r], [x + dx * 0.55, y + dy * 0.55, z + dz * 0.55, dx, dy, dz, r * 0.75, r * 0.75], [x + dx, y + dy, z + dz, dx, dy + 0.1, dz, r * 0.12, r * 0.12]], 7, col || c, { c0: 0.2, up: Math.abs(dz) > Math.abs(dx) + Math.abs(dy) ? [1, 0, 0] : null });
    if (q.held && (st === 'short' || st === 'hood')) {   // de hoofdpersoon: opgeschoren zijkanten, bovenop voller en opzij gekamd, volle lage haarlijn met losse plukjes
      const kam = q.haarKam || (q.haarKam = mulc(q.hair, 0.86)), lok = (x, y, z, dx, dy, dz, r) => d.loft(C, [[x, y, z, dx, dy, dz, r, r * 0.8], [x + dx * 0.6 + 0.12, y + dy * 0.55, z + dz * 0.4, dx * 0.6, dy, dz, r * 0.72, r * 0.6], [x + dx, y + dy, z + dz, dx * 0.2, dy, dz * 1.4, 0.06, 0.06]], 6, kam, { up: [1, 0, 0], c0: 0.2 });
      if (st === 'hood') {   // onder de capuchon: alleen de voorste lok
        d.ow = 0.5; d.loft(C, [[1.5, 19.15, -1.75, 0.5, 0.35, 1, 0.3, 0.5], [2.05, 19.6, -0.9, 0.3, 0.2, 1, 0.5, 0.62], [2.2, 19.7, 0.1, 0, 0, 1, 0.5, 0.66], [2.0, 19.45, 1.0, -0.4, -0.3, 1, 0.45, 0.62], [1.5, 18.85, 1.85, -0.5, -0.5, 1, 0.2, 0.35]], 9, c, { up: [1, 0, 0], c0: 0.3, c1: 0.3 }); d.ow = 0.4; lok(2.5, 19.35, 0.45, 0.25, -0.55, 0.45, 0.2); lok(2.55, 19.4, -0.1, 0.2, -0.45, 0.4, 0.18); d.ow = 1; return;
      }
      const k1 = q.haarKort || (q.haarKort = mixc(q.skin, q.hair, 0.55)), k2 = q.haarKort2 || (q.haarKort2 = mixc(q.skin, q.hair, 0.28));
      d.ow = 0.4; tr(t, -0.32, 17.3, 0); mul(C, t, V); rotZ(rm, 0.42); mul(V, rm, V); d.sph(V, 0, 0, 0, 2.8, 2.9, 2.82, k1, 18, 5, { lat0: -0.12, lat1: 0.9 }); d.ow = 0; d.sph(V, 0, 0, 0, 2.77, 2.87, 2.79, k2, 18, 2, { lat0: -0.36, lat1: -0.11 });   // opgeschoren, naar onderen steeds korter
      d.ow = 0; for (let k = -1; k <= 1; k += 2) d.loft(C, [[1.25, 19.5, k * 1.75, 0, -1, k * 0.3, 0.34, 0.9], [1.05, 18.5, k * 2.2, 0, -1, k * 0.2, 0.32, 0.9], [0.65, 17.5, k * 2.45, -0.2, -1, 0.05, 0.28, 0.6], [0.45, 16.7, k * 2.5, 0, -1, 0, 0.16, 0.3]], 9, k1, { up: [1, 0, 0], c1: 0.1 });   // slapen en bakkebaard: geen inhammen
      d.ow = 1; tr(t, -0.12, 18.35, 0); mul(C, t, V); rotZ(rm, 0.26); mul(V, rm, V); d.sph(V, 0, 0, 0, 2.72, 2.3, 2.74, c, 20, 8, { lat0: 0.1 }); if (hat) return;
      d.loft(C, [[1.15, 19.35, -2.3, 0.35, 0.5, 1, 0.3, 0.4], [1.75, 20.15, -1.45, 0.25, 0.3, 1, 0.72, 0.8], [2.0, 20.45, -0.4, 0, 0, 1, 0.8, 0.9], [1.95, 20.2, 0.75, -0.1, -0.3, 1, 0.72, 0.85], [1.55, 19.55, 1.8, -0.3, -0.7, 1, 0.5, 0.65], [1.0, 18.95, 2.45, -0.4, -0.9, 0.8, 0.12, 0.2]], 11, c, { up: [1, 0, 0], c0: 0.3, c1: 0.2 });   // voorkant: vol en opzij gekamd
      d.ow = 0; for (let i = 0; i < (hi ? 6 : 3); i++) { const x = 1.9 - i * (hi ? 0.72 : 1.4), L = []; for (let j = 0; j <= 7; j++) { const a = -0.72 + 1.75 * j / 7, X = x / 2.72 - 0.05 * j / 7, w = Math.sqrt(Math.max(0, 1 - X * X)), yy = 2.33 * w * Math.cos(a), k = Math.sin(j / 7 * PI); L.push([X * 2.74, yy, 2.77 * w * Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0.03 + 0.07 * k, 0.03 + 0.09 * k]); } if (i) d.loft(V, L, 5, kam, { up: [1, 0, 0] }); }   // kamstrepen
      d.ow = 0.4; lok(2.5, 19.75, 0.45, 0.3, -0.75, 0.5, 0.24); lok(2.45, 19.7, 0.95, 0.3, -0.6, 0.5, 0.2); d.ow = 1; return;
    }
    if (st === 'bald') { if (hi) { d.ow = 0; d.gl = 1; d.gl = 0; d.ow = 1; } return; }
    if (st === 'comb') {   // kale kop met een rand en drie haren die eroverheen gelegd zijn
      tr(t, -0.15, 17.2, 0); mul(C, t, V); rotZ(rm, 0.42); mul(V, rm, V); d.sph(V, 0, 0, 0, 2.85, 2.7, 2.85, c, 16, 4, { lat0: -0.45, lat1: 0.3 });
      if (!hat) { d.ow = 0.5; for (let i = 0; i < 4; i++) { const x = 1.3 - i * 0.72, L = []; for (let j = 0; j <= 6; j++) { const a = -1.25 + 2.35 * j / 6; L.push([x + 0.12 * Math.sin(j), 17.2 + 3.0 * Math.cos(a) * (1 - 0.05 * i), 2.62 * Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0.2, 0.2]); } d.loft(C, L, 5, c, { up: [1, 0, 0], c0: 0.1, c1: 0.1 }); } d.ow = 1; }
      return;
    }
    if (st === 'krans') {   // kaal van boven, haar langs de zijkanten en achter
      tr(t, -0.2, 17.0, 0); mul(C, t, V); rotZ(rm, 0.45); mul(V, rm, V); d.sph(V, 0, 0, 0, 2.95, 2.75, 3.0, c, 16, 5, { lat0: -0.6, lat1: 0.35 }); return;
    }
    if (st === 'sluik') {   // halflang, ongekamd, met een lok over het voorhoofd
      const zw = Math.sin(ph * 2) * 0.2 * amp; schaal(0.55, -0.05, 2.9, 3.1, 2.9, -0.4);
      d.loft(C, [[-1.2, 18.6, 0, -0.1, -1, 0, 1.8, 2.75], [-1.5, 16.4, 0, -0.05, -1, 0, 1.55, 2.95], [-1.6, 14.0, zw, 0, -1, 0, 1.0, 2.5], [-1.5, 12.7, zw, 0.05, -1, 0, 0.45, 1.6]], 12, c, { c0: 0.5, c1: 0.4 });
      pluk(1.5, 19.7, -1.1, 1.3, -0.9, 1.9, 0.8); pluk(1.2, 19.8, 1.1, 1.0, -1.7, 1.1, 0.7);
      for (let s = -1; s <= 1; s += 2) { pluk(0.5, 18.2, s * 2.4, 0.3, -2.6 - s * 0.5, s * 0.5, 0.7); if (hi) pluk(-0.8, 17.6, s * 2.6, -0.3, -3.6 + s * 0.4, s * 0.8, 0.8); }
      if (hi) { pluk(-1.2, 20.0, 0.6, -1.3, 0.9, 0.5, 0.6); pluk(-0.3, 20.2, -0.9, -0.6, 1.0, -0.8, 0.55); } return;
    }
    if (st === 'matje') {   // kort van boven, lang van achteren
      const zw = Math.sin(ph * 2) * 0.2 * amp, jong = q.maat < 1; if (jong) { schaal(0.3, 0.06, 2.95, 3.15, 2.9, -0.1, 17.6); for (let i = 0; i < 5; i++) pluk(1.9, 19.6 - Math.abs(i - 2) * 0.25, (i - 2) * 0.85, 1.0, -1.15 - (i % 2) * 0.3, 0.25, 0.62); } else schaal(0.62, -0.02, 2.85, 3.0, 2.82, -0.42);   // jong: volle voorkant met een pony
      if (hi) for (let i = 0; i < 5; i++) pluk(1.3 - i * 0.6, 19.7 + 0.12 * i, (i % 2 ? 0.7 : -0.7), 0.35, 1.2, (i % 2 ? 0.35 : -0.35), 0.62);
      d.loft(C, [[-1.7, 17.6, 0, -0.1, -1, 0, 1.35, 2.5], [-2.1, 15.4, 0, -0.1, -1, 0, 1.1, 2.55], [-2.5, 13.2, zw, -0.15, -1, 0, 0.9, 2.4], [-2.9, 11.4, zw * 1.4, -0.15, -1, 0, 0.35, 1.7]], 12, c, { c0: 0.5, c1: 0.4 }); return;
    }
    if (st === 'beanie') { schaal(0.5, -0.05, 2.75, 2.75, 2.78); return; }
    if (st === 'afro') { if (hat) schaal(0.5, -0.12, 2.9, 2.9, 3.0, -0.35, 17.4); else d.sph(C, -0.75, 18.5, 0, 3.55, 3.35, 3.95, c, 16, 10); if (hat) for (let s = -1; s <= 1; s += 2) d.sph(C, -0.8, 17.0, s * 2.9, 1.5, 1.4, 1.1, c, 9, 6); return; }
    schaal(0.6, st === 'short' ? 0 : -0.1, 2.82, 3.0, 2.8, -0.42);
    if (st === 'short' && !hat) { d.sph(C, 0.35, 19.95, 0.5 * v.kant, 1.35, 0.65, 1.6, c, 10, 5); if (hi) pluk(-1.7, 19.6, 0.4 * v.kant, -1.0, 0.75, 0.2, 0.5); }
    if (st === 'wild') { const n = hi ? 11 : 6; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + 0.2, r = 1 + 0.25 * Math.sin(i * 2.7), bk = Math.cos(a) > 0.55 ? 0.45 : 1; pluk(Math.cos(a) * 1.7 - 0.2, 18.9 - (Math.cos(a) > 0 ? -0.3 : 0.5), Math.sin(a) * 1.9, Math.cos(a) * 1.9 * r * bk, (hat ? -0.3 : 1.25) + 0.5 * Math.sin(i * 1.9), Math.sin(a) * 1.9 * r, 1.05); } if (!hat) pluk(0, 19.6, 0, 0.3, 1.9, 0.2, 1.1); }
    if (st === 'long') { const zw = Math.sin(ph * 2) * 0.25 * amp; d.loft(C, [[-1.3, 18.6, 0, -0.1, -1, 0, 1.75, 2.65], [-1.55, 16.6, 0, -0.05, -1, 0, 1.6, 3.05], [-1.7, 14.4, zw * 0.5, 0, -1, 0, 1.35, 3.0], [-1.6 - Math.abs(zw), 12.4, zw, 0.05, -1, 0, 0.95, 2.6]], 14, c, { c0: 0.5, c1: 0.6 }); if (!hat) d.sph(C, 0.8, 19.6, -0.9 * v.kant, 1.4, 0.75, 1.6, c, 10, 5);
      for (let s = -1; s <= 1; s += 2) d.loft(C, [[0.7, 18.6, s * 2.2, 0, -1, 0, 0.75, 0.6], [0.55, 16.4, s * 2.72, 0, -1, 0, 0.7, 0.42], [0.35, 14.3, s * 2.55, 0, -1, 0, 0.45, 0.36]], 8, c, { c0: 0.3, c1: 0.5 }); }
    if (st === 'bun') { d.sph(C, 0.7, 19.6, 0, 1.4, 0.75, 1.9, c, 10, 5); if (!hat) { d.sph(C, -1.5, 20.9, 0, 1.45, 1.35, 1.45, c, 11, 7); d.ow = 0.6; tr(t, -1.35, 20.7, 0); mul(C, t, E); rotX(rm, 0.9); mul(E, rm, E); d.tube(E, 0, 0, -2.5, 2.5, 0.12, 0.12, 0.12, 0.12, '#e8d9b0', null, 5, true, true); d.ow = 1; } }
  }

  const ver0 = (d) => d.k < 0.5;
  /* ---------- hoofddeksels ---------- */
  function hoed(d, q, K, has, hi, helm, me) {
    const fr = (x, y, tilt) => { tr(t, x, y, 0); mul(C, t, V); rotZ(rm, tilt); mul(V, rm, V); return V; }, cap = K(q.cap);
    if (has('helmopen')) {   // jethelm: gezicht vrij, vizier omhoog
      const c = K('#e8e8f0'); d.gl = 1; fr(-0.35, 17.5, 0.62); d.sph(V, 0, 0, 0, 3.45, 3.6, 3.4, c, 18, 10, { lat0: -0.22 }); d.gl = 0; d.ow = 0.7;
      d.loft(C, [[-0.9, 18.2, 0, -0.1, -1, 0, 2.3, 3.2], [-1.2, 16.2, 0, -0.05, -1, 0, 2.0, 3.25], [-1.2, 15.0, 0, 0, -1, 0, 1.6, 2.9]], 14, c, { c1: 0.2 });
      d.gl = 1; d.loft(C, [[1.9, 20.3, -2.5, 0.6, 0, 1, 0.8, 0.2], [2.9, 20.9, 0, 0, 0, 1, 1.0, 0.2], [1.9, 20.3, 2.5, -0.6, 0, 1, 0.8, 0.2]], 10, K('#33415c'), { up: [1, 0.6, 0], c0: 0.1, c1: 0.1, sq: 3 }); d.gl = 0;
      for (let s = -1; s <= 1; s += 2) d.loft(C, [[0.4, 15.7, s * 2.65, 0, -1, 0, 0.2, 0.12], [0.9, 13.9, s * 1.5, 0, -1, -s, 0.2, 0.12]], 5, K('#1b1822')); tr(t, -0.4, 21.0, 0); mul(C, t, E); d.box(E, 1.8, 0.14, 0.42, K('#d8443a')); d.ow = 1; return;
    }
    if (has('ijshelm')) {   // [NIEUW] ijshockeyhelm: ronde schaal, oorkappen en kinriem
      d.gl = 0.8; fr(-0.2, 17.6, 0.4); d.sph(V, 0, 0, 0, 3.4, 3.55, 3.38, cap, 16, 8, { lat0: -0.05 }); d.gl = 0; d.loft(C, [[-1.0, 18.0, 0, -0.1, -1, 0, 2.3, 3.28], [-1.2, 16.2, 0, -0.05, -1, 0, 2.0, 3.25], [-1.1, 15.3, 0, 0, -1, 0, 1.3, 2.75]], 12, cap, { c1: 0.25 });
      d.ow = 0.5; if (!ver0(d)) { tr(t, -0.3, 20.95, 0); mul(C, t, E); d.box(E, 1.7, 0.2, 0.5, K('#fffaf0')); for (let s = -1; s <= 1; s += 2) d.loft(C, [[0.5, 15.9, s * 2.6, 0, -1, 0, 0.2, 0.12], [1.0, 13.9, s * 1.4, 0, -1, -s, 0.2, 0.12]], 5, K('#1b1822')); } d.ow = 1; return;
    }
    if (helm) {   // motorhelm met vizier
      const c = K('#e8e8f0'); d.gl = 1; d.sph(C, 0.1, 17.2, 0, 3.75, 3.9, 3.6, c, 18, 12, { keep: null }); d.gl = 0; d.ow = 0.7;
      d.gl = 1; d.loft(C, [[2.5, 17.5, -2.6, 0.6, 0, 1, 1.25, 0.5], [3.6, 17.45, -1.3, 0.3, 0, 1, 1.4, 0.5], [3.85, 17.45, 0, 0, 0, 1, 1.42, 0.5], [3.6, 17.45, 1.3, -0.3, 0, 1, 1.4, 0.5], [2.5, 17.5, 2.6, -0.6, 0, 1, 1.25, 0.5]], 10, K('#1a2030'), { up: [1, 0, 0], c0: 0.2, c1: 0.2, sq: 2.6 }); d.gl = 0; d.ow = 0; d.sph(C, 3.9, 18.1, -0.9, 0.35, 0.2, 0.75, '#8fb2d8', 8, 4);
      d.ow = 0.7; tr(t, 0, 20.95, 0); mul(C, t, E); d.box(E, 2.2, 0.16, 0.45, K('#d8443a')); d.ow = 1; return;
    }
    if (me) {   // ME-helm met opgeklapt vizier en nekflap
      const c = K('#22304a'); d.gl = 0.7; fr(-0.1, 17.6, 0.28); d.sph(V, 0, 0, 0, 3.35, 3.25, 3.3, c, 16, 8, { lat0: -0.25 }); d.gl = 0; d.loft(C, [[-1.6, 17.6, 0, -0.1, -1, 0, 1.9, 3.0], [-1.7, 14.6, 0, 0, -1, 0, 1.4, 2.9]], 12, K('#161c2c'), { c1: 0.3 });
      d.ow = 0.7; d.gl = 1; d.loft(C, [[1.9, 20.1, -2.6, 0.6, 0, 1, 0.95, 0.28], [3.1, 20.5, 0, 0, 0, 1, 1.15, 0.28], [1.9, 20.1, 2.6, -0.6, 0, 1, 0.95, 0.28]], 10, K('#5b86b4'), { up: [1, 0.4, 0], c0: 0.1, c1: 0.1, sq: 3 }); d.gl = 0; d.ow = 0; d.loft(C, [18.6, 19.05].map((y) => [-0.55, y, 0, 0, 1, 0, 3.35, 3.33]), 16, K('#eef1f2')); d.ow = 1; return;
    }
    if (q.style === 'beanie') { fr(-0.1, 17.7, 0.3); d.sph(V, 0, 0, 0, 2.98, 3.35, 3.0, cap, 16, 8, { lat0: 0.05 }); d.loft(V, [[0, 0.0, 0, 0, 1, 0, 3.05, 3.08], [0, 0.35, 0, 0, 1, 0, 3.22, 3.25], [0, 1.2, 0, 0, 1, 0, 3.12, 3.15]], 16, mixc(cap, WHITE, 0.14), { c0: 0.1, c1: 0.1 }); return; }
    if (has('cap') && has('badge')) {   // politiepet
      const c = K('#1c2a60'); fr(-0.1, 18.6, 0.12); d.loft(V, [[0, 0, 0, 0, 1, 0, 2.78, 2.8], [0, 0.95, 0, 0, 1, 0, 2.85, 2.88]], 16, K('#10131f')); d.loft(V, [[0, 0.95, 0, 0, 1, 0, 2.85, 2.88], [0.1, 1.9, 0, 0.05, 1, 0, 3.75, 3.7], [0.05, 2.35, 0, 0.05, 1, 0, 3.5, 3.45]], 16, c, { c1: 0.35 });
      d.ow = 0.8; d.gl = 0.8; d.loft(V, [[2.2, 0.15, 0, 1, -0.25, 0, 0.16, 2.35], [3.4, -0.2, 0, 1, -0.35, 0, 0.14, 2.0], [4.1, -0.5, 0, 1, -0.4, 0, 0.1, 1.2]], 12, K('#0e0f16'), { c1: 0.2 }); tr(t, 3.3, 1.55, 0); mul(V, t, E); rotZ(rm, -PI / 2 + 0.5); mul(E, rm, E); d.tube(E, 0, 0, -0.1, 0.16, 0.6, 0.6, 0.45, 0.45, K('#f2c530'), null, 6, true, false); d.gl = 0; d.ow = 1;
    } else if (has('cap')) {   // gewone pet
      fr(-0.05, 17.9, 0.12); d.sph(V, 0, 0, 0, 2.95, 2.75, 2.92, cap, 16, 7, { lat0: 0.08 }); d.ow = 0.85; d.loft(V, [[2.2, 0.45, 0, 1, 0.02, 0, 0.2, 2.45], [3.7, 0.38, 0, 1, -0.1, 0, 0.18, 2.25], [4.7, 0.2, 0, 1, -0.2, 0, 0.14, 1.45]], 12, mulc(cap, 0.78), { c1: 0.3 }); if (hi) { d.ow = 0.4; d.sph(V, 0, 2.8, 0, 0.4, 0.22, 0.4, mulc(cap, 0.78), 7, 4); } d.ow = 1;
    }
    if (has('baret')) {   // [NIEUW] vierkante afstudeerhoed met kwastje
      const c = K('#1d1a26'); fr(-0.1, 18.3, 0.1); d.loft(V, [[0, -0.5, 0, 0, 1, 0, 2.95, 2.95], [0, 1.0, 0, 0, 1, 0, 2.85, 2.85], [0, 1.9, 0, 0, 1, 0, 2.4, 2.4]], 14, c, { c1: 0.1 }); tr(t, 0, 2.15, 0); mul(V, t, E); rotY(rm, PI / 4 + 0.12); mul(E, rm, E); d.box(E, 3.5, 0.26, 3.5, c, null, true);
      const g = K(q.kwast || '#ffce3a'), zw = Math.sin((S.time || 0) * 3 + (q.v.neus || 0) * 9) * 0.25; d.ow = 0.5; d.sph(V, 0, 2.55, 0, 0.42, 0.28, 0.42, g, 7, 4); d.loft(V, [[0, 2.55, 0, 0.5, 0, 1, 0.16, 0.16], [2.2, 2.6, 2.7, 0.5, -0.2, 0.6, 0.16, 0.16], [2.6, 1.6, 3.3 + zw * 0.4, 0, -1, 0, 0.16, 0.16], [2.6, 0.3, 3.35 + zw, 0, -1, 0, 0.16, 0.16]], 5, g); d.loft(V, [[2.6, 0.4, 3.35 + zw, 0, -1, 0, 0.26, 0.26], [2.6, -1.3, 3.4 + zw * 1.5, 0, -1, 0, 0.5, 0.5]], 7, g, { c0: 0.1, c1: 0.1 }); d.ow = 1;
    }
    if (has('strawhat')) { const c = K('#e8cc70'); fr(-0.1, 18.7, 0.1); d.loft(V, [[0, -0.1, 0, 0, 1, 0, 5.0, 4.9], [0, 0.12, 0, 0, 1, 0, 5.1, 5.0], [0, 0.4, 0, 0, 1, 0, 3.2, 3.2], [0, 1.9, 0, 0, 1, 0, 2.7, 2.7], [0, 2.5, 0, 0, 1, 0, 2.1, 2.1]], 18, c, { c0: 0.05, c1: 0.25 }); d.ow = 0.6; d.loft(V, [[0, 0.4, 0, 0, 1, 0, 3.24, 3.24], [0, 1.15, 0, 0, 1, 0, 3.02, 3.02]], 16, K('#8a3a30')); d.ow = 1; }
    if (has('paperhat')) { fr(-0.1, 18.7, 0.1); d.loft(V, [[0, 0, 0, 0, 1, 0, 2.75, 2.75], [0, 2.4, 0, 0, 1, 0, 2.95, 2.6]], 16, K('#fafafa'), { c1: 0.15 }); d.ow = 0; d.loft(V, [[0, 0.25, 0, 0, 1, 0, 2.8, 2.8], [0, 0.85, 0, 0, 1, 0, 2.85, 2.78]], 16, K('#d33')); d.ow = 1; }
    if (has('icehat')) {   // omgekeerd ijsje
      fr(-0.1, 18.7, 0.1); d.loft(V, [[0, 0, 0, 0, 1, 0, 3.0, 3.0], [0, 0.45, 0, 0, 1, 0, 3.15, 3.15], [0, 0.9, 0, 0, 1, 0, 2.9, 2.9]], 16, K('#fff6ea'), { c0: 0.1, c1: 0.1 }); d.sph(V, 0, 1.0, 0, 2.7, 2.5, 2.7, K('#f8a8c8'), 16, 6, { lat0: 0 }); d.sph(V, 0.1, 3.7, 0, 0.6, 0.6, 0.6, K('#d8203a'), 9, 6); if (hi) { d.ow = 0; [[1.6, 2.6, 1.1, '#5ba4e6'], [1.9, 2.4, -0.9, '#ffd23f'], [0.3, 3.3, 1.5, '#6ad08a'], [-1.4, 2.7, -1.2, '#5ba4e6'], [2.35, 1.8, 0.3, '#6ad08a']].forEach((p) => d.sph(V, p[0], p[1], p[2], 0.2, 0.2, 0.4, K(p[3]), 5, 3)); d.ow = 1; }
    }
  }

  /* ---------- wat er in de mond gaat; F = frame bij de mond, +x = weg van het gezicht ---------- */
  function rook(d, F0, k, fire, id, hi, K) {
    d.ow = 0.6; const W = (x, y, z, X, Y, Z, c) => { tr(t, x, y, z); mul(F0, t, E); d.box(E, X, Y, Z, K(c)); };
    if (k === 'mic') { d.ow = 0.6; d.tube(F0, 0.5, 0, -2.6, 0.5, 0.34, 0.34, 0.5, 0.5, K('#26232e'), null, 8, true, true); d.sph(F0, 0.5, 1.05, 0, 0.82, 0.82, 0.82, K('#c9ccd4'), 9, 6); }   // [NIEUW] microfoon
    else if (k === 'bier') { d.tube(F0, 0.9, 0, -1.5, 1.2, 0.55, 0.55, 0.72, 0.72, K('#e9a823'), null, 10, false, true); d.tube(F0, 0.9, 0, 1.2, 1.9, 0.74, 0.74, 0.78, 0.78, K('#fffaf0'), null, 10, true, false); }
    else if (k === 'eten') { d.loft(F0, [[0.4, -1.5, 0, 0.2, 1, 0, 0.6, 0.6], [0.6, 0.2, 0, 0.1, 1, 0, 0.72, 0.72]], 9, K('#cfd2d8'), { c0: 0.3 }); d.loft(F0, [[0.6, 0.1, 0, 0.1, 1, 0, 0.66, 0.66], [0.75, 1.7, 0, 0.1, 1, 0, 0.62, 0.62]], 9, K('#dcc565'), { c1: 0.4 }); }
    else if (k === 'klapper') { rotZ(rm, -PI / 2 + 0.45); mul(F0, rm, E); joint(d, E, fire, id, K); }
    else if (k === 'edible') { W(0, 0, 0, 1.0, 0.65, 1.0, '#6b3e22'); W(0, 0.75, 0, 0.8, 0.15, 0.8, '#3fae4a'); }
    else if (k === 'shag') {   // zelfgerolde zware shag met een pluim rook
      W(0.8, 0, 0, 1.5, 0.3, 0.3, '#f4eedc'); W(2.4, 0, 0, 0.22, 0.34, 0.34, fire ? '#ff9a3a' : '#c8502a'); const X = R.dynFx; if (X) { const x0 = F0[0] * 2.6 + F0[3], y0 = F0[4] * 2.6 + F0[7], z0 = F0[8] * 2.6 + F0[11], T = S.time || 0; for (let i = 0; i < 5; i++) { const g = (T * 0.45 + i / 5) % 1, z = 2 + g * 5.5; X.fxB.sprite(x0 + Math.sin(g * 6 + i * 2) * g * 2.4, y0 + g * 17, z0 + Math.cos(g * 5 + i) * g * 1.4, z, z, X.FUV('rook'), [0.9, 0.91, 0.92], (1 - g) * 0.75); } }
    }
    else if (k === 'hasj') { W(0.4, 0, 0, 1.0, 0.42, 0.42, '#5a3a22'); W(1.45, 0, 0, 0.18, 0.46, 0.46, '#ff7a2a'); }
    else if (k === 'pipe') { W(0.8, 0, 0, 1.6, 0.24, 0.24, '#d8eef0'); d.sph(F0, 2.6, 0.1, 0, 0.8, 0.8, 0.8, K('#eef6f6'), 9, 6); d.ow = 0; d.sph(F0, 2.6, 0.85, 0, 0.5, 0.3, 0.5, fire ? [1.3, 0.75, 0.3] : K('#ff6a20'), 7, 4); }
    else { W(0.7, 0, 0, 1.3, 0.26, 0.26, '#f4eedc'); W(2.05, 0, 0, 0.18, 0.3, 0.3, '#ff7a2a'); }
    d.ow = 1;
  }
  function joint(d, m, fire, id, K) {   // klapperjonko: kegel langs +y met gloeiende punt en kringelende rook
    d.ow = 0.6; d.tube(m, 0, 0, -1.6, -0.6, 0.36, 0.36, 0.4, 0.4, K('#cdbf9a'), null, 7, false, true); d.tube(m, 0, 0, -0.6, 3.9, 0.4, 0.4, 0.95, 0.95, K('#f1e9cc'), null, 9, false, false); d.ow = 0; d.tube(m, 0, 0, 3.9, 4.35, 0.95, 0.95, 0.75, 0.75, K('#a8a090'), fire ? [1.4, 0.75, 0.25] : K('#ff6a20'), 9, true, false); d.ow = 1;
    const X = R.dynFx; if (!X) return; const y = 4.5, x0 = m[1] * y + m[3], y0 = m[5] * y + m[7], z0 = m[9] * y + m[11], T = S.time || 0, n = d.k > 0.7 ? 5 : 3, sd = (id * 0.37) % 1;
    for (let i = 0; i < n; i++) { const g = (T * (fire ? 0.9 : 0.55) + i / n + sd) % 1, z = (0.7 + g * 2.2) * PS * 1.2; X.fxB.sprite(x0 + Math.sin(g * 7 + i * 2.1) * g * 1.6, y0 + g * 11, z0 + Math.cos(g * 6 + i * 1.7) * g * 1.2, z, z, X.FUV('rook'), [0.93, 0.94, 0.95], (1 - g) * (fire ? 0.7 : 0.5)); }
  }

  /* [NIEUW] ijshockeystick langs +y vanaf de hand; blad steekt aan het eind naar +x */
  function stick(d, W, K) {
    const st = (y0, y1, c) => d.loft(W, [[0, y0, 0, 0, 1, 0, 0.34, 0.26], [0, y1, 0, 0, 1, 0, 0.34, 0.26]], 6, K(c), { c0: 0.1, c1: 0.1, sq: 4 }); d.ow = 0.6; st(-1.8, 1.2, '#1b1822'); st(1.2, 7.2, '#e3b473'); st(7.2, 8.2, '#1f4fb0'); st(8.2, 10.6, '#e3b473');
    d.loft(W, [[-0.25, 10.2, 0, 0.75, 0.66, 0, 0.5, 0.2], [1.3, 11.6, 0.06, 0.75, 0.66, 0.05, 0.72, 0.2], [3.1, 13.1, 0.3, 0.75, 0.66, 0.15, 0.6, 0.18]], 7, K('#26232e'), { c0: 0.2, c1: 0.35, sq: 3.4, up: [0, 1, 0] }); d.ow = 1;
  }
  /* ---------- wapens: hoekige tekenfilmmodellen, iets te groot; lokale +x = looprichting, greep in de vuist ---------- */
  function wapen(d, o, B0, ar, K, armTo, arm, hi, id, linksBezet) {
    const g = o.gun, dual = g === 'shotgun' || g === 'rpg', rec = o.terug || 0, W = G;   // rec = terugslag 0..1
    const bx = (x, y, z, X, Y, Z, c, a) => { tr(t, x, y, z); mul(W, t, E); if (a) { rotZ(rm, a); mul(E, rm, E); } d.box(E, X, Y, Z, K(c), null, true); };
    const bs = (x, y, z, x1, r, r1, c, n, c1) => { tr(t, x, y, z); mul(W, t, E); rotZ(rm, -PI / 2); mul(E, rm, E); d.tube(E, 0, 0, 0, x1 - x, r, r, r1, r1, K(c), c1 ? K(c1) : null, n || 9, true, true); };   // buis langs +x
    let h;
    if (g === 'durum') { h = arm(-1, ar, ar > 1.6 ? 0.35 : 0.75, 0.1); const a = ar + (ar > 1.6 ? 0.35 : 0.75); tr(t, h[0], h[1], h[2]); mul(B0, t, W); rotZ(rm, a + 0.55 - PI); mul(W, rm, W);   // +y = verlengde van de vuist
      d.gl = 0.2; d.loft(W, [[0, -1.6, 0, 0, 1, 0, 1.15, 1.15], [0, 0.5, 0, 0, 1, 0, 1.35, 1.35], [0.12, 4.5, 0.05, 0, 1, 0, 1.5, 1.45], [0, 8.4, 0, 0, 1, 0, 1.42, 1.5], [0, 9.3, 0, 0, 1, 0, 1.25, 1.3]], 12, K('#dcc565'), { c0: 0.3 }); d.gl = 0.9; d.loft(W, [[0, -1.75, 0, 0, 1, 0, 1.25, 1.25], [0, 0.5, 0, 0, 1, 0, 1.52, 1.52], [0.05, 2.1, 0, 0.1, 1, 0.1, 1.6, 1.58]], 10, K('#cfd2d8'), { c0: 0.35 }); d.gl = 0;
      d.ow = 0.6; [[0.5, 9.5, 0.4, 0.8, '#5c3b2b'], [-0.6, 9.6, -0.2, 0.75, '#7a4a30'], [0.2, 9.8, -0.7, 0.6, '#b0607a'], [-0.2, 9.9, 0.7, 0.62, '#7f9f4c'], [0.8, 9.4, -0.4, 0.5, '#9aba5a'], [0, 10.2, 0, 0.55, '#d8483a']].forEach((p) => d.sph(W, p[0], p[1], p[2], p[3], p[3] * 0.7, p[3], K(p[4]), 7, 4));
      d.ow = 0; if (hi) [[1.38, 5.2, 0.2, '#9a7a30'], [-1.3, 6.8, 0.4, '#a8862e'], [0.3, 3.6, 1.4, '#8a6a28'], [1.2, 7.7, 0.6, '#5a7a30'], [0.4, 6.2, -1.35, '#5a7a30']].forEach((p) => d.sph(W, p[0], p[1], p[2], 0.35, 0.55, 0.45, K(p[3]), 6, 4)); d.ow = 1; return; }
    if (g === 'stick') {   // [NIEUW] ijshockeystick: blad op de grond, of een brede zwieper van rechtsachter naar links met twee handen
      const m = o.sk == null ? -1 : o.sk, r = [0.18, -0.84], ach = [1.75, 0.75], raak = [0, -0.04], na = [-1.15, 0.12], mx = (p, q, k) => { k = cl(k, 0, 1); k = k * k * (3 - 2 * k); return [mix3(p[0], q[0], k), mix3(p[1], q[1], k)]; };
      const v = m < 0 ? r : m < 0.28 ? mx(r, ach, m / 0.28) : m < 0.48 ? mx(ach, raak, (m - 0.28) / 0.2) : m < 0.64 ? mx(raak, na, (m - 0.48) / 0.16) : mx(na, r, (m - 0.64) / 0.36), ce = Math.cos(v[1]), dx = Math.cos(v[0]) * ce, dz = -Math.sin(v[0]) * ce, dy = Math.sin(v[1]);
      h = armTo(-1, [1.6 + dx * 3.6, 11.2 + dy * 1.6, -3.4 + dz * 2.6], [-0.3, -0.7, -0.8]); const zl = Math.hypot(dx, dz) || 1, zx = -dz / zl, zz = dx / zl, xx = dy * zz, xy = dz * zx - dx * zz, xz = -dy * zx;   // y-as = langs de steel, x-as = kant van het blad
      E.set([-xx, dx, -zx, h[0], -xy, dy, 0, h[1], -xz, dz, -zz, h[2]]); mul(B0, E, W); stick(d, W, K); if (m >= 0 && m < 0.8) { armTo(1, [h[0] + dx * 2.3, h[1] + dy * 2.3, h[2] + dz * 2.3], [0, -1, 0.6]); o.twee = 1; } return; }
    if (g === 'handdoek') {   // [NIEUW] natte handdoek: een ketting van stukken; elk stuk loopt iets achter op het vorige, zo ontstaat de zweepslag
      const u = o.zw == null ? -1 : o.zw, T = S.time || 0; h = arm(-1, ar, ar > 1.6 ? 0.3 : 0.7, 0.12); const N = 9, R0 = [], sm = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
      const A0 = -PI / 2, A1z = A0 - 2.2, A2z = -2 * PI, hoek = (v) => (v <= 0 ? A0 : v < 0.22 ? A0 + (A1z - A0) * sm(v / 0.22) : v < 0.37 ? A1z + (A2z - A1z) * sm((v - 0.22) / 0.15) : v < 0.62 ? A2z : A2z + A0 * sm((v - 0.62) / 0.38));   // omlaag, naar achter en omhoog, over het hoofd naar voren, weer omlaag
      const strek = u < 0 ? 0 : sm((u - 0.3) / 0.14) * (1 - sm((u - 0.6) / 0.3)), L = 1.0 + strek * 0.95; let x = h[0], y = h[1], z = h[2];
      for (let i = 0; i <= N; i++) { const a = u < 0 ? -PI / 2 + Math.sin(T * 2.2 - i * 0.5) * 0.05 * i : hoek(u - i * 0.008) + Math.sin(i * 1.25 - u * 26) * 0.26 * (u < 0.8 ? 1 : (1 - u) * 5), dx = Math.cos(a), dy = Math.sin(a); R0.push([x, y, z, dx, dy, 0]); x += dx * L; y += dy * L; }
      const ring = (i, w, k) => { const q = R0[i]; return [q[0], q[1], q[2], q[3], q[4], q[5], w, k]; }, W0 = [0.6, 0.8, 0.95, 1.0, 0.95, 0.85, 0.72, 0.6, 0.48, 0.28], D0 = [0.6, 0.5, 0.45, 0.42, 0.42, 0.42, 0.42, 0.4, 0.36, 0.25], stuk = (a, b, c) => d.loft(B0, Array.from({ length: b - a + 1 }, (_, i) => ring(a + i, W0[a + i], D0[a + i])), 8, K(c), { c0: 0.15, c1: 0.15 });
      stuk(0, 2, '#f6f0e0'); stuk(2, 3, '#3a7bd5'); stuk(3, 6, '#f6f0e0'); d.gl = 0.7; stuk(6, N, '#a9bccb'); d.gl = 0; return; }
    if (g === 'grijper' && o.bars) {   // Hennie: pakt een blikje, wiebelt er wat mee, laat het vallen en pakt het weer. De arm blijft de hele tijd rustig naast de scooter
      const T = S.time || 0, gy = ((o.grond == null ? o.y : o.grond) - B0[7]) / PS, u = o.grijp || 0, s3 = (a, b) => { const k = cl((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
      const op = s3(0.16, 0.27) - s3(0.74, 0.92), wieg = s3(0.24, 0.32) * (1 - s3(0.6, 0.66)), dicht = s3(0.08, 0.14) * (1 - s3(0.62, 0.645)), rust = gy + 0.55;   // op = hoe hoog, wieg = kleine bewegingen met het blikje vast
      const wx = (Math.sin(T * 5.2) * 0.55 + Math.sin(T * 2.3 + 1) * 0.35) * wieg, wy = Math.sin(T * 6.7 + 0.6) * 0.4 * wieg;
      let hn = [4.4 + wx * 0.2, 7.5 + op * 1.1 + wy * 0.35, -4.8];
      let tp = [7.4 + op * 0.9 + wx, rust + op * 3.4 + wy, -9.6 - op * 0.3 + wx * 0.3]; const mep = o.mep != null;
      if (mep) {   // speler: stok rustig schuin omhoog, of een zwieper van achter naar voren; mepA (0 = recht vooruit, negatief = links)
        const m = o.mep, a0 = -(o.mepA || 0), r = [0.5, 0.95], ach = [a0 + 1.5, 0.75], raak = [a0 - 0.15, 0.02], na = [a0 - 0.9, 0.1], mx = (p, q, k) => { k = cl(k, 0, 1); k = k * k * (3 - 2 * k); return [mix3(p[0], q[0], k), mix3(p[1], q[1], k)]; };
        const v = m < 0 ? r : m < 0.26 ? mx(r, ach, m / 0.26) : m < 0.46 ? mx(ach, raak, (m - 0.26) / 0.2) : m < 0.6 ? mx(raak, na, (m - 0.46) / 0.14) : mx(na, r, (m - 0.6) / 0.4), ce = Math.cos(v[1]), wb = m < 0 ? Math.sin(T * 2.4) * 0.04 : 0, dx = Math.cos(v[0]) * ce, dz = -Math.sin(v[0]) * ce, dy = Math.sin(v[1] + wb);
        hn = [1.6 + dx * 3.6, 11.2 + dy * 1.6, -3.4 + dz * 2.6]; tp = [hn[0] + dx * 12.5, hn[1] + dy * 12.5, hn[2] + dz * 12.5];
      }
      h = armTo(-1, hn, [-0.3, -0.7, -0.8]); let x = tp[0] - h[0], y = tp[1] - h[1], z = tp[2] - h[2]; const ln = Math.hypot(x, y, z) || 1; x /= ln; y /= ln; z /= ln;
      const pt = (q) => [h[0] + x * q, h[1] + y * q, h[2] + z * q], st = (q0, q1, r, c) => { const p = pt(q0), q = pt(q1); d.loft(B0, [[p[0], p[1], p[2], x, y, z, r, r], [q[0], q[1], q[2], x, y, z, r, r]], 7, K(c), { c0: 0.1, c1: 0.1 }); };
      d.ow = 0.7; st(-1.5, 1.1, 0.42, '#d8362c'); st(1.0, ln - 1.7, 0.2, '#e6e6de'); st(ln - 2.0, ln - 1.4, 0.42, '#33303c');
      const w = mix3(1.25, 0.5, dicht), nl = Math.hypot(x, z) || 1, sx = -z / nl, sz = x / nl, p0 = pt(ln - 1.5), p1 = pt(ln - 0.7), p2 = pt(ln);   // twee kaken die echt knijpen
      for (let s = -1; s <= 1; s += 2) d.loft(B0, [[p0[0], p0[1], p0[2], x, y, z, 0.2, 0.26], [p1[0] + sx * s * w, p1[1], p1[2] + sz * s * w, x, y, z, 0.18, 0.3], [p2[0] + sx * s * w * 0.75, p2[1], p2[2] + sz * s * w * 0.75, x, y, z, 0.14, 0.3]], 6, K('#33303c'), { c0: 0.1, c1: 0.1 });
      if (mep) { d.ow = 1; return; }
      // blikje: vast in de kaken, of vallend met één klein stuitje, of liggend tot het weer gepakt wordt
      let q = p2, rol = 0; if (u < 0.14) q = [7.4, rust, -9.6]; else if (u > 0.635) { const v = (u - 0.635) * (o.grijpD || 5.2), H = 3.4, G0 = 34, t1 = Math.sqrt(2 * H / G0), v2 = v - t1, f = v < t1 ? H - G0 * v * v / 2 : Math.max(0, 5.2 * v2 - G0 * v2 * v2 / 2), k = cl(v / (t1 + 0.3), 0, 1); q = [8.3 - 0.9 * k, rust + f, -9.9 + 0.3 * k]; rol = Math.sin(k * PI) * 0.7; }
      tr(t, q[0], q[1], q[2]); mul(B0, t, E); rotX(rm, PI / 2 + rol); mul(E, rm, E); d.tube(E, 0, 0, -0.85, 0.85, 0.5, 0.5, 0.5, 0.5, K('#d8362c'), K('#d3d6dc'), 9, true, true);
      d.ow = 1; return;
    }
    const pit = cl(ar + 0.1 - PI / 2, -0.3, 0.45) + rec * (g === 'uzi' ? 0.12 : 0.38), p0 = dual ? [2.6 - rec * 0.7, g === 'rpg' ? 12.6 : 11.2, -1.9] : g === 'grijper' && o.bars ? [3.6, 10.6, -3.4] : [6.1 - rec * 0.8, 12.0, -1.3];
    h = armTo(-1, p0, dual ? [-0.5, -0.8, -0.7] : [0, -1, -0.5]); tr(t, h[0], h[1], h[2]); mul(B0, t, W); rotZ(rm, pit); mul(W, rm, W); d.ow = 0.8;
    if (g === 'pistol') { d.gl = 0.8; bx(1.15, 1.15, 0, 2.1, 0.5, 0.42, '#8d929c'); bx(0.9, 0.55, 0, 1.75, 0.28, 0.36, '#2a2630'); d.gl = 0; bx(-0.3, -0.35, 0, 0.5, 1.15, 0.38, '#3a2a24', 0.18); d.ow = 0; bx(3.27, 1.2, 0, 0.05, 0.22, 0.2, '#0e0b12'); bx(-0.7, 1.75, 0, 0.16, 0.12, 0.3, '#0e0b12'); bx(2.9, 1.72, 0, 0.12, 0.12, 0.08, '#e2302a'); if (hi) for (let i = 0; i < 3; i++) bx(-0.55 + i * 0.28, 1.2, 0, 0.06, 0.36, 0.45, '#4a4c56'); }
    else if (g === 'uzi') { bx(0.8, 1.0, 0, 2.1, 0.72, 0.55, '#33303c'); d.gl = 0.6; bs(2.9, 1.15, 0, 4.1, 0.26, 0.26, '#77727c'); d.gl = 0; bx(0.1, -1.4, 0, 0.42, 1.9, 0.36, '#1b1822', 0.06); bx(-0.5, -0.2, 0, 0.4, 0.7, 0.36, '#2a2630'); bx(-2.4, 1.0, 0, 1.2, 0.16, 0.14, '#77727c'); bx(-3.5, 0.5, 0, 0.16, 0.85, 0.4, '#77727c'); d.ow = 0; bx(0.8, 1.76, 0, 1.4, 0.06, 0.16, '#77727c'); bx(4.13, 1.15, 0, 0.04, 0.14, 0.14, '#0e0b12'); }
    else if (g === 'shotgun') { d.gl = 0.8; bs(1.2, 1.35, -0.34, 7.4, 0.36, 0.36, '#6d7078'); bs(1.2, 1.35, 0.34, 7.4, 0.36, 0.36, '#6d7078'); d.gl = 0; bx(0.4, 1.15, 0, 1.2, 0.62, 0.55, '#33303c'); bx(3.6, 0.72, 0, 1.6, 0.4, 0.58, '#8a5228'); tr(t, -0.6, 0.9, 0); mul(W, t, E); d.loft(E, [[0, 0, 0, -1, -0.15, 0, 0.5, 0.4], [-1.8, -0.5, 0, -1, -0.2, 0, 0.6, 0.42], [-4.4, -1.05, 0, -1, -0.15, 0, 1.05, 0.5]], 8, K('#8a5228'), { sq: 3, c0: 0.1, c1: 0.2 }); d.ow = 0; bx(7.42, 1.35, -0.34, 0.03, 0.2, 0.2, '#0e0b12'); bx(7.42, 1.35, 0.34, 0.03, 0.2, 0.2, '#0e0b12'); if (hi) { bx(-3.4, -0.1, 0, 0.35, 0.95, 0.56, '#c9c2b4', -0.2); } armTo(1, [h[0] + 3.7 * Math.cos(pit), h[1] + 0.2 + 3.7 * Math.sin(pit), h[2] + 0.35], [0, -1, 0.6]); }
    else if (g === 'rpg') { const y = 2.35, z = -0.9; bs(-6.2, y, z, -4.8, 1.75, 1.05, '#3d4630', 12); bs(-4.8, y, z, 5.0, 1.05, 1.05, '#5d7a40', 12); d.ow = 0.6; bs(-1.6, y, z, -0.9, 1.14, 1.14, '#e8b52a', 12); bs(3.4, y, z, 3.9, 1.14, 1.14, '#e8b52a', 12); d.ow = 0.8; if (!(rec > 0.1)) { bs(5.0, y, z, 6.4, 0.85, 1.5, '#8a3a2a', 12); bs(6.4, y, z, 8.6, 1.5, 0.15, '#c8402c', 12); } bx(0, 0.2, -0.2, 0.42, 1.25, 0.36, '#3a2a24', 0.12); bx(3.2, 0.4, -0.2, 0.36, 1.1, 0.34, '#3a2a24'); bx(2.0, y + 1.5, z, 0.6, 0.45, 0.3, '#33303c'); armTo(1, [h[0] + 3.2 * Math.cos(pit), h[1] + 0.2 + 3.2 * Math.sin(pit), h[2] + 0.2], [0, -1, 0.6]); }
    else if (g === 'klapper') { rotZ(rm, -PI / 2 + 0.85); mul(W, rm, E); tr(t, 0, 1.2, 0); mul(E, t, V); joint(d, V, o.fire, id, K); }
    else if (g === 'grijper') { d.ow = 0.6; bx(0.4, 4.2, 0, 0.2, 5.4, 0.2, '#dcdcd4', -0.08); bx(0, -0.2, 0, 0.5, 1.2, 0.45, '#d8362c', -0.08); bx(0.55, 9.5, 0, 0.6, 0.24, 0.34, '#33303c'); bx(0.35, 10.3, 0, 0.16, 0.85, 0.32, '#33303c', 0.2); bx(1.25, 10.3, 0, 0.16, 0.85, 0.32, '#33303c', 0.35); }
    else bx(1.2, 0.8, 0, 1.8, 0.4, 0.3, '#23232c');
    d.gl = 0; d.ow = 1;
  }
  R.people = { stick, draw, limb, liftOf, K: { PS, HIP, L1, L2 } };
})();
