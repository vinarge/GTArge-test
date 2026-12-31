/* GTArge - F4: game feel. Hitstop, squash en stretch, stof, vonken, inslagsterren, snelheidslijnen en camerareacties.
   Haakt in op bestaande momenten (klap, botsing, ontploffing, landing) en gebruikt de bestaande geluiden. Verandert niets aan schade, snelheid of regels. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, cl = GT.clamp, PI2 = Math.PI * 2;
  const F = (GT.feel = { aan: true, stil: false, fov: 0, duik: 0, snel: 0 });
  /* wie in zijn systeem 'minder beweging' aan heeft staan, krijgt geen schuddende of inzoomende camera en geen snelheidslijnen */
  const rust = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const rnd = (a, b) => a + Math.random() * (b - a);
  let klok = 0, stop = 0, rem = 0, punch = 0, duik = 0, duikV = 0;

  /* ---------- hitstop: het beeld staat 45 tot 90 ms stil. main.js slaat zo lang de spellogica en de knopverwerking over, dus een druk op een knop blijft bewaard tot het verder gaat ---------- */
  F.stop = function (ms) {
    if (!F.aan || S.state !== 'play' || rem > 0) return;
    stop = Math.max(stop, cl(ms, 45, 90) / 1000);
  };
  F.wacht = function (dt) {   // true = dit beeld stilstaan
    if (stop > 0 && S.state === 'play') { stop -= dt; if (stop <= 0) { stop = 0; rem = 0.22; } F.stil = true; return true; }
    stop = 0; F.stil = false; return false;
  };

  /* ---------- squash en stretch: gedempte veer; a < 0 = platgedrukt, a > 0 = uitgerekt. De tekenlaag schaalt er alleen het model mee ---------- */
  F.veer = function (e, a, w, k) { if (e) e._sq = { t: klok, a, w: w || 26, k: k || 8 }; };
  F.maat = function (e) {   // hoogte-schaal van dit moment
    const q = e._sq; if (!q) return 1;
    const t = klok - q.t; if (t < 0 || t > 0.8) { e._sq = null; return 1; }
    return 1 + q.a * Math.exp(-q.k * t) * Math.cos(q.w * t);
  };

  /* ---------- eigen deeltjes: harde tekenfilmvormen die krimpen in plaats van vervagen ---------- */
  const P = (F.p = []), MAX = 90;
  const bij = (q) => { if (P.length >= MAX) P.shift(); q.t = 0; P.push(q); };
  const dichtbij = (x, y, r) => { const o = GT.ppos(); return o && Math.hypot(x - o.x, y - o.y) < r; };
  F.stof = function (x, y, n, s, spd, col, h) {
    const a0 = Math.random() * PI2;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2 + rnd(-0.3, 0.3), v = spd * rnd(0.7, 1.1); bij({ k: 'wolk', x, y, h: h || 1.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rnd(5, 11), g: 0, max: rnd(0.32, 0.5), s: s * rnd(0.75, 1.15), rem: 4.5, col: col || [0.93, 0.89, 0.8] }); }
  };
  F.ster = function (x, y, h, s, col) { bij({ k: 'ster', x, y, h, vx: 0, vy: 0, vh: 0, g: 0, max: 0.2, s, rem: 0, col: col || [1, 0.88, 0.3] }); };
  F.vonken = function (x, y, h, n, spd, dir) {
    for (let i = 0; i < n; i++) { const a = dir == null ? Math.random() * PI2 : dir + rnd(-0.9, 0.9), v = spd * rnd(0.5, 1.1); bij({ k: 'vonk', x, y, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rnd(20, 62), g: 190, max: rnd(0.28, 0.5), s: rnd(1.1, 1.8), rem: 0.6, col: Math.random() < 0.5 ? [1, 0.9, 0.45] : [1, 0.68, 0.2] }); }
  };

  /* ---------- momenten uit het spel ---------- */
  const wrap = (o, k, na, voor) => { const f = o[k]; if (!f) return; o[k] = function () { const v = voor ? voor.apply(this, arguments) : null, r = f.apply(this, arguments); if (F.aan) na(v, arguments); return r; }; };
  wrap(GT, 'hurtPed', (v, a) => {   // iemand krijgt een klap
    const e = a[0], src = a[2], snd = a[5]; if (!v || !e) return;
    const dood = !v.dood && e.dead, slag = snd !== 'bullet' && snd !== 'fire' && src !== 'boom';
    if (!dichtbij(e.x, e.y, 260)) return;
    F.veer(e, dood ? -0.24 : slag ? -0.17 : -0.08, 27, 8);
    const o = GT.ppos(), d = Math.hypot(e.x - o.x, e.y - o.y) || 1, ux = (o.x - e.x) / d, uy = (o.y - e.y) / d;
    if (slag) { const z = Math.random() < 0.5 ? 1 : -1; F.ster(e.x + ux * 3 - uy * z * 5, e.y + uy * 3 + ux * z * 5, 13.5, dood ? 15 : 11.5, dood ? [1, 1, 1] : null); }   // schuin naast het hoofd, zodat je eigen rug er niet voor staat
    if (dood) F.stof(e.x, e.y, 5, 4.2, 30);
    if (src === 'p' && slag) { F.stop(dood ? 90 : snd === 'kick' ? 65 : 50); punch = Math.max(punch, dood ? 1 : 0.5); }
    else if (src === 'p' && dood) F.stop(55);
    else if (src === 'car' && S.p.car && d < 40) { F.stop(dood ? 60 : 45); punch = Math.max(punch, 0.6); }
  }, (e) => (e && !e.dead ? { dood: false } : null));
  wrap(GT, 'hurtPlayer', (v, a) => {   // zelf geraakt
    const p = S.p; if (!v || !p || p.hp >= v.hp) return;
    if (!p.car) F.veer(p, -0.15, 27, 9);
    if (a[1] !== 'bullet' && a[1] !== 'boom') { F.ster(p.x, p.y, 11, 11, [1, 1, 1]); F.stop(55); }
    punch = Math.max(punch, 0.7);
  }, () => (S.p ? { hp: S.p.hp } : null));
  wrap(GT, 'explode', (v, a) => {
    const x = a[0], y = a[1], big = a[2], o = GT.ppos(), d = o ? Math.hypot(x - o.x, y - o.y) : 999; if (d > 420) return;
    F.ster(x, y, 9, big ? 66 : 48, [1, 0.95, 0.7]); F.stof(x, y, big ? 12 : 8, big ? 12 : 9, big ? 95 : 70, [0.62, 0.58, 0.62], 4); F.vonken(x, y, 8, big ? 12 : 8, 120);
    if (d < 190) { F.stop(90); punch = Math.max(punch, 1.6); }
  });
  /* botsing: hangt aan het bestaande geluid, dat al de plek en de kracht (i) meekrijgt */
  wrap(A, 'sfx', (v, a) => {
    if (a[0] !== 'crash' || !a[1] || a[1].x == null || S.state !== 'play') return;
    const o = a[1], i = cl(o.i == null ? 0.5 : o.i, 0, 1), c = S.cars.find((q) => q.x === o.x && q.y === o.y); if (!c || c.type === undefined || !dichtbij(o.x, o.y, 300)) return;
    const D = GT.CARS[c.type], s = c.sp < 0 ? -1 : 1, x = c.x + Math.cos(c.ang) * D.l * 0.5 * s, y = c.y + Math.sin(c.ang) * D.l * 0.5 * s;
    if (klok - (c._klap == null ? -9 : c._klap) < 0.18) return; c._klap = klok;
    F.veer(c, -0.05 - 0.13 * i, 24, 7);
    if (i > 0.16) { F.ster(x, y, 6, 9 + 17 * i); F.vonken(x, y, 4, 3 + Math.round(7 * i), 45 + 80 * i, c.ang + (s > 0 ? Math.PI : 0)); }
    if (i > 0.4) F.stof(x, y, 4, 5, 30);
    if (S.p.car === c && i > 0.2) { F.stop(45 + 45 * i); punch = Math.max(punch, 0.5 + i); }
  });

  /* ---------- elk beeld, alleen als het spel loopt ---------- */
  let lucht = false, valV = 0, stap = 0, rookT = 0, auto = null;
  F.tik = function (dt) {
    klok += dt; rem = Math.max(0, rem - dt);
    const p = S.p; if (!p) return;
    if (S.state === 'play' && F.aan) {
      if (!p.car) {
        const op = (p.z || 0) - (p.gz || 0) > 0.6;
        if (op && !lucht && p.vz > 60) { F.veer(p, 0.16, 15, 6); F.stof(p.x, p.y, 3, 2.6, 16, null, (p.gz || 0) + 1); }
        if (op) valV = Math.min(p.vz || 0, 0);
        if (!op && lucht) { const k = cl(-valV / 150, 0.4, 1.5); F.veer(p, -0.17 * k, 25, 9); F.stof(p.x, p.y, 5, 2.9 + k, 24 + 12 * k, null, (p.gz || 0) + 1); duikV -= 13 * k; }
        lucht = op;
        // rennen: elke voetstap een klein stofwolkje achter de hak
        if (!op && p.anim > 0 && GT.input.down.sprint) { const n = Math.floor(p.anim); if (n !== stap) { stap = n; const s = n % 2 ? 1 : -1; bij({ k: 'wolk', x: p.x - p.fx * 3 - p.fy * s * 1.4, y: p.y - p.fy * 3 + p.fx * s * 1.4, h: (p.gz || 0) + 0.9, vx: -p.fx * 12, vy: -p.fy * 12, vh: 6, g: 0, max: 0.36, s: 2.3, rem: 3, col: [0.93, 0.89, 0.8] }); } }
      } else lucht = false;
      // in- en uitstappen: de vering zakt even
      if (p.car !== auto) { const c = p.car || auto; if (c && !c.wreck && !c.rm) F.veer(c, -0.06, 20, 7); auto = p.car; }
      // slippende banden: tekenfilmrook achter de wielen
      rookT -= dt;
      if (rookT <= 0) { rookT = 0.08; let n = 0; for (const c of S.cars) { if (!c._skp || c.wreck || n > 2 || !dichtbij(c.x, c.y, 230)) continue; n++; const w = c._skp[(Math.random() * 2) | 0]; bij({ k: 'wolk', x: w[0], y: w[1], h: 1.4, vx: rnd(-8, 8), vy: rnd(-8, 8), vh: rnd(7, 13), g: 0, max: rnd(0.4, 0.62), s: rnd(3.6, 5.4), rem: 2, col: [0.94, 0.94, 0.97] }); } }
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.t += dt; if (q.t >= q.max) { P.splice(i, 1); continue; }
      const r = Math.exp(-q.rem * dt); q.vx *= r; q.vy *= r; q.vh -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.h = Math.max(0.5, q.h + q.vh * dt);
    }
    // camera
    const c = p.car, v = c ? Math.abs(c.sp || 0) : 0, doel = rust.matches || !F.aan ? 0 : c ? cl((v - 70) / 140, 0, 1) : (p.anim > 0 && GT.input.down.sprint ? 0.16 : 0);
    F.snel += (doel - F.snel) * Math.min(1, dt * (doel > F.snel ? 2.2 : 3.6));
    punch *= Math.exp(-9 * dt); F.fov = rust.matches ? 0 : 11 * F.snel - 2.6 * punch;
    duikV += (-duik * 190 - duikV * 19) * dt; duik += duikV * dt; F.duik = rust.matches ? 0 : cl(duik, -3, 3);
  };

  /* schudden: vloeiende ruis in plaats van elk beeld een willekeurige plek (dat leek op flikkeren). Geeft -0,5 tot 0,5 */
  F.schud = function (as) { if (rust.matches) return 0; const t = klok * 34 + as * 17.3; return 0.27 * Math.sin(t) + 0.16 * Math.sin(t * 1.73 + as) + 0.07 * Math.sin(t * 2.91 + 2 * as); };

  /* ---------- tekenen (vanuit r3d_dyn.js) ---------- */
  F.teken = function (fxA, uv, grond, nacht) {
    const dim = 1 - 0.42 * nacht, W = uv('wolk'), Z = uv('ster'), B = uv('bol');
    for (const q of P) {
      const k = q.t / q.max, gy = grond(q.x, q.y), c = q.k === 'wolk' ? [q.col[0] * dim, q.col[1] * dim, q.col[2] * dim] : q.col;
      if (q.k === 'wolk') { const s = q.s * (k < 0.25 ? 0.5 + 2 * k : 1 - Math.pow((k - 0.25) / 0.75, 2)); if (s > 0.15) fxA.sprite(q.x, gy + q.h + s * 0.3, q.y, s * 1.25, s * 1.25, W, c, 1); }
      else if (q.k === 'ster') { const s = q.s * (k < 0.3 ? 0.55 + 1.5 * k : 1 - Math.pow((k - 0.3) / 0.7, 3)); if (s > 0.3) fxA.sprite(q.x, gy + q.h, q.y, s, s, Z, c, 1); }
      else { const s = q.s * (1 - k * k); for (let i = 0; i < 3; i++) { const d = i * 0.011; fxA.sprite(q.x - q.vx * d, gy + Math.max(0.4, q.h - q.vh * d), q.y - q.vy * d, s * (1 - i * 0.24), s * (1 - i * 0.24), B, c, 1); } }
    }
  };
  /* snelheidslijnen aan de randen van het beeld: schuiven vloeiend naar buiten, dus geen geflits */
  const LN = Array.from({ length: 26 }, (_, i) => ({ a: (i + 0.5) / 26 * PI2 + ((i * 7919) % 13 - 6) * 0.017, f: ((i * 5381) % 97) / 97, v: 0.8 + ((i * 3571) % 53) / 80, b: 0.6 + ((i * 1597) % 41) / 50 }));
  F.lijnen = function (ctx, w, h) {
    const n = cl((F.snel - 0.42) / 0.5, 0, 1); if (n < 0.02 || !S.p || !S.p.car || S.state !== 'play') return;
    const cx = w / 2, cy = h * 0.46, R = Math.hypot(w, h) / 2; ctx.save(); ctx.fillStyle = '#ffffff';
    for (const l of LN) {
      const u = (l.f + klok * l.v * 1.5) % 1, r0 = R * (0.56 + 0.4 * u), len = R * 0.34 * n * (0.4 + u), c = Math.cos(l.a), s = Math.sin(l.a) * 0.86, b = l.b * 1.7 * (h / 360) * (0.5 + u);
      ctx.globalAlpha = 0.85 * n * Math.sin(Math.PI * Math.min(1, u * 1.02));
      ctx.beginPath(); ctx.moveTo(cx + c * r0, cy + s * r0); ctx.lineTo(cx + c * (r0 + len) - s * b, cy + s * (r0 + len) + c * b); ctx.lineTo(cx + c * (r0 + len) + s * b, cy + s * (r0 + len) - c * b); ctx.fill();
    }
    ctx.restore();
  };
  F.leeg = function () { P.length = 0; stop = 0; punch = 0; duik = duikV = 0; };
  wrap(GT, 'loadCity', F.leeg);
})();
