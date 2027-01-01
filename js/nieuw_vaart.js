/* GTArge - [NIEUW] varen in Tilly: de vrachtschuiten liggen aan de kant waar je erbij kunt, varen door de gracht en passen onder de hoge brug door.
   Plus de extra missie Smokkelvaart (naast de tien verhaalmissies, telt daar niet voor mee). Teksten staan onderaan dit bestand. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, hyp = Math.hypot, V = (GT.vaart = {});

  /* ---------- waar is water? alles rekent met de echte vorm van de gracht, zodat de romp netjes langs de kade schuurt ---------- */
  const laagBrug = (M, x, y) => M.veld(x, y) < 38 && !(M.bult && M.bult(x, y) > 14);   // bruggen die niet opgehoogd zijn: daar past geen schuit onder
  const RAND = 12;
  const bijSteiger = (M, x, y) => { const q = M.steiger; if (!q) return false; const n = (x - q.x) * q.nx + (y - q.y) * q.ny; return n > -4 && n < 8.2 && Math.abs((x - q.x) * q.ny - (y - q.y) * q.nx) < 21 && n; };   // de palen van de steiger staan in het water
  V.water = (x, y) => { const M = S.M; return !!M.net && x > RAND && y > RAND && x < M.pw - RAND && y < M.ph - RAND && M.water.some((p) => GT.inVlak(x, y, p)) && !laagBrug(M, x, y) && bijSteiger(M, x, y) === false; };
  V.vast = (x, y) => !V.water(x, y);
  /* kortste weg terug het water in voor een punt van de romp; null = ligt al in het water */
  function terug(x, y) {
    const M = S.M; if (V.water(x, y)) return null;
    if (x <= RAND || y <= RAND || x >= M.pw - RAND || y >= M.ph - RAND) return [x <= RAND ? RAND + 0.3 - x : x >= M.pw - RAND ? M.pw - RAND - 0.3 - x : 0, y <= RAND ? RAND + 0.3 - y : y >= M.ph - RAND ? M.ph - RAND - 0.3 - y : 0];
    { const n = bijSteiger(M, x, y); if (n !== false) return [M.steiger.nx * (8.5 - n), M.steiger.ny * (8.5 - n)]; }
    if (M.water.some((p) => GT.inVlak(x, y, p))) { const g = [M.veld(x + 3, y) - M.veld(x - 3, y), M.veld(x, y + 3) - M.veld(x, y - 3)], l = hyp(g[0], g[1]) || 1, d = 38.4 - M.veld(x, y); return [g[0] / l * d, g[1] / l * d]; }
    let bd = 1e9, bx = 0, by = 0;
    for (const p of M.water) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = GT.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), qx = a[0] + dx * t, qy = a[1] + dy * t, d = hyp(qx - x, qy - y); if (d < bd) { bd = d; bx = qx; by = qy; } }
    const k = (bd + 0.3) / (bd || 1); return [(bx - x) * k, (by - y) * k];
  }
  V.pts = [[31, 0], [25, 6], [25, -6], [14, 9.4], [14, -9.4], [0, 9.6], [0, -9.6], [-15, 9.6], [-15, -9.6], [-30, 9.2], [-30, -9.2], [-30, 0], [0, 0]];
  GT.CARS.boot._pts = V.pts;
  /* een schuit en een auto raken elkaar nooit: de een vaart, de ander rijdt (ook op de brug erboven) */
  V.apart = (a, b) => { const A1 = GT.CARS[a.type], B1 = GT.CARS[b.type]; if (!A1.boot && !B1.boot) return !!(A1.hover || B1.hover) && !!a.laag !== !!b.laag; if (A1.boot && B1.boot) return false; const o = A1.boot ? b : a; return !GT.CARS[o.type].hover || !S.M.nat(o.x, o.y) && !o.laag; };
  /* onder of op de hoge brug? een hovercraft die van het water komt blijft eronder, wie van de weg komt zit erop */
  V.laag = (c) => { const M = S.M; if (!M.bult) return; const D = GT.CARS[c.type]; if (D.boot) { c.laag = true; return; } if (!D.hover) return; if (M.nat(c.x, c.y)) c.laag = true; else if (!(M.bult(c.x, c.y) > 3 && M.veld(c.x, c.y) < 38)) c.laag = false; };

  /* ---------- varen: traag op gang, lang nadrijven, en in stilstand draait hij op zijn boegschroef ---------- */
  V.stap = function (c, D, dt, thr, st) {
    if (thr > 0.05) c.sp += D.a * thr * (c.sp < 0 ? 2 : 1) * (1 - Math.max(0, c.sp) / (D.v * 1.15)) * dt; else if (thr < -0.05) c.sp += D.a * (c.sp > 0 ? 1.5 : 0.7) * thr * dt; else c.sp *= Math.exp(-0.45 * dt);
    c.sp = GT.clamp(c.sp, -D.v * 0.42, D.v); const g = 0.4 + 0.6 * Math.min(1, Math.abs(c.sp) / 45), da = st * D.t * g * (c.sp < -4 ? -1 : 1);
    c.om = (c.om || 0) + (da - (c.om || 0)) * Math.min(1, dt * 2.6); c.ang += c.om * dt;
    const tx = Math.cos(c.ang) * c.sp, ty = Math.sin(c.ang) * c.sp, k = Math.min(1, dt * 1.7); if (c.hvx == null) { c.hvx = tx; c.hvy = ty; } c.hvx += (tx - c.hvx) * k; c.hvy += (ty - c.hvy) * k;
    c.x += c.hvx * dt; c.y += c.hvy * dt; kade(c, dt);
  };
  function kade(c, dt) {
    let klap = 0;
    for (let it = 0; it < 5; it++) {
      const cs = Math.cos(c.ang), sn = Math.sin(c.ang); let w = null, wd = 0.05;
      for (const p of V.pts) { const q = terug(c.x + cs * p[0] - sn * p[1], c.y + sn * p[0] + cs * p[1]); if (!q) continue; const d = hyp(q[0], q[1]); if (d > wd) { wd = d; w = [q[0], q[1], cs * p[0] - sn * p[1], sn * p[0] + cs * p[1]]; } }
      if (!w) break; const d = hyp(w[0], w[1]), nx = w[0] / d, ny = w[1] / d; c.x += w[0]; c.y += w[1]; c.ang += GT.clamp((w[2] * ny - w[3] * nx) * d * 0.0011, -0.05, 0.05);
      const vn = (c.hvx || 0) * nx + (c.hvy || 0) * ny; if (vn < 0) { c.hvx -= vn * nx * 1.15; c.hvy -= vn * ny * 1.15; klap = Math.max(klap, -vn); }
    }
    if (klap > 0) {
      const v = c.hvx * Math.cos(c.ang) + c.hvy * Math.sin(c.ang); c.sp += (v - c.sp) * Math.min(1, klap / 40);
      if (klap > 22 && c.hitT <= 0) { c.hitT = 0.35; c.hp -= klap * 0.08; A.sfx('crash', { x: c.x, y: c.y, i: klap / 260 }); S.shake = Math.max(S.shake, Math.min(3, klap / 22)); V.spat(c, 8, 45); }
    }
  }
  V.spat = (c, n, v) => { const cs = Math.cos(c.ang), sn = Math.sin(c.ang); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; GT.puff(c.x + cs * 27 - sn * s * 7, c.y + sn * 27 + cs * s * 7 - 6, '#dff4fa', 1, v, 0.4, 1); } };
  /* losse schuit: drijft uit en blijft in het water */
  V.los = function (c, dt) { if (Math.abs(c.sp) < 0.6 && hyp(c.hvx || 0, c.hvy || 0) < 0.6) { c.sp = 0; c.hvx = c.hvy = 0; c.om = 0; return; } V.stap(c, GT.CARS.boot, dt, 0, 0); c.sp *= Math.exp(-0.9 * dt); };
  V.golf = function (c, dt) {   // kielzog: schuimstrepen die breder worden en wegtrekken
    const K = c.kiel || (c.kiel = []), sp = Math.abs(c.sp); c.kt = (c.kt || 0) - dt; if (sp > 12 && c.kt <= 0) { c.kt = 0.11; K.push([c.x - Math.cos(c.ang) * 29, c.y - Math.sin(c.ang) * 29, c.ang, S.time, Math.min(1, sp / 80)]); if (K.length > 22) K.shift(); } while (K.length && S.time - K[0][3] > 2.4) K.shift();
    if (sp > 55) { c.st = (c.st || 0) - dt; if (c.st <= 0) { c.st = 0.12; V.spat(c, 2, 22); } }
  };
  /* van boord: dichtstbijzijnde vrije plek op de kant, of null */
  V.wal = function (c, vrij) { let b = null, bd = 1e9; const M = S.M, cs = Math.cos(c.ang), sn = Math.sin(c.ang); for (let r = 10; r <= 46; r += 3) for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, x = c.x + Math.cos(a) * r * (r > 30 ? 1 : 1), y = c.y + Math.sin(a) * r, lx = (x - c.x) * cs + (y - c.y) * sn, ly = -(x - c.x) * sn + (y - c.y) * cs, d = hyp(Math.max(0, Math.abs(lx) - 31), Math.max(0, Math.abs(ly) - 10)); if (d > 15 || d >= bd || M.veld(x, y) < 38 || M.nat(x, y) || !vrij(x, y)) continue; bd = d; b = [x, y]; } return b; };

  /* ---------- ligplaatsen: vanaf een punt op de kant de dichtstbijzijnde kade zoeken ---------- */
  V.kade = function (M, x, y) { let bd = 1e9, r = null; const p = M.water[0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy) || 1, t = GT.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (l * l), 0, 1), q = [a[0] + dx * t, a[1] + dy * t], d = hyp(q[0] - x, q[1] - y); if (d < bd) { bd = d; r = { x: q[0], y: q[1], nx: (q[0] - x) / d, ny: (q[1] - y) / d, a: Math.atan2(dy, dx) }; } } return r; };   // nx,ny wijst van de kant naar het water
  V.ligplaats = function (M, x, y, kleur, om) { const k = V.kade(M, x, y); let a = k.a; if ((Math.cos(a) < 0) !== !!om) a += Math.PI; M.parked.push({ type: 'boot', color: kleur, x: k.x + k.nx * 14, y: k.y + k.ny * 14, ang: a }); return k; };

  /* ---------- extra missie ---------- */
  const PLEK = [[21, 9.6], [60, 5.8], [92, 9.1], [109.6, 26], [116.4, 60]];
  GT.CAST.nico = { name: 'Natte Nico' /* [NIEUW] */, look: { skin: '#dba284', hair: '#c9c4b4', style: 'krans', shirt: '#e8b52a', pants: '#2f4a6a', shoes: '#2b2632', acc: ['beard'], fat: 2 }, port: { skin: '#dba284', hair: '#c9c4b4', style: 'krans', shirt: '#e8b52a', acc: ['beard'], fat: 1, mouth: 'grin', brows: 'raised', bg: '#7fb8c8' } };
  /* [NIEUW] alle teksten van Smokkelvaart */
  V.TX = { geenWal: 'Je ligt te ver van de kant. Zwemmen staat niet op je cv.', zink: 'De schuit is gezonken!', pak: 'Pakket ', terug: 'Stap weer in een schuit', wout: 'De waterpolitie heeft geen boot. Ze schieten vanaf de kant.' };
  V.MISSIE = {
    id: 'vaart', zij: true, city: 'tilly', start: 'nico', giver: 'nico', title: 'Smokkelvaart', reward: 600,
    intro: [['nico', 'Psst. Capuchon. Ruik je dat? Dat is het kanaal. Of ik. Daar zijn de dokters nog niet uit.'], ['ketser', 'Wat moet je?'], ['nico', 'Er is vannacht een lading van mijn schuit gekukeld. Vijf pakketten. Ze drijven door heel Tilly en ze beginnen te bijten.'], ['ketser', 'Te bijten?'], ['nico', 'Kunstgebitten. Tweedehands. Honderdtwintig per pakket, sommige nog warm. In Eindje betalen bejaarden daar goud voor. Vaak zit dat er ook nog in.'], ['ketser', 'Waarom doe je het zelf niet?'], ['nico', 'Ik ben schipper. Ik kan niet zwemmen, niet sturen en volgens mijn ex ook niet aanleggen. Pak die schuit, vis ze op en vaar onder de brug door naar de steiger in het zuiden.'], ['ketser', 'En de politie?'], ['nico', 'Die staat op de kant te schieten. Gewoon doorvaren en vriendelijk zwaaien.']],
    steps: [{ t: 'boot', text: 'Stap in de schuit van Natte Nico' }, { t: 'vis', n: 5, text: 'Vis de pakketten uit het kanaal' }, { t: 'lever', text: 'Vaar onder de brug door naar de steiger' }],
    outro: [['nico', 'Vijf pakketten. Zeshonderd gebitten. Hoor je ze klapperen? Dat is applaus, jongen.'], ['ketser', 'In deze doos zitten er maar honderdnegentien.'], ['nico', 'Klopt. Zit als gegoten.'], ['ketser', 'En die agenten?'], ['nico', 'Die heb ik er ook een beloofd. Vanaf nu houden ze hun mond. Hier is $600, en was je handen.']],
  };
  V.gever = () => { const o = S.M && S.M.pois.nico; return o && S.city === 'tilly' && !S.mission && !S.smokkel && S.state !== 'over' ? { id: 'nico', x: o.x, y: o.y } : null; };
  const inBoot = () => !!S.p.car && S.p.car.type === 'boot';
  V.begin = function (ms, st) {
    if (st.t === 'boot') { ms.car = S.cars.filter((c) => c.type === 'boot' && !c.wreck).sort((a, b) => hyp(a.x - S.p.x, a.y - S.p.y) - hyp(b.x - S.p.x, b.y - S.p.y))[0] || null; if (ms.car) ms.car.mission = true; }
    if (st.t === 'vis') ms.pak = PLEK.map((q, i) => ({ x: q[0] * 16, y: q[1] * 16, i }));
  };
  V.doe = function (ms, st, dt, next) {
    if (inBoot() && ms.car !== S.p.car) { if (ms.car) ms.car.mission = false; ms.car = S.p.car; ms.car.mission = true; }   // elke schuit is goed
    if (st.t === 'boot') { if (inBoot()) next(); return; }
    const c = S.p.car; if (!inBoot()) return;
    if (st.t === 'vis') {
      const cs = Math.cos(c.ang), sn = Math.sin(c.ang);
      for (const q of ms.pak) { if (q.op) continue; const dx = q.x - c.x, dy = q.y - c.y, lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs; if (Math.abs(lx) < 42 && Math.abs(ly) < 23) { q.op = true; ms.n++; c.vracht = ms.n; A.sfx('pickup'); V.spat({ x: q.x, y: q.y, ang: 0 }, 6, 40); GT.ui.toast(V.TX.pak + ms.n + '/' + st.n, 1300); const w = ms.n >= 4 ? 3 : ms.n >= 2 ? 2 : 0; if (w > S.wanted) { const eerst = !S.wanted; GT.setWanted(w); GT.ui.wanted(); if (eerst) setTimeout(() => GT.ui.toast(V.TX.wout, 3200), 1400); } } }
      if (ms.n >= st.n) next(); return;
    }
    if (st.t === 'lever') { const o = S.M.pois.steiger; if (hyp(c.x - o.x, c.y - o.y) < 52 && Math.abs(c.sp) < 45) { c.sp = 0; c.hvx = c.hvy = 0; next(); } }
  };
  V.klaar = function (ms) { S.smokkel = true; if (ms.car) { ms.car.mission = false; ms.car.vracht = 0; } GT.setWanted(0); S.heat = 0; GT.ui.wanted(); };
  V.doel = function (ms, st) {
    if (!inBoot()) { const c = ms.car && !ms.car.rm && !ms.car.wreck ? ms.car : S.cars.find((q) => q.type === 'boot' && !q.wreck); return c ? { x: c.x, y: c.y, kind: 'car' } : null; }
    if (st.t === 'vis') { let b = null, bd = 1e9; for (const q of ms.pak || []) { const d = hyp(q.x - S.p.car.x, q.y - S.p.car.y); if (!q.op && d < bd) { bd = d; b = q; } } return b && { x: b.x, y: b.y, kind: 'water' }; }
    const o = S.M.pois.steiger; return { x: o.x, y: o.y, kind: 'water' };
  };
  V.tekst = (ms, st) => (st.t !== 'boot' && !inBoot() ? V.TX.terug : st.text + (st.t === 'vis' ? ' (' + ms.n + '/' + st.n + ')' : ''));
})();
