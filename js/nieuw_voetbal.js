/* GTArge - [NIEUW] voetbalclub Berndijk (De Kets): wedstrijd waarin een speler de scheidsrechter achternazit en een kale speler tegenstanders kopstoten geeft, plus een vechtpartij bij de kantine. Geen nieuwe teksten.
   [NIEUW] Zelf voetballen: bij de bal wordt de actieknop 'Dribble' (vasthouden), tijdens het dribbelen 'Schiet' (loslaten). Het schot gaat hard en op hoofdhoogte vooruit, overal in het dorp. Twee keepers die er niets van kunnen, juichende spelers en wissels. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, X = GT.extras, A = GT.audio, pick = GT.pick, hyp = Math.hypot, PI = Math.PI;
  const BD = (skin, hair, style, acc) => ({ skin, hair, style, shirt: '#c8202c', streep: '#1b1822', pants: '#1b1822', kous: '#c8202c', shoes: '#1b1822', long: false, acc: acc || [] });
  const TG = (skin, hair, style, acc) => ({ skin, hair, style, shirt: '#58b8e0', pants: '#f4f2ea', kous: '#58b8e0', shoes: '#2a2630', long: false, acc: acc || [] });
  const LOOK = {
    thuis: [BD('#e8c4a0', '#7a4a2a', 'short'), BD('#c68a5a', '#1a1410', 'wild'), BD('#f0d0b8', '#d8b868', 'matje', ['stache'])], gast: [TG('#e8c4a0', '#4a3a2a', 'short'), TG('#8a5a34', '#111111', 'afro'), TG('#f0d0b8', '#c8742a', 'wild'), TG('#e0ac82', '#2a1c14', 'comb')],
    jaag: [Object.assign(BD('#f0c8a8', '#d8b04a', 'matje', ['chain']), { thin: true, maat: 0.88, pants: '#2a2f3c', kous: null })]   /* jongen uit Kaatsheuvel: matje, kettinkje, trainingsbroek */, kaal: [Object.assign(BD('#e8b494', '#2a1c14', 'bald'), { mouth: 3 })], 
    keepT: [{ skin: '#e8bea0', hair: '#5a4a3a', style: 'krans', shirt: '#1b1822', streep: '#c8202c', pants: '#1b1822', kous: '#c8202c', shoes: '#1b1822', long: true, fat: 2, acc: ['stache', 'handschoen'] }], keepG: [{ skin: '#f0d0b8', hair: '#c8a060', style: 'comb', shirt: '#f08a2a', pants: '#1b1822', kous: '#f08a2a', shoes: '#2a2630', long: true, thin: true, acc: ['glasses', 'handschoen'] }],
    wisT: [BD('#c68a5a', '#1a1410', 'short'), BD('#f0d0b8', '#a8a8a8', 'comb', ['beard']), BD('#e0ac82', '#7a4a2a', 'sluik')], wisG: [TG('#f0d0b8', '#d8b868', 'short'), TG('#8a5a34', '#111111', 'short')],
    scheids: [{ skin: '#f0d0b8', hair: '#8a8a88', style: 'krans', shirt: '#e8dc3a', pants: '#1b1822', kous: '#1b1822', shoes: '#1b1822', long: false, thin: true, acc: ['stache'] }],
  };
  /* thuisplekken op het veld, als deel van lengte en breedte */
  const PLEK = { thuis: [[0.2, 0.5], [0.4, 0.25], [0.42, 0.75]], gast: [[0.8, 0.5], [0.62, 0.22], [0.6, 0.78], [0.55, 0.5]], jaag: [[0.3, 0.12]], kaal: [[0.5, 0.35]], scheids: [[0.36, 0.12]], keepT: [[0.016, 0.5]], keepG: [[0.984, 0.5]], wisT: [[0.27, 1.028], [0.32, 1.03], [0.37, 1.026]], wisG: [[0.63, 1.028], [0.68, 1.03]] };
  const vrij = (e) => !e.dead && !e.rm && (e.state === 'walk' || e.state === 'idle') && !e.hostile && !(e.stunT > 0) && !e.crab && !e.earBy && !(e.valT > S.time);
  const loop = (e, tx, ty, v, dt) => {   // draait vloeiend bij en loopt altijd in zijn kijkrichting
    const w = Math.atan2(ty - e.y, tx - e.x); if (e.hd == null) e.hd = w; const da = GT.angDiff(e.hd, w); e.hd += GT.clamp(da, -7 * dt, 7 * dt); if (Math.abs(da) > 1.2) v *= 0.5;
    const c = Math.cos(e.hd), s = Math.sin(e.hd); GT.moveEnt(e, c * v, s * v, dt, 3.8); e.anim += dt * (v > 50 ? 12 : 7); e.dir = Math.abs(c) > Math.abs(s) ? (c > 0 ? 'r' : 'l') : s > 0 ? 'd' : 'u'; e.ha = e.hd; e.haD = e.dir;
  };
  const kijk = (e, x, y, dt) => { const w = Math.atan2(y - e.y, x - e.x); if (e.hd == null) e.hd = w; e.hd += GT.clamp(GT.angDiff(e.hd, w), -6 * dt, 6 * dt); const c = Math.cos(e.hd), s = Math.sin(e.hd); e.dir = Math.abs(c) > Math.abs(s) ? (c > 0 ? 'r' : 'l') : s > 0 ? 'd' : 'u'; e.ha = e.hd; e.haD = e.dir; };

  function schop(C, e, tx, ty, kr) {
    const b = C.bal, a = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - 0.5) * 0.5; b.vx = Math.cos(a) * kr; b.vy = Math.sin(a) * kr; b.vh = kr * (0.1 + Math.random() * 0.3); b.cd = 0.45; b.schot = 0; b.vol = 0;
    if (e) { e.atkK = 'k1'; e.atkDur = 0.34; e.atkT = 0.34; e.atkAng = a; e.schopCd = 0.8; } if (hyp(b.x - S.p.x, b.y - S.p.y) < 240) A.sfx('klap', { x: b.x, y: b.y, v: 0.45 });
  }
  /* ---------- zelf voetballen ---------- */
  const SCHOT = 345, HOOFD = 11.8;   // snelheid en hoogte van je schot
  const binnen = (C, x, y, m) => x > C.x0 - m && x < C.x1 + m && y > C.y0 - m && y < C.y1 + m;
  X.balActie = function (p, bd) {   // voor de actieknop: dichtbij de bal staat er Dribble
    const C = S.M && S.M.club, b = C && C.bal; if (!b || b.net || p.crab || p.ear || b.h > 12) return null;
    const d = hyp(b.x - p.x, b.y - p.y); if (d > 20 || d - 6 > bd) return null; return { d: d - 6, prompt: 'Dribble', knop: 'DRIBBLE', act: () => { C.man = true; C.manT = 0; b.vrij = true; b.vol = 0; b.schot = 0; } };
  };
  X.dribbelt = () => !!(S.M && S.M.club && S.M.club.man);
  function terug(C) { const b = C.bal; Object.assign(b, { x: C.x, y: C.y, vx: 0, vy: 0, h: 14, vh: 0, vol: 0, schot: 0, net: 0, vrij: false, weg: 0, plons: 0 }); C.goalT = 0; C.man = false; }
  function dribbel(C, dt) {
    const b = C.bal, p = S.p, l = hyp(p.fx, p.fy) || 1, fx = p.fx / l, fy = p.fy / l; C.manT += dt;
    if (p.car || p.crab || p.ear || p.hp <= 0 || p.jat) { C.man = false; b.vx = b.vy = 0; return; }
    if (!GT.input.down.act) {   // losgelaten: schieten
      C.man = false; if (GT.solidAt(S.M, b.x, b.y)) { b.x = p.x + fx * 2; b.y = p.y + fy * 2; } let a = Math.atan2(fy, fx), bm = 0.15; if (binnen(C, p.x, p.y, 0) && Math.abs(fx) > 0.3) { const ty = b.y + fy / fx * ((fx > 0 ? C.x1 : C.x0) - b.x); if (Math.abs(ty - C.y) < 21) bm = 0.05; } for (const e of S.peds) {   // klein beetje richthulp naar een hoofd
        if (e.dead || e.inCar || e.rm || e.snel || e.valT > S.time || e.vb && e.vb.indexOf('wis') === 0) continue; const dx = e.x - p.x, dy = e.y - p.y, d = hyp(dx, dy); if (d > 200 || d < 12) continue; const q = GT.angDiff(Math.atan2(fy, fx), Math.atan2(dy, dx)); if (Math.abs(q) < bm) { bm = Math.abs(q); a = Math.atan2(fy, fx) + q; } }
      b.vx = Math.cos(a) * SCHOT; b.vy = Math.sin(a) * SCHOT; b.vh = 0; b.vol = 0.95; b.schot = 1; b.cd = 0.55; b.weg = 0;
      p.atkK = 'k1'; p.atkDur = 0.34; p.atkT = Math.max(p.atkT, 0.34); A.sfx('trap', { x: p.x, y: p.y }); if (GT.feel) GT.feel.ster(b.x, b.y, 5, 9); return;
    }
    const v = hyp(p.x - (C.px == null ? p.x : C.px), p.y - (C.py == null ? p.y : C.py)) / Math.max(dt, 0.001); C.px = p.x; C.py = p.y; C.tik = (C.tik || 0) + dt * (v > 20 ? 8 : 0);
    let r = 7 + (v > 20 ? 3.2 * Math.abs(Math.sin(C.tik)) : 0); while (r > 3 && GT.solidAt(S.M, p.x + fx * r, p.y + fy * r)) r -= 1;
    const k = Math.min(1, dt * 20), nx = b.x + (p.x + fx * r - b.x) * k, ny = b.y + (p.y + fy * r - b.y) * k; b.rol = (b.rol || 0) - hyp(nx - b.x, ny - b.y) / 1.9; b.x = nx; b.y = ny; b.h += (0 - b.h) * k; b.vx = fx * 8; b.vy = fy * 8; b.vh = 0; b.cd = 0.3; b.weg = 0;
  }
  /* bal tegen een hoofd: plat. Op het veld hoort dat erbij, daarbuiten is het gewoon mishandeling */
  function raak(C, e) {
    const b = C.bal, l = hyp(b.vx, b.vy) || 1, ux = b.vx / l, uy = b.vy / l, keep = e.vb === 'keepT' || e.vb === 'keepG', veld = !!(e.vb || e.club);
    if (!veld) { GT.hurtPed(e, Math.min(6, Math.max(0, e.hp - 2)), 'p', ux * 50, uy * 50, 'slap'); GT.crime(e.kind === 'cop' || e.kind === 'me' ? 'copassault' : 'assault', e.x, e.y, e); } else A.impact('klap', e, {});
    A.sfx('trap', { x: e.x, y: e.y }); e.hitT = 0.15; e.atkT = 0; e.poseAng = null; e.valT = S.time + 2.4 + Math.random(); if (!veld) e.stunT = e.valT - S.time; e.rug = true; e.hd = e.ha = Math.atan2(-uy, -ux); e.haD = e.dir; if (e._r) e._r.ang = e.hd;
    GT.floatText(e.x, e.y, pick(['POW', 'BAM', 'AU', 'KLAP']), '#ffe070', 22); if (GT.feel) GT.feel.stop(45);
    if (keep) { b.vx *= 0.85; b.vy *= 0.85; } else { b.vx *= -0.22; b.vy *= -0.22; b.vh = 45; b.vol = 0; b.schot = 0; }   // een keeper houdt hem zelfs met zijn hoofd niet tegen
  }
  function koppen(C) {
    const b = C.bal; if (!b.schot || b.h < 6.5 || b.h > 17 || b.vx * b.vx + b.vy * b.vy < 12000) return;
    for (const e of S.peds) { if (e.dead || e.inCar || e.rm || e.snel || e.crab || e.earBy || e.towBy || e.valT > S.time || e.sleeping || e.state === 'sit') continue; if (Math.abs(e.x - b.x) < 5 && Math.abs(e.y - b.y) < 5 && hyp(e.x - b.x, e.y - b.y) < 4.8) { raak(C, e); return; } }
    const c = X.rijderBij(b.x, b.y, 2); if (c && c !== S.p.car && c.driver === 'ai') { const l = hyp(b.vx, b.vy) || 1, e = X.rijderEraf(c, 6, 'p', b.vx / l * 60, b.vy / l * 60, 'slap'); e.rug = true; A.sfx('trap', { x: c.x, y: c.y }); b.vx *= -0.22; b.vy *= -0.22; b.vh = 45; b.vol = 0; b.schot = 0; }
  }
  function scoort(C, links) {   // jij scoort: de ploeg die dat doel aanvalt juicht, met zijn wissels langs de lijn
    const wie = links ? ['gast', 'wisG'] : ['thuis', 'kaal', 'jaag', 'wisT']; let n = 0; C.bal.schot = 0;
    for (const e of S.peds) if (wie.indexOf(e.vb) >= 0 && !e.dead && !e.rm && !(e.valT > S.time) && (e.state === 'walk' || e.state === 'idle')) { e.juich = S.time + 3.6 + Math.random() * 1.6; e.atkT = 0; if (n < 7) A.sfx('juich' + (n % 4), { x: e.x, y: e.y, v: 1.15, delay: 0.05 + n * 0.13 + Math.random() * 0.1 }); if (n < 4) A.sfx('juich' + ((n + 2) % 4), { x: e.x, y: e.y, v: 0.9, delay: 1.5 + n * 0.3 }); n++; }
    C.goalT = -2.2;   // de bal blijft even in het net liggen
  }
  function balStap(C, dt) {
    const b = C.bal, P = S.p.car || S.p, M = S.M; b.cd = Math.max(0, (b.cd || 0) - dt); if (C.man) { dribbel(C, dt); if (C.man) return; } else C.px = C.py = null;
    if (b.plons > 0) { b.plons -= dt; if (b.plons <= 0) terug(C); return; }
    const sp = hyp(b.vx, b.vy), n = Math.max(1, Math.ceil(sp * dt / 3.5)), h = dt / n, my = C.y;
    for (let i = 0; i < n; i++) {
      const ox = b.x, oy = b.y; b.x += b.vx * h; b.y += b.vy * h;
      if (b.vol > 0) { b.vol -= h; b.h += (HOOFD - b.h) * Math.min(1, h * 15); b.vh = 0; } else { b.h += b.vh * h; b.vh -= 130 * h; if (b.h <= 0) { b.h = 0; b.vh = b.vh < -14 ? -b.vh * 0.55 : 0; } }
      if (b.net) { const s = b.net; if (s < 0 ? b.x < C.x0 - 7 : b.x > C.x1 + 7) { b.vx = b.vy = 0; b.vol = 0; } b.x = GT.clamp(b.x, C.x0 - 7, C.x1 + 7); if (Math.abs(b.y - my) > 21) { b.y = my + GT.clamp(b.y - my, -21, 21); b.vy *= -0.3; } if (s < 0 ? b.x > C.x0 - 2.5 : b.x < C.x1 + 2.5) b.vx *= 0.5; continue; }
      const lijn = ox >= C.x0 - 1 && b.x < C.x0 - 1 ? -1 : ox <= C.x1 + 1 && b.x > C.x1 + 1 ? 1 : 0;
      if (lijn && Math.abs(b.y - my) < 22 && b.h < 19) { b.net = lijn; b.vol = Math.min(b.vol || 0, 0.02); C.goalT = 0; if (b.schot) scoort(C, lijn < 0); continue; }   // over de lijn: het net vangt hem
      if (!b.vrij) { if (b.x < C.x0 + 3 && b.vx < 0 || b.x > C.x1 - 3 && b.vx > 0) if (Math.abs(b.y - my) > 22 || b.h > 19) b.vx *= -0.6; if (b.y < C.y0 + 3 && b.vy < 0 || b.y > C.y1 - 3 && b.vy > 0) b.vy *= -0.6; }
      else {
        if (M.nat && b.h < 1 && M.nat(b.x, b.y)) { b.vx = b.vy = 0; b.vol = 0; b.plons = 1.4; A.sfx('splash', { x: b.x, y: b.y }); GT.puff(b.x, b.y, '#d8f4f8', 8, 50, 0.5, 1.5, 1); return; }
        const vast = (x, y) => x < 7 || y < 7 || x > M.pw - 7 || y > M.ph - 7 || GT.solidAt(M, x, y) && !(M.nat && M.nat(x, y)) && (b.h < 9 || M.hit(x, y, true));
        if (vast(b.x, b.y)) { const vx = vast(b.x, oy), vy = vast(ox, b.y); if (vx || !vy) b.vx *= -0.45; if (vy || !vx) b.vy *= -0.45; b.x = ox; b.y = oy; b.schot = 0; b.vol = 0; if (sp > 70) A.sfx('klap', { x: b.x, y: b.y, v: 0.6 }); }
        else if (b.h < 10 || b.schot) { const cs = S.cars.find((c) => Math.abs(c.x - b.x) < 34 && Math.abs(c.y - b.y) < 34 && !(c.laag && !b.h) && GT.carEdgeDist(c, b.x, b.y) < 1.5); if (cs && !b.cs) { const a = Math.atan2(b.y - cs.y, b.x - cs.x), v = Math.max(hyp(b.vx, b.vy) * 0.45, Math.abs(cs.sp || 0) * 1.15); if (b.h < 9) { b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.vh = v * 0.2; b.schot = 0; b.vol = 0; if (v > 40) A.sfx('klap', { x: b.x, y: b.y, v: 0.6 }); } } b.cs = !!cs; }
      }
      koppen(C);
    }
    const w = Math.exp(-dt * (b.vol > 0 ? 0.15 : b.h > 0.2 ? 0.25 : 1.1)); b.vx *= w; b.vy *= w; b.rol = (b.rol || 0) - hyp(b.vx, b.vy) * dt / 1.9; if (b.schot && sp < 60) b.schot = 0;
    if (b.net) { C.goalT = (C.goalT || 0) + dt; if (C.goalT > 1.6) terug(C); return; }
    if (b.vrij) {   // kwijt: dan ligt hij na een tijdje weer op de middenstip
      if (binnen(C, b.x, b.y, -3)) { if (sp < 70 && !b.schot) b.vrij = false; b.weg = 0; } else { const d = hyp(b.x - S.p.x, b.y - S.p.y); b.weg = (b.weg || 0) + dt * (d > 280 ? 8 : d > 70 ? 1 : 0); if (b.weg > 24 || d > 620) { terug(C); return; } }
    }
    const d = hyp(b.x - P.x, b.y - P.y), r = S.p.car ? 14 : 7; if (d < r && b.h < 12 && !b.cd && !GT.input.down.act) { const f = S.p.car ? Math.abs(S.p.car.sp) * 1.2 + 40 : IN() ? 175 : 95, a = Math.atan2(b.y - P.y, b.x - P.x); b.vx = Math.cos(a) * f; b.vy = Math.sin(a) * f; b.vh = f * 0.18; b.cd = 0.3; if (f > 60) A.sfx('klap', { x: b.x, y: b.y, v: 0.5 }); }   // jij mag ook meedoen
  }
  const IN = () => !!(GT.input && GT.input.down && GT.input.down.sprint);

  /* per beeld: bal, en wie er achter de bal aan mag */
  X.voetbalStap = function (dt) {
    const C = S.M && S.M.club; if (!C) return; const ver = hyp(C.x - S.p.x, C.y - S.p.y) > 640; if (ver && !(C.bal && (C.bal.vrij || C.man))) return;
    if (!C.bal) C.bal = { x: C.x, y: C.y, h: 0, vx: 0, vy: 0, vh: 0 };
    balStap(C, dt); if (ver) return; const veldbal = !C.bal.net && binnen(C, C.bal.x, C.bal.y, 4); C.L = S.peds.filter((e) => e.vb && !e.dead && !e.rm);
    for (const t of ['thuis', 'gast']) { let best = null, bd = 1e9; for (const e of C.L) if (e.vb === t && vrij(e)) { const d = hyp(e.x - C.bal.x, e.y - C.bal.y) - (e === C[t] ? 12 : 0); if (d < bd) { bd = d; best = e; } } C[t] = veldbal ? best : null; }
  };
  /* true = verder bijwerken overslaan */
  X.voetbalTick = function (e, dt) {
    const C = S.M && S.M.club; if (!C || !C.bal) { return false; }
    if (e.state === 'fight' && hyp(S.p.x - e.x, S.p.y - e.y) > 150) { e.state = 'walk'; e.hostile = false; }
    if (e.snel) {   // hij is overal te snel voor: komt er een vuist of een auto aan, dan schiet hij opzij
      const c = S.p.car, P = c || S.p, dx = e.x - P.x, dy = e.y - P.y, d = hyp(dx, dy) || 1, sp = c ? Math.abs(c.sp) : 0; if (e.state === 'fight') { e.state = 'walk'; e.hostile = false; }
      if (d < (c ? 24 + sp * 0.55 : S.p.atkT > 0 ? 30 : 15)) e.wegT = 0.45; const q = C.bal; if (q.schot && hyp(q.x - e.x, q.y - e.y) < 60) { const l = hyp(q.vx, q.vy) || 1, k = ((e.x - q.x) * -q.vy + (e.y - q.y) * q.vx) / l; if (Math.abs(k) < 12 && (e.x - q.x) * q.vx + (e.y - q.y) * q.vy > 0) { const z = k >= 0 ? 1 : -1; GT.moveEnt(e, -q.vy / l * z * 130, q.vx / l * z * 130, dt, 3.8); } }   // ook voor de bal
      if (e.wegT > 0) { e.wegT -= dt; e.state = 'walk'; let hx = dx / d, hy = dy / d; if (c && sp > 20) { const nx = -Math.sin(c.ang), ny = Math.cos(c.ang), k = nx * dx + ny * dy >= 0 ? 1 : -1; hx = nx * k; hy = ny * k; } if (e.x + hx * 20 < C.x0 || e.x + hx * 20 > C.x1) hx *= -0.3; if (e.y + hy * 20 < C.y0 || e.y + hy * 20 > C.y1) hy *= -0.3; GT.moveEnt(e, hx * 165, hy * 165, dt, 3.8); e.hd = Math.atan2(hy, hx); e.ha = e.hd; e.anim += dt * 16; return true; }
    }
    if (e.state !== 'walk' && e.state !== 'idle') return false;   // gevlucht of kwaad op jou: gewoon gedrag, daarna speelt hij weer mee
    e.state = 'walk'; e.vx = e.vy = 0; e.schopCd = Math.max(0, (e.schopCd || 0) - dt); if (e.duw) { const q = e.duw, v = q.t > 0.27 ? 0 : 70 * q.t / 0.27; q.t -= dt; GT.moveEnt(e, Math.cos(q.a) * v, Math.sin(q.a) * v, dt, 3.8); if (q.t <= 0) e.duw = null; } if (e.valT > S.time || e.staT > S.time) return true;   // staT: ziet de kopstoot te laat aankomen
    const L = C.L || [], b = C.bal, W = C.x1 - C.x0, H = C.y1 - C.y0;
    if (e.juich > S.time) { kijk(e, S.p.x, S.p.y, dt); return true; }   // doelpunt: springen met de armen in de lucht
    if (e.vb === 'wisT' || e.vb === 'wisG') { kijk(e, b.x, b.y, dt); return true; }
    if (e.vb === 'keepT' || e.vb === 'keepG') {
      const s = e.vb === 'keepT' ? -1 : 1, gx = s < 0 ? C.x0 + 6 : C.x1 - 6, ty = C.y + GT.clamp((b.y - C.y) * 0.22, -9, 9);
      if (s < 0) { e.shag = (e.shag || 0) + dt; if (e.shag > 3.4) { e.shag = 0; if (hyp(e.x - S.p.x, e.y - S.p.y) < 150) { A.sfx('exhale', { x: e.x, y: e.y, v: 0.7 }); if (Math.random() < 0.3) A.sfx('cough', { x: e.x, y: e.y, v: 0.8, delay: 0.7 }); } } }   // zware shag, de hele wedstrijd door
      const komt = b.vx * s > 90 && !b.net && !C.man && Math.abs(gx - b.x) < 125 && Math.abs(b.y + b.vy / (Math.abs(b.vx) || 1) * Math.abs(gx - b.x) - C.y) < 30;
      if (komt && !(e.dookT > S.time)) {   // hij ziet hem wel komen, maar dat helpt niet
        e.dookT = S.time + 3; const k = Math.random(), kant = b.y + b.vy / (Math.abs(b.vx) || 1) * Math.abs(gx - b.x) >= e.y ? -1 : 1;
        if (k < (s < 0 ? 0.45 : 0.6)) { e.hd = e.ha = kant * PI / 2; e.haD = e.dir; if (e._r) e._r.ang = e.hd; e.rug = false; e.valT = S.time + 2; e.duw = { a: kant * PI / 2, t: 0.34 }; return true; }   // duikt de verkeerde hoek in
        if (s > 0) { e.bang = S.time + 1.3; return true; }   // of duikt in elkaar
      }   // die van Berndijk neemt anders gewoon nog een trekje
      if (e.bang > S.time) return true;
      const d = hyp(gx - e.x, ty - e.y); if (d > 24) loop(e, gx, ty, 40, dt); else { kijk(e, b.x, b.y, dt); if (d > 2.5) { GT.moveEnt(e, (gx - e.x) / d * 15, (ty - e.y) / d * 15, dt, 3.8); e.anim += dt * 3; } } return true;
    }
    if (e.vb === 'scheids') {   // rent rondjes over het veld, met af en toe een haak naar binnen
      const j = L.find((o) => o.vb === 'jaag' && vrij(o)); e.th = e.th == null ? 3.6 : e.th; const f = (t) => { const r = 0.74 + 0.2 * Math.sin(t * 2.3); return [C.x + Math.cos(t) * W * 0.44 * r, C.y + Math.sin(t) * H * 0.42 * r]; }; let q = f(e.th); if (hyp(q[0] - e.x, q[1] - e.y) < 24) { e.th += 0.22; q = f(e.th); }
      if (!j || hyp(j.x - e.x, j.y - e.y) > 130) kijk(e, j ? j.x : b.x, j ? j.y : b.y, dt); else loop(e, q[0], q[1], 62, dt); return true;
    }
    if (e.vb === 'jaag') { const r = L.find((o) => o.vb === 'scheids' && !(o.state === 'flee')); if (!r) { kijk(e, b.x, b.y, dt); return true; } const d = hyp(r.x - e.x, r.y - e.y); loop(e, r.x, r.y, d > 26 ? 68 : d > 15 ? 62 : 52, dt); return true; }
    if (e.vb === 'kaal') {
      e.kopCd = Math.max(0, (e.kopCd || 0) - dt);
      if (e.kopIn > 0) { e.kopIn -= dt; const v = e.kopV; if (e.kopIn <= 0 && v && !v.dead && hyp(v.x - e.x, v.y - e.y) < 17) {   // raak: de tegenstander gaat plat en krabbelt na een paar tellen weer op
        const a = Math.atan2(v.y - e.y, v.x - e.x); v.valT = S.time + 2.4 + Math.random() * 1.6; v.hitT = 0.15; v.rug = true; v.hd = v.ha = a + PI; v.haD = v.dir; v.poseAng = null; v.duw = { a, t: 0.34 }; if (hyp(e.x - S.p.x, e.y - S.p.y) < 260) A.impact('slag', v, { v: 0.6 }); GT.puff((e.x + v.x) / 2, (e.y + v.y) / 2 - 12, '#ffe060', 6, 50, 0.35, 1); GT.floatText(v.x, v.y, pick(['POW', 'BAM', 'AU', 'KLAP']), '#ffe070', 22); } return true; }
      if (e.atkT > 0) return true;
      let v = null, bd = 1e9; for (const o of L) if (o.vb === 'gast' && vrij(o)) { const d = hyp(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; v = o; } }
      if (!v) { kijk(e, b.x, b.y, dt); return true; }
      if (bd < 11.5 && !(e.kopCd > 0)) { e.atkK = 'ks'; e.atkDur = 0.74; e.atkT = 0.74; e.atkAng = e.hd = Math.atan2(v.y - e.y, v.x - e.x); e.kopIn = 0.33; v.staT = S.time + 0.4; v.hd = v.ha = e.atkAng + PI; v.haD = v.dir; e.kopV = v; e.kopCd = 1.5; } else if (bd > 9 && !(e.kopCd > 0.8)) loop(e, v.x, v.y, 66, dt); else kijk(e, v.x, v.y, dt);
      return true;
    }
    const t = e.vb, s = t === 'thuis' ? 1 : -1;
    if (C[t] === e) {   // hij is het dichtst bij de bal: erheen en trappen richting het andere doel
      const d = hyp(b.x - e.x, b.y - e.y), gx = s > 0 ? C.x1 + 4 : C.x0 - 4; if (C.man && d < 17) { kijk(e, b.x, b.y, dt); return true; } if (d < 8 && b.h < 8 && !b.cd && !b.net && !(e.schopCd > 0)) { const dg = Math.abs(gx - b.x); if (dg < 150) schop(C, e, gx, C.y + (Math.random() - 0.5) * 50, 190); else { const m = L.filter((o) => o.vb === t && o !== e && vrij(o)); const o = m.length && Math.random() < 0.6 ? pick(m) : null; schop(C, e, o ? o.x + s * 20 : gx, o ? o.y : b.y + (Math.random() - 0.5) * 120, 130); } }
      else if (d > 5) loop(e, b.x + b.vx * 0.25, b.y + b.vy * 0.25, 60, dt); return true;
    }
    const q = PLEK[t][e.vbi], tx = C.x0 + W * GT.clamp(q[0] + (b.x - C.x) / W * 0.45, 0.06, 0.94), ty = C.y0 + H * GT.clamp(q[1] + (b.y - C.y) / H * 0.3, 0.08, 0.92), d = hyp(tx - e.x, ty - e.y);
    if (d > (e.hol ? 6 : 20)) { e.hol = true; loop(e, tx, ty, d > 50 ? 54 : 32, dt); } else { e.hol = false; kijk(e, b.x, b.y, dt); } return true;
  };

  const oud = GT.fillPopulation;
  GT.fillPopulation = function (initial) {
    const C = S.M && S.M.club;
    if (C) {
      const P = S.p.car || S.p, view = Math.max(GT.view.w, GT.view.h) * 0.6, ver = (x, y) => { const d = hyp(x - P.x, y - P.y); return d < 500 && (initial || !C.was || d > view + 10); }, dC = hyp(C.x - P.x, C.y - P.y);
      if (dC > 900) C.was = false;
      for (const k in LOOK) LOOK[k].forEach((look, i) => { const x = C.x0 + (C.x1 - C.x0) * PLEK[k][i][0], y = C.y0 + (C.y1 - C.y0) * PLEK[k][i][1]; if (!ver(x, y) || S.peds.some((e) => e.vb === k && e.vbi === i && !e.rm)) return; const e = GT.spawnPed('civ', x, y, { look }); e.vb = k; e.vbi = i; if (k === 'jaag') e.snel = true; });
      const V = S.peds.filter((e) => e.club && e.brawl && !e.dead && !e.rm); if (V.length < 4 && ver(C.k.x, C.k.y)) for (const [i, dy] of [[0, -26], [1, 22]]) {   // twee vechtende paren voor de kantine
        if (V.some((e) => e.club === i + 1)) continue; const p = [0, 1].map((n) => { const e = GT.spawnPed('civ', C.k.x + (n ? 5.5 : -5.5), C.k.y + dy + (n ? 2 : -2), { look: (n ? TG : BD)(pick(['#e8c4a0', '#e0ac82', '#c68a5a']), pick(['#2a1c14', '#7a4a2a', '#a8a8a8']), pick(['short', 'wild', 'comb'])) }); if (i) { e.look.kous = null; e.look.pants = '#2a4a8a'; } e.club = i + 1; e.bx = e.x; e.by = e.y; e.spd = 0; e.bT = Math.random(); return e; }); p[0].brawl = p[1]; p[1].brawl = p[0];
      }
      if (dC < 500) C.was = true;
    }
    return oud(initial);
  };
})();
