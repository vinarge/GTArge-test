/* GTArge - [NIEUW] ijsbaan in Tilly: twee ploegen, een puck en altijd twee spelers die met vuisten en sticks op de vuist gaan.
   Sla je een speler neer, dan laat hij zijn stick vallen: oprapen en je hebt een wapen ('stick' in game.js) dat overal werkt. Plek en afmetingen: city_tilly.js, beeld: r3d_ijs.js. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, X = GT.extras, A = GT.audio, pick = GT.pick, hyp = Math.hypot, PI = Math.PI;
  const HT = (skin, hair, style, o) => Object.assign({ skin, hair, style, shirt: '#1f4fb0', band: ['#ffd21f', '#fffaf0', '#ffd21f'], pants: '#16306e', sok: '#ffd21f', shoes: '#1b1822', cap: '#16306e', long: true, acc: ['ijshelm', 'schaats', 'handschoen'] }, o || {});
  const UIT = (skin, hair, style, o) => Object.assign({ skin, hair, style, shirt: '#f4f2ea', band: ['#c8202c', '#1b1822', '#c8202c'], pants: '#1b1822', sok: '#c8202c', shoes: '#1b1822', cap: '#c8202c', long: true, acc: ['ijshelm', 'schaats', 'handschoen'] }, o || {});
  const met = (f, a, ...r) => { const l = f(...r); l.acc = l.acc.concat(a); return l; };
  const LOOK = {
    t: [met(HT, ['beard'], '#e8c4a0', '#7a4a2a', 'short', { mouth: 3 }), HT('#f0d0b8', '#d8b868', 'matje'), met(HT, ['stache'], '#c68a5a', '#1a1410', 'short')],
    g: [met(UIT, ['stache'], '#f0d0b8', '#c8742a', 'short', { mouth: 3 }), UIT('#8a5a34', '#111111', 'short'), met(UIT, ['beard'], '#e0ac82', '#2a1c14', 'sluik')],
    kt: [HT('#e8bea0', '#5a4a3a', 'short', { fat: 2 })], kg: [UIT('#f0d0b8', '#8a8a88', 'short', { fat: 2 })],
  };
  const PLEK = { t: [[0.3, 0.6], [0.3, 0.36], [0.7, 0.42]], g: [[0.38, 0.62], [0.35, 0.66], [0.68, 0.6]], kt: [[0.5, 0.115]], kg: [[0.5, 0.885]] };   // deel van breedte en lengte
  const vrij = (e) => !e.dead && !e.rm && (e.state === 'walk' || e.state === 'idle') && !e.hostile && !(e.stunT > 0) && !e.crab && !e.earBy && !e.towBy && !(e.valT > S.time);
  const ploeg = (e) => e.hb.charAt(e.hb.length - 1), dirVan = (c, s) => (Math.abs(c) > Math.abs(s) ? (c > 0 ? 'r' : 'l') : s > 0 ? 'd' : 'u');
  const richt = (e, w, dt, v) => { if (e.hd == null) e.hd = w; e.hd += GT.clamp(GT.angDiff(e.hd, w), -v * dt, v * dt); e.dir = dirVan(Math.cos(e.hd), Math.sin(e.hd)); e.ha = e.hd; e.haD = e.dir; };
  const kijk = (e, x, y, dt) => richt(e, Math.atan2(y - e.y, x - e.x), dt, 6);
  /* schaatsen: trekt langzaam op en glijdt door */
  const glij = (e, tx, ty, v, dt) => {
    const dx = tx - e.x, dy = ty - e.y, d = hyp(dx, dy) || 1, k = Math.min(1, dt * 2.6), w = Math.min(v, d * 2.4); e.sx = (e.sx || 0) + (dx / d * w - (e.sx || 0)) * k; e.sy = (e.sy || 0) + (dy / d * w - (e.sy || 0)) * k;
    if (GT.moveEnt(e, e.sx, e.sy, dt, 3.8)) { e.sx *= 0.6; e.sy *= 0.6; } const s = hyp(e.sx, e.sy); if (s > 6) { richt(e, Math.atan2(e.sy, e.sx), dt, 7); e.anim += dt * (2 + s * 0.06); }
  };
  const rem = (e, dt) => { const k = Math.exp(-dt * 2.2); e.sx = (e.sx || 0) * k; e.sy = (e.sy || 0) * k; if (Math.abs(e.sx) + Math.abs(e.sy) > 2) GT.moveEnt(e, e.sx, e.sy, dt, 3.8); };
  const op = (C, x, y, m) => x > C.x0 - m && x < C.x1 + m && y > C.y0 - m && y < C.y1 + m;
  const opnieuw = (C) => { Object.assign(C.puck, { x: C.x, y: C.y, vx: 0, vy: 0, net: 0, cd: 0.6 }); };
  const schiet = (C, a, v) => { const b = C.puck; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.cd = 0.4; if (hyp(b.x - S.p.x, b.y - S.p.y) < 240) A.sfx('klap', { x: b.x, y: b.y, v: 0.5 }); };

  function puckStap(C, dt) {
    const b = C.puck, sp = hyp(b.vx, b.vy), n = Math.max(1, Math.ceil(sp * dt / 3)), h = dt / n, R = C.r - 2; b.cd = Math.max(0, b.cd - dt);
    if (b.net) { b.net -= dt; if (b.net <= 0) opnieuw(C); return; }
    for (let i = 0; i < n; i++) {
      const oy = b.y; b.x += b.vx * h; b.y += b.vy * h;
      for (const s of [-1, 1]) { const gy = s < 0 ? C.g0 : C.g1; if ((oy - gy) * s <= 0 && (b.y - gy) * s > 0 && Math.abs(b.x - C.x) < 11) { b.y = gy + s * 3.5; b.vx = b.vy = 0; b.net = 1.8; juich(C, s < 0 ? 'g' : 't'); return; }
        if (Math.abs(b.x - C.x) < 13 && (b.y - gy) * s > 0 && (b.y - gy) * s < 9) { b.vx = (b.x < C.x ? -1 : 1) * Math.max(30, Math.abs(b.vx)); b.x = C.x + (b.x < C.x ? -13 : 13); } }
      if (b.x < C.x0 + 2) { b.x = C.x0 + 2; b.vx = Math.abs(b.vx) * 0.7; } if (b.x > C.x1 - 2) { b.x = C.x1 - 2; b.vx = -Math.abs(b.vx) * 0.7; } if (b.y < C.y0 + 2) { b.y = C.y0 + 2; b.vy = Math.abs(b.vy) * 0.7; } if (b.y > C.y1 - 2) { b.y = C.y1 - 2; b.vy = -Math.abs(b.vy) * 0.7; }
      const hx = GT.clamp(b.x, C.x0 + C.r, C.x1 - C.r), hy = GT.clamp(b.y, C.y0 + C.r, C.y1 - C.r), dx = b.x - hx, dy = b.y - hy, d = hyp(dx, dy); if (dx && dy && d > R) { const ux = dx / d, uy = dy / d, v = b.vx * ux + b.vy * uy; b.x = hx + ux * R; b.y = hy + uy * R; if (v > 0) { b.vx -= 1.7 * v * ux; b.vy -= 1.7 * v * uy; } }   // ronde hoeken
    }
    const w = Math.exp(-dt * 0.55); b.vx *= w; b.vy *= w;
    const P = S.p.car || S.p, d = hyp(b.x - P.x, b.y - P.y); if (d < (S.p.car ? 14 : 6) && !b.cd) schiet(C, Math.atan2(b.y - P.y, b.x - P.x), 110);
  }
  function juich(C, k) { let n = 0; for (const e of C.L) if (ploeg(e) === k && vrij(e) && !(C.F && C.F[k] === e)) { e.juich = S.time + 2 + Math.random(); e.atkT = 0; if (hyp(e.x - S.p.x, e.y - S.p.y) < 240) A.sfx('juich' + (n++ % 4), { x: e.x, y: e.y, v: 0.8, delay: n * 0.12 }); } }
  /* jij mept met je stick: ligt de puck voor je, dan gaat hij weg */
  X.puckKlap = function (x, y) { const C = S.M && S.M.ijs, b = C && C.puck, p = S.p; if (b && !b.net && hyp(b.x - x, b.y - y) < 20) schiet(C, Math.atan2(p.fy, p.fx), 330); };

  X.ijsStap = function (dt) {
    const C = S.M && S.M.ijs; if (!C || hyp(C.x - S.p.x, C.y - S.p.y) > 600) return; if (!C.puck) { C.puck = { cd: 0 }; opnieuw(C); C.F = {}; C.vT = 7; }
    C.L = S.peds.filter((e) => e.hb && !e.dead && !e.rm); puckStap(C, dt);
    /* de vechtersbazen: per ploeg een; ligt hij knock-out of is hij weg, dan neemt de dichtstbijzijnde ploeggenoot het over */
    for (const k of ['t', 'g']) { const f = C.F[k]; if (f && !f.dead && !f.rm && S.peds.includes(f) && f.state !== 'flee' && f.state !== 'fight' && !f.hostile) continue; let m = null, bd = 1e9; for (const e of C.L) if (e.hb === k && vrij(e)) { const d = hyp(e.x - C.vx, e.y - C.vy); if (d < bd) { bd = d; m = e; } } C.F[k] = m; }
    C.vT -= dt; if (C.vT <= 0) { C.vuist = !C.vuist; C.vT = C.vuist ? 6 : 8; }   // om en om: sticks neer en met de vuist, of meppen met de stick
    for (const e of C.L) e.vuist = !!C.vuist && (C.F.t === e || C.F.g === e) && e.bijV;
    for (const k of ['t', 'g']) { let best = null, bd = 1e9; for (const e of C.L) if (e.hb === k && e !== C.F[k] && vrij(e)) { const d = hyp(e.x - C.puck.x, e.y - C.puck.y) - (C['p' + k] === e ? 14 : 0); if (d < bd) { bd = d; best = e; } } C['p' + k] = best; }
  };
  /* true = verder bijwerken overslaan */
  X.ijsTick = function (e, dt) {
    const C = S.M && S.M.ijs; if (!C || !C.puck || !C.L) return false; if (e.state === 'fight' && hyp(S.p.x - e.x, S.p.y - e.y) > 150) { e.state = 'walk'; e.hostile = false; }
    if (e.state !== 'walk' && e.state !== 'idle') { e.vuist = e.bijV = false; return false; }
    e.state = 'walk'; e.vx = e.vy = 0; e.schopCd = Math.max(0, (e.schopCd || 0) - dt); if (e.valT > S.time) { rem(e, dt); return true; }
    const b = C.puck, k = ploeg(e), s = k === 't' ? 1 : -1;   // de thuisploeg speelt naar beneden (y omhoog)
    if (!op(C, e.x, e.y, -3)) { e.bijV = false; const q = C.poort; if (e.y > C.y1 - 4) glij(e, q.x, e.y > C.y1 + 8 && Math.abs(e.x - q.x) > 8 ? C.y1 + 14 : C.y1 - 16, 50, dt); else { const w = GT.navTarget('foot', e.x, e.y, 3.5, C.x, C.y); glij(e, w.x, w.y, 45, dt); } return true; }   // van het ijs geraakt: terug door de poort
    const F = C.F || {}, v = F[k] === e ? F[k === 't' ? 'g' : 't'] : null;
    if (F[k] === e) {
      if (!v || !v.hb) { e.bijV = false; rem(e, dt); kijk(e, b.x, b.y, dt); return true; }
      const qx = C.vx + (k === 't' ? -6 : 6), qy = C.vy, d = hyp(qx - e.x, qy - e.y); e.bijV = d < 7;
      if (!e.bijV) { glij(e, qx, qy, 55, dt); return true; }
      const a = Math.atan2(v.y - e.y, v.x - e.x), zw = Math.sin(S.time * 6 + e.id) * 5; e.sx = (qx - e.x) * 3 + Math.cos(a) * zw; e.sy = (qy - e.y) * 3 + Math.sin(a) * zw; GT.moveEnt(e, e.sx, e.sy, dt, 3.2); richt(e, a, dt, 9); e.angry = 1;
      e.bT = (e.bT == null ? Math.random() : e.bT) - dt;
      if (e.bT <= 0 && !(e.atkT > 0) && v.bijV && !(v.valT > S.time)) { const st = !e.vuist, kk = st ? 'sk' : pick(['pr', 'pl', 'pr']); e.atkK = kk; e.atkDur = e.atkT = st ? 0.5 : 0.34; e.atkAng = a; e.hitIn = 0; e.bHit = st ? 0.23 : 0.1; e.bT = (st ? 1 : 0.5) + Math.random() * 0.9; if (st && hyp(e.x - S.p.x, e.y - S.p.y) < 200) A.sfx('whoosh', { x: e.x, y: e.y, v: 0.5 }); }
      if (e.bHit > 0) { e.bHit -= dt; if (e.bHit <= 0 && !v.dead && hyp(v.x - e.x, v.y - e.y) < 20) {
        v.hitT = 0.14; const st = e.atkK === 'sk', dicht = hyp(e.x - S.p.x, e.y - S.p.y) < 260; if (dicht) A.impact(st ? 'klap' : 'slag', v, { v: 0.5 }); GT.puff((e.x + v.x) / 2, (e.y + v.y) / 2 - 10, '#e8f4fa', 4, 34, 0.35, 1); if (Math.random() < 0.3) GT.floatText(v.x, v.y, pick(['POW', 'BAM', 'AU', 'KLAP']), '#ffe070', 22);
        if (Math.random() < (st ? 0.22 : 0.1)) { v.valT = S.time + 1.7 + Math.random(); v.rug = true; v.hd = v.ha = a + PI; v.haD = v.dir; v.atkT = 0; v.sx = Math.cos(a) * 42; v.sy = Math.sin(a) * 42; } } }
      return true;
    }
    e.angry = 0; e.bijV = false;
    if (e.juich > S.time) { rem(e, dt); return true; }
    if (e.hb.charAt(0) === 'k') {   // keepers schuiven mee voor hun doel
      const gy = k === 't' ? C.g0 + 5 : C.g1 - 5, tx = C.x + GT.clamp((b.x - C.x) * 0.3, -8, 8), d = hyp(tx - e.x, gy - e.y); if (d > 22) glij(e, tx, gy, 45, dt); else { if (d > 1.5) GT.moveEnt(e, (tx - e.x) * 1.6, (gy - e.y) * 1.6, dt, 3.2); kijk(e, b.x, b.y, dt); }
      if (!b.cd && !b.net && hyp(b.x - e.x, b.y - e.y) < 6.5 && Math.random() < 0.7) { schiet(C, s * PI / 2 + (Math.random() - 0.5) * 2, 150); e.atkK = 'sk'; e.atkDur = e.atkT = 0.5; } return true;
    }
    if (C['p' + k] === e && !b.net) {
      const d = hyp(b.x - e.x, b.y - e.y), gy = s > 0 ? C.g1 : C.g0;
      if (d < 9 && !b.cd && !(e.schopCd > 0)) {   // puck aan de stick: van dichtbij schieten, anders een stuk vooruit of een pass
        const ver = Math.abs(gy - b.y), ma = C.L.find((o) => o.hb === k && o !== e && C.F[k] !== o && vrij(o)); e.schopCd = 0.5;
        if (ver < 110) { schiet(C, Math.atan2(gy - b.y, C.x + (Math.random() - 0.5) * 30 - b.x), 260); e.atkK = 'sk'; e.atkDur = e.atkT = 0.5; } else if (ma && Math.random() < 0.45) schiet(C, Math.atan2(ma.y + s * 26 - b.y, ma.x - b.x), 170); else schiet(C, Math.atan2(gy - b.y, C.x + (Math.random() - 0.5) * 90 - b.x), 92);
      } else glij(e, b.x + b.vx * 0.3, b.y + b.vy * 0.3, 78, dt); return true;
    }
    const q = PLEK[k][e.hbi], tx = C.x0 + (C.x1 - C.x0) * (q[0] > 0.5 ? 0.72 : 0.5), ty = GT.clamp(b.y - s * (e.hbi * 12 - 30) + (C.y - b.y) * 0.3, C.y0 + 40, C.y1 - 40), d = hyp(tx - e.x, ty - e.y); if (d > 14) glij(e, tx, ty, 52, dt); else { rem(e, dt); kijk(e, b.x, b.y, dt); } return true;
  };

  const oud = GT.fillPopulation;
  GT.fillPopulation = function (initial) {
    const C = S.M && S.M.ijs; if (!C) return oud(initial);
    const P = S.p.car || S.p, view = Math.max(GT.view.w, GT.view.h) * 0.6, dC = hyp(C.x - P.x, C.y - P.y), ver = (x, y) => { const d = hyp(x - P.x, y - P.y); return d < 520 && (initial || !C.was || d > view + 10); }; if (dC > 900) C.was = false;
    for (const k in LOOK) LOOK[k].forEach((look, i) => { const x = C.x0 + (C.x1 - C.x0) * PLEK[k][i][0], y = C.y0 + (C.y1 - C.y0) * PLEK[k][i][1]; if (!ver(x, y) || S.peds.some((e) => e.hb === k && e.hbi === i && !e.rm)) return; const e = GT.spawnPed('civ', x, y, { look }); e.hb = k; e.hbi = i; e.drop = 'stick'; });
    if (dC < 520) C.was = true; const n = S.peds.length, r = oud(initial); for (let i = S.peds.length - 1; i >= n; i--) { const e = S.peds[i]; if (e && !e.hb && e.kind === 'civ' && op(C, e.x, e.y, 6)) S.peds.splice(i, 1); } return r;   // gewone voorbijgangers staan niet zomaar op het ijs
  };
})();
