/* GTArge - 3D: nieuwe personages (cel-shaded, Family Guy-verhoudingen: groot hoofd, ronde buik, korte benen, dunne armen).
   F1: het lichaam van de held (kap op, vuisten). Alles wat R.people.can() nog niet kan, tekent r3d_dyn.js met het oude model; dat volgt in F2.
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
  function limb(d, m, a, b, c, rad, seg, col, o) {
    const L = [], n = 9;
    for (let i = 0; i <= n; i++) {
      const k = i / n, bl = 0.24;   // rond het gewricht een vloeiende bocht
      const lin = (u) => (u < 0.5 ? [mix3(a[0], b[0], u * 2), mix3(a[1], b[1], u * 2), mix3(a[2], b[2], u * 2)] : [mix3(b[0], c[0], u * 2 - 1), mix3(b[1], c[1], u * 2 - 1), mix3(b[2], c[2], u * 2 - 1)]);
      let p; if (Math.abs(k - 0.5) < bl) { const u = (k - 0.5 + bl) / (2 * bl), p0 = lin(0.5 - bl), p2 = lin(0.5 + bl), q = 1 - u; p = [q * q * p0[0] + 2 * q * u * b[0] + u * u * p2[0], q * q * p0[1] + 2 * q * u * b[1] + u * u * p2[1], q * q * p0[2] + 2 * q * u * b[2] + u * u * p2[2]]; } else p = lin(k);
      const r = rad(k); L.push([p[0], p[1], p[2], 0, 0, 0, r, r]);
    }
    for (let i = 0; i <= n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n, i + 1)]; L[i][3] = q[0] - p[0]; L[i][4] = q[1] - p[1]; L[i][5] = q[2] - p[2]; const l = Math.hypot(L[i][3], L[i][4], L[i][5]) || 1; L[i][3] /= l; L[i][4] /= l; L[i][5] /= l; }
    d.loft(m, L, seg, col, o); return L[n];
  }

  function can(q, o) { return q.style === 'hood' && !o.gun && !(o.sm > 0) && !o.reach && !o.sit && !o.legs && !o.dead; }

  function draw(d, q, o) {
    const fl = o.flash ? 0.6 : 0, K = (c) => { if (typeof c === 'string') c = hx(c); c = R.toon.ink(c); return fl ? mixc(c, WHITE, fl) : c; };
    const T = S.time || 0, id = o.id || 0, run = cl(((o.rate || 0) - 8.6) / 2.6, 0, 1), amp = o.amp || 0, ph = (o.ph || 0) * 0.5, idle = 1 - amp;
    const fat = q.fat, fk = 1 + 0.1 * Math.max(-0.5, fat), belly = Math.max(0, fat) * 0.55;
    const shirt = K(q.shirt), pants = mixc(K(q.pants), [0.42, 0.5, 0.72], q.pants[0] + q.pants[1] + q.pants[2] < 0.5 ? 0.2 : 0), skin = K(q.skin), rib = mixc(shirt, WHITE, 0.1), dark = K('#1b1822');
    const kick = o.kick || 0, air = o.air || 0;
    const bob = amp * (0.4 + 1.0 * run) * Math.abs(Math.cos(ph)) - amp * 0.35, breathe = Math.sin(T * 2.1 + id) * idle;
    const lean = -(0.06 + 0.3 * run) * amp + (o.lean || 0);   // positief = achterover
    const sway = Math.sin(ph) * amp;   // -1..1: welk been voor staat
    // basis: plaats, richting, schaal; in de bocht hangt het lijf iets naar binnen
    rotY(rm, -o.ang); tr(t, o.x, o.y + bob * PS, o.z); mul(t, rm, A); ident(rm); rm[0] = rm[5] = rm[10] = PS; mul(A, rm, A);
    if (o.turn) { rotX(rm, -o.turn * 0.16 * amp); mul(A, rm, A); }

    /* ---- benen: wijde broek die op de schoen valt ---- */
    const legs = [];
    for (let s = -1; s <= 1; s += 2) {
      const f = ph + (s > 0 ? PI : 0), sw = Math.sin(f), cs = Math.cos(f);
      let a = sw * (0.74 + 0.5 * run) * amp + 0.16 * run * amp, kn = 0.1 + amp * (0.12 + Math.max(0, cs) * (0.75 + 0.95 * run) + Math.max(0, -sw) * 0.25 * run);
      let out = 0.07 + 0.07 * idle;
      if (air) { a = s > 0 ? 0.95 : -0.35; kn = s > 0 ? 1.25 : 0.95; }
      if (kick) { if (s < 0) { a = mix3(a, o.kickA || 1.5, kick); kn = mix3(kn, 0.08, kick); } else { a = mix3(a, -0.18, kick); kn = mix3(kn, 0.2, kick); } }
      const L1 = 3.0, L2 = 2.75, hz = s * 1.62 * fk, hy = HIP + sw * 0.12 * amp;
      const kx = Math.sin(a) * L1, ky = hy - Math.cos(a) * L1, kz = hz + s * out * L1 * 0.6, b = a - kn, ex = kx + Math.sin(b) * L2, ey = ky - Math.cos(b) * L2, ez = kz + s * out * L2 * 0.4;
      limb(d, A, [0, hy, hz], [kx, ky, kz], [ex, ey, ez], (k) => (k < 0.5 ? mix3(1.95 * fk, 1.62, k * 2) : k < 0.86 ? mix3(1.62, 1.72, (k - 0.5) / 0.36) : mix3(1.72, 1.36, (k - 0.86) / 0.14)), 12, pants);
      legs.push([s, ex, ey, ez, cl(b * 0.75 + (sw < 0 && !kick ? sw * 0.35 * amp : 0), -1.1, 1.2)]);
    }
    /* ---- schoenen: grote sneakers met dikke zool ---- */
    const shoe = K(q.shoes), sole = K('#c9c2b4'), line = K('#8f8a94');
    for (const l of legs) {
      tr(t, l[1], l[2], l[3]); mul(A, t, F); rotZ(rm, kick && l[0] < 0 ? l[4] * 0.85 : l[4]); mul(F, rm, F); rotY(rm, -l[0] * 0.16); mul(F, rm, F);
      d.gl = 0.3;
      d.loft(F, [[-1.45, 0.05, 0, 1, 0, 0, 0.95, 1.05], [-0.4, 0.2, 0, 1, 0, 0, 1.12, 1.2], [0.9, -0.05, 0, 1, 0, 0, 0.98, 1.3], [2.1, -0.32, 0, 1, 0, 0, 0.7, 1.32], [2.95, -0.45, 0, 1, 0, 0, 0.52, 1.1]], 12, shoe, { c0: 0.45, c1: 0.7, sq: 2.6 });
      d.gl = 0; d.loft(F, [[-1.6, -0.98, 0, 1, 0, 0, 0.36, 1.12], [0.6, -0.98, 0, 1, 0, 0, 0.36, 1.36], [2.5, -0.95, 0, 1, 0, 0, 0.36, 1.42], [3.2, -0.9, 0, 1, 0, 0, 0.34, 1.12]], 12, sole, { c0: 0.4, c1: 0.6, sq: 3.4 });
      d.ow = 0; for (let i = 0; i < 3; i++) { tr(t, 0.75 + i * 0.6, 0.93 - i * 0.24, 0); mul(F, t, E); rotZ(rm, -0.34); mul(E, rm, E); d.box(E, 0.13, 0.12, 0.62, line); } d.ow = 1;
    }

    /* ---- romp: wijde hoodie, draait tegen de heupen in en buigt mee ---- */
    const tw = -sway * (0.12 + 0.14 * run) + (o.arms && !amp ? 0 : 0) + (o.punch || 0);
    tr(t, 0, HIP - 0.4, 0); mul(A, t, B); rotZ(rm, lean); mul(B, rm, B); rotY(rm, tw); mul(B, rm, B); tr(t, 0, -(HIP - 0.4), 0); mul(B, t, B);
    const br = 1 + breathe * 0.012, up = [0, 1, 0];
    const ring = (y, ra, rb, x) => [x || 0, y, 0, up[0], up[1], up[2], ra * fk, rb * fk];
    const TOR = [ring(6.3, 2.35 + belly * 0.4, 2.95), ring(7.1, 2.75 + belly, 3.25, 0.1 + belly * 0.3), ring(8.6, 2.8 + belly * 1.2, 3.2, 0.22 + belly * 0.5), ring(10.3, 2.55 + belly * 0.7, 3.0 * br, 0.15 + belly * 0.3), ring(11.8, 2.25 * br, 2.95 * br), ring(12.9, 1.9, 2.55, -0.1), ring(13.8, 1.45, 1.8, -0.15), ring(14.6, 1.1, 1.3, -0.1)];
    d.loft(B, TOR, 18, shirt, { sq: 2.2 });
    d.loft(B, [ring(5.75, 2.4 + belly * 0.4, 2.95), ring(5.95, 2.62 + belly * 0.5, 3.2), ring(6.75, 2.68 + belly * 0.6, 3.24, 0.03), ring(6.95, 2.45 + belly * 0.6, 3.05, 0.06)], 18, rib, { sq: 2.2 });
    const frontX = (y) => { for (let i = 0; i < TOR.length - 1; i++) if (y <= TOR[i + 1][1]) { const k = cl((y - TOR[i][1]) / (TOR[i + 1][1] - TOR[i][1]), 0, 1); return mix3(TOR[i][0] + TOR[i][6], TOR[i + 1][0] + TOR[i + 1][6], k); } return 1; };
    // buidelzak
    d.ow = 0.6; { const y0 = 7.35, y1 = 9.2; d.loft(B, [[frontX(y0) - 0.75, y0, 0, 0, 1, 0, 0.92, 2.15], [frontX(8.2) - 0.75, 8.2, 0, 0, 1, 0, 0.95, 2.05], [frontX(y1) - 0.75, y1, 0, 0, 1, 0, 0.88, 1.35]], 14, mixc(shirt, WHITE, 0.055), { sq: 3.2, c0: 0.12, c1: 0.12 }); } d.ow = 1;

    /* ---- armen ---- */
    const arm = (s, ang, bend, spread) => {
      const L1 = 3.35, L2 = 3.1, sy = SHO - 0.35, sz = s * 2.55 * fk, o1 = spread, ca = Math.cos(o1), sa = Math.sin(o1);
      const e = [Math.sin(ang) * L1 * ca - 0.1, sy - Math.cos(ang) * L1 * ca, sz + s * sa * L1], b = ang + bend, o2 = o1 * 0.3 - 0.2 * Math.min(1, bend), w = [e[0] + Math.sin(b) * L2 * Math.cos(o2), e[1] - Math.cos(b) * L2 * Math.cos(o2), e[2] + s * Math.sin(o2) * L2];
      const q2 = limb(d, B, [-0.1, sy, sz - s * 0.55], e, w, (k) => (k < 0.5 ? mix3(1.5, 1.18, k * 2) : k < 0.85 ? mix3(1.18, 1.3, (k - 0.5) / 0.35) : mix3(1.3, 1.02, (k - 0.85) / 0.15)), 12, shirt, { c0: 0.5 });
      const dx = q2[3], dy = q2[4], dz = q2[5];
      d.loft(B, [[w[0] - dx * 0.1, w[1] - dy * 0.1, w[2] - dz * 0.1, dx, dy, dz, 0.98, 0.98], [w[0] + dx * 0.6, w[1] + dy * 0.6, w[2] + dz * 0.6, dx, dy, dz, 0.9, 0.9]], 10, rib, { c0: 0.1, c1: 0.1 });
      // hand: ronde knuist met duim en vingerkootjes, bouwt voort op de richting van de onderarm
      const hx0 = w[0] + dx * 1.45, hy0 = w[1] + dy * 1.45, hz0 = w[2] + dz * 1.45, ax = Math.atan2(dx, -dy);
      tr(t, hx0, hy0, hz0); mul(B, t, H); rotZ(rm, ax); mul(H, rm, H);
      d.sph(H, 0, 0, 0, 1.05, 1.08, 0.92, skin, 10, 7);
      d.ow = 0.6; for (let i = 0; i < 4; i++) d.sph(H, 0.42 - (i === 3 ? 0.1 : 0), -0.62 + (i === 0 || i === 3 ? 0.08 : 0), (i - 1.5) * 0.43, 0.5, 0.48, 0.27, skin, 6, 4);
      d.sph(H, 0.78, 0.18, -s * 0.52, 0.42, 0.66, 0.36, skin, 7, 5); d.ow = 1;
    };
    let ar, al, bR, bL, spr = 0.2 + 0.08 * idle + breathe * 0.015;
    if (o.arms) { ar = o.arms.r; al = o.arms.l; const bd = (a) => (a > 1.3 ? 0.08 : a > 0.6 ? 0.9 : 0.55); bR = bd(ar); bL = bd(al); if (o.angry && !kick) { if (ar < 0.6) { ar = 0.75; bR = 1.75; } if (al < 0.6) { al = 0.75; bL = 1.75; } spr = 0.12; } }
    else { const sA = (0.68 + 0.5 * run) * amp; ar = Math.sin(ph) * sA + 0.02; al = -Math.sin(ph) * sA + 0.02; bR = 0.28 + run * 1.25 * amp + Math.max(0, ar) * 0.4; bL = 0.28 + run * 1.25 * amp + Math.max(0, al) * 0.4; }
    if (air) { ar = 2.3; al = 2.0; bR = bL = 0.35; spr = 0.55; }
    arm(-1, ar, bR, spr); arm(1, al, bL, spr);

    /* ---- hoofd met kap: knikt mee en kijkt rechtuit ---- */
    const HY = 17.2; tr(t, 0, 14.2, 0); mul(B, t, C); rotY(rm, -tw * 0.8 - (o.turn || 0) * 0.25); mul(C, rm, C); rotZ(rm, (R.camTP ? 0 : 0.17) - lean * 0.75 + Math.sin(ph * 2) * 0.035 * amp + breathe * 0.012); mul(C, rm, C); tr(t, 0, -14.2, 0); mul(C, t, C);
    // kraag van de kap
    d.loft(B, [[-0.35, 12.9, 0, 0, 1, 0, 2.15, 2.75], [-0.35, 13.7, 0, 0.05, 1, 0, 2.55, 2.95], [-0.3, 14.6, 0, 0.1, 1, 0, 2.35, 2.6], [-0.2, 15.3, 0, 0.1, 1, 0, 1.9, 2.1]], 16, shirt);
    // gezicht: breed eivormig hoofd met een flinke kin
    d.loft(C, [[0.3, 14.15, 0, 0, 1, 0, 1.75, 1.75], [0.46, 14.9, 0, 0, 1, 0, 2.38, 2.34], [0.4, 16.0, 0, 0, 1, 0, 2.55, 2.52], [0.3, 17.3, 0, 0, 1, 0, 2.6, 2.55], [0.15, 18.6, 0, 0, 1, 0, 2.35, 2.35], [0, 19.6, 0, 0, 1, 0, 1.6, 1.7]], 16, skin, { c0: 0.75, c1: 0.5 });
    d.ow = 0.6; d.sph(C, 1.62, 14.7, 0, 1.15, 0.8, 1.3, skin, 12, 7);
    // kap: open aan de voorkant, met een punt die naar achteren zakt; de binnenkant wordt vanzelf donker door de contourschil
    d.ow = 1; const hb = Math.abs(Math.sin(ph)) * 0.15 * amp;
    d.loft(C, [[2.05, 17.05, 0, -1, 0.04, 0, 3.0, 2.62], [1.3, 17.15, 0, -1, 0.04, 0, 3.4, 3.02], [0.1, 17.25, 0, -1, 0.02, 0, 3.68, 3.3], [-1.3, 17.2 + hb, 0, -1, -0.1, 0, 3.5, 3.15], [-2.6, 16.9 + hb, 0, -1, -0.3, 0, 2.7, 2.5], [-3.5, 16.45 + hb, 0, -1, -0.45, 0, 1.55, 1.5]], 18, shirt, { c1: 0.75, sq: 2.1 });
    // dikke omgeslagen rand
    const rp = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; rp.push(2.0 + 0.22 * Math.cos(a), 17.05 + 3.05 * Math.cos(a), 2.66 * Math.sin(a)); }
    d.ow = 0.7; d.loop(C, rp, 0.52, rib, 7); d.ow = 1;
    // ogen: groot, wit, tegen elkaar aan, half dichte oogleden
    const ang = o.angry ? 1 : 0, sc = o.scared ? 1 : 0, bt = (T * 0.31 + id * 0.37) % 1, blink = !ang && !sc && bt > 0.965 ? 1 : 0, look = idle * Math.sin(T * 0.7 + id) * 0.18;
    for (let s = -1; s <= 1; s += 2) {
      const z = s * 0.93, ex = 2.5, ey = 17.35;
      d.ow = 0.62; d.gl = 0; d.sph(C, ex, ey, z, 0.72, 1.02, 0.95, '#fdfaf2', 12, 8);
      const lid = blink ? -1.2 : ang ? 0.5 : sc ? 1.15 : 0.22;
      d.sph(C, ex + 0.02, ey, z, 0.8, 1.1, 1.02, mulc(skin, 0.93), 12, blink ? 8 : 4, { lat0: lid });
      if (!blink) { d.ow = 0; d.sph(C, ex + 0.66, ey - (ang ? 0.2 : 0.1), z - s * 0.24 + look, 0.13, sc ? 0.2 : 0.32, sc ? 0.19 : 0.29, '#0e0b12', 8, 5); }
      d.ow = 0; tr(t, ex + 0.42, ey + (ang ? 0.98 : sc ? 1.75 : 1.38), z * 1.04); mul(C, t, E); rotX(rm, s * (ang ? -0.42 : sc ? 0.3 : -0.14)); mul(E, rm, E);
      d.loft(E, [[0, 0, -0.85, 0, 0, 1, 0.2, 0.2], [0.12, 0.08, 0, 0, 0, 1, 0.27, 0.27], [0, 0, 0.85, 0, 0, 1, 0.18, 0.18]], 7, K(q.hair), { c0: 0.15, c1: 0.15, up: [1, 0, 0] });
    }
    // neus en mond
    d.ow = 0.62; d.sph(C, 3.0, 16.4, 0, 0.8, 0.66, 0.68, mixc(skin, [0.95, 0.35, 0.28], 0.14), 10, 7);
    d.ow = 0;
    if (ang || sc) { d.sph(C, 2.62, 15.0, 0, 0.42, ang ? 0.5 : 0.62, ang ? 1.0 : 0.6, '#3a1014', 10, 6); if (ang) { tr(t, 2.86, 15.2, 0); mul(C, t, E); d.box(E, 0.16, 0.16, 0.72, '#fdfaf2'); } }
    else { const mp = (z) => [2.93 - z * z * 0.32, 15.02 + 0.16 * z + z * z * 0.12, z]; const ps = [-1, -0.5, 0, 0.5, 1].map((k) => mp(k * 0.95 + 0.08)); d.loft(C, ps.map((p, i) => [p[0], p[1], p[2], -(i - 2) * 0.28, 0.08 + (i - 2) * 0.1, 1, i === 0 || i === 4 ? 0.09 : 0.13, 0.13]), 6, dark, { c0: 0.05, c1: 0.05, up: [1, 0, 0] }); }
    d.ow = 1;

    /* ---- ketting en trekkoordjes ---- */
    const strg = K('#efe9dc'); d.ow = 0;
    for (let s = -1; s <= 1; s += 2) { const sx = 0.12 * Math.sin(ph * 2 + s) * amp; d.loft(B, [[2.35, 14.0, s * 0.95, 0.1, -1, 0, 0.13, 0.13], [frontX(12.8) + 0.45, 12.9, s * 0.98, 0.2, -1, 0, 0.13, 0.13], [frontX(11.6) + 0.18 + sx, 11.7, s * 0.95, 0.1, -1, 0, 0.13, 0.13]], 6, strg, { c0: 0.05, c1: 0.05 }); d.sph(B, frontX(11.5) + 0.18 + sx, 11.45, s * 0.95, 0.2, 0.32, 0.2, '#b9b2c4', 6, 4); }
    if (q.acc.includes('chain')) {
      const gold = K('#f2b91e'), cp = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, f = Math.cos(a); cp.push(0.05 + (f > 0 ? 2.75 : 2.7) * f, 13.35 - (f > 0 ? 2.3 * Math.pow(f, 2.2) : 0), 2.72 * Math.sin(a) * (f > 0 ? 1 - 0.35 * f : 1)); }
      for (let i = 0; i < 18; i++) if (cp[i * 3] > 0.8) cp[i * 3] = Math.max(cp[i * 3], frontX(cp[i * 3 + 1]) * Math.sqrt(Math.max(0.2, 1 - Math.pow(cp[i * 3 + 2] / 3.3, 2))) + 0.22);
      d.ow = 0.5; d.gl = 1; d.loop(B, cp, 0.24, gold, 6);
      tr(t, frontX(10.5) + 0.36, 10.55, 0); mul(B, t, E); rotZ(rm, -PI / 2 + 0.06); mul(E, rm, E); d.tube(E, 0, 0, -0.16, 0.16, 0.78, 0.78, 0.78, 0.78, gold, null, 12, true, true); d.gl = 0; d.ow = 1;
    }
  }
  R.people = { can, draw, limb };
})();
