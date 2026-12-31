/* GTArge - [NIEUW] fietsen uit de rekken jatten (eerst een trap, dan opstappen) en mensen van hun fiets, scooter of karretje slaan.
   Haakt in op game.js. Teksten in dit bestand zijn [NIEUW]. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, X = GT.extras, pick = GT.pick, hyp = Math.hypot;
  const TX = (GT.TXT.fiets = {
    wheelie: 'Je bovenbenen dienen hun ontslag in. Even gewoon trappen.',   // [NIEUW] te lang op het achterwiel
    prompt: 'Fiets jatten',
    knop: 'JAT',
    gejat: ['Het slot was van hoop.', 'Van wie was hij? Van jou.', 'De bel doet het nog. Verder niks.', 'Zo ben jij zelf ook aan je eerste fiets gekomen.'],
    raak: ['Ik zat te fietsen!', 'Mijn evenwicht!', 'Ik heb hier voorrang, lul!', 'Niet onder het rijden!'],
  });
  const KL = (GT.FIETSKLEUR = ['#c8402a', '#33303c', '#2f7a5a']);

  /* ---------- rekken: elk rek heeft drie fietsen. q.f[i] = plek van fiets i in de vaste 3D-vorm (zie r3d_tilly.js), q.weg[i] = tijdstip waarop hij gejat is ---------- */
  const rekken = () => { const M = S.M; return M ? (M._rek || (M._rek = M.statics.filter((q) => q.kind === 'fietsen'))) : []; };
  function toon(q, i, wel) {   // fiets in of uit het rek: zijn hoekpunten klappen samen, dus geen extra tekenwerk
    const f = q.f && q.f[i], g = f && f.bak.geo; if (!g) return;
    const p = g.attributes.position, a = p.array; if (!f.oud) f.oud = a.slice(f.a * 3, f.b * 3);
    if (wel) a.set(f.oud, f.a * 3); else a.fill(0, f.a * 3, f.b * 3); p.needsUpdate = true;
  }
  const vol = (alles) => { const P = GT.ppos(); rekken().forEach((q) => { if (q.weg) q.weg.forEach((t, i) => { if (t != null && (alles || (S.time - t > 90 && P && hyp(P.x - q.x, P.y - q.y) > 420))) { q.weg[i] = null; toon(q, i, true); } }); }); };
  const lc = GT.loadCity; GT.loadCity = function () { const r = lc.apply(this, arguments); S.p.jat = null; vol(true); return r; };
  const plek = (q, i) => { const X0 = (i - 1) * 4.4, c = Math.cos(q.a || 0), s = Math.sin(q.a || 0); return [q.x + X0 * c, q.y + X0 * s]; };

  /* de dichtstbijzijnde fiets waar je bij kunt */
  X.fietsActie = function (p, bd) {
    let b = null, md = Math.min(bd, 20); for (const q of rekken()) { if (Math.abs(q.x - p.x) > 30 || Math.abs(q.y - p.y) > 30) continue; for (let i = 0; i < 3; i++) { if (q.weg && q.weg[i] != null) continue; const a = plek(q, i), d = hyp(a[0] - p.x, a[1] - p.y); if (d < md) { md = d; b = { q, i, a }; } } }
    return b && { d: md, prompt: TX.prompt, knop: TX.knop, act: () => { const dx = b.a[0] - p.x, dy = b.a[1] - p.y, l = hyp(dx, dy) || 1; p.fx = dx / l; p.fy = dy / l; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'; p.jat = { q: b.q, i: b.i, t: 0, c: null }; p.atkK = 'k1'; p.atkDur = p.atkT = 0.42; p.combo = 0; A.sfx('whoosh'); } };
  };
  X.jatTick = function (dt) {
    const p = S.p, j = p.jat, t0 = j.t; j.t += dt; p.anim = 0;
    if (t0 < 0.17 && j.t >= 0.17) {   // de trap landt: slot kapot, fiets schiet uit het rek
      const q = j.q, a = plek(q, j.i), dx = p.x - q.x, dy = p.y - q.y, l = hyp(dx, dy) || 1, ux = dx / l, uy = dy / l; (q.weg = q.weg || [null, null, null])[j.i] = S.time; toon(q, j.i, false);
      let best = null; for (const r of [13, 15, 18, 22]) { for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const c = Math.cos(k), s = Math.sin(k), vx = ux * c - uy * s, vy = ux * s + uy * c, x = q.x + vx * r, y = q.y + vy * r, an = Math.atan2(vx, -vy); if (GT.carFree('fiets', x, y, an, null, 0.5) && !GT.carOnRoad('fiets', x, y, an) && [-6, 0, 6].every((o) => !GT.solidAt(S.M, x + Math.cos(an) * o, y + Math.sin(an) * o))) { best = [x, y, an]; break; } } if (best) break; }
      const c = GT.spawnCar('fiets', KL[j.i], best ? best[0] : p.x, best ? best[1] : p.y, best ? best[2] : Math.atan2(ux, -uy), best ? {} : { free: true }); c.parked = true; c.schok = 1; j.c = c;
      A.sfx('trap', { x: a[0], y: a[1] }); A.sfx('clank', { x: a[0], y: a[1] }); S.shake = Math.max(S.shake || 0, 2);
      if (GT.feel) { GT.feel.ster(a[0] + ux * 3, a[1] + uy * 3, 6, 11); GT.feel.vonken(a[0], a[1], 5, 6, 60); GT.feel.veer(c, 0.2, 24, 7); GT.feel.stop(55); }
    }
    if (j.t >= 0.72) { p.jat = null; if (j.c && !j.c.rm && !j.c.wreck) { GT.enterCar(j.c); if (Math.random() < 0.6) GT.ui.toast(pick(TX.gejat), 2200); } }
  };

  /* ---------- open voertuigen: de rijder is te raken ---------- */
  const open = (c) => { const D = GT.CARS[c.type]; return D && D.open && !c.wreck && !c.rm && !c.mission && c.driver === 'ai' && c.ai && c.ai.mode !== 'chase'; };
  const zit = (c) => { const Z = GT.r3d && GT.r3d.zitplek && GT.r3d.zitplek[c.type], x = Z ? Z.x : -2; return [c.x + Math.cos(c.ang) * x, c.y + Math.sin(c.ang) * x]; };
  X.rijderBij = function (px, py, r) {   // rijder binnen bereik van een klap (px, py = plek van vuist of voet op de grond)
    let b = null, md = r + 3; for (const c of S.cars) { if (!open(c)) continue; const z = zit(c), d = Math.min(hyp(z[0] - px, z[1] - py), GT.carEdgeDist(c, px, py) + 4); if (d < md) { md = d; b = c; } } return b;
  };
  X.rijderEraf = function (c, dmg, src, kx, ky, snd) {
    const z = zit(c), D = GT.CARS[c.type], l = hyp(kx, ky) || 1, a0 = Math.atan2(ky, kx); let plekje = null;
    for (const r of [D.w * 0.5 + 7, D.l * 0.5 + 7]) { for (const k of [0, 0.7, -0.7, 1.5, -1.5, 2.4, -2.4, 3.14]) { const x = z[0] + Math.cos(a0 + k) * r, y = z[1] + Math.sin(a0 + k) * r; if (!GT.solidAt(S.M, x, y) && !GT.solidAt(S.M, x + 3, y) && !GT.solidAt(S.M, x - 3, y) && GT.carEdgeDist(c, x, y) > 3.5) { plekje = [x, y]; break; } } if (plekje) break; }
    const P = plekje || z, e = GT.spawnPed('civ', P[0], P[1], { look: c.rider || (GT.r3d && GT.r3d.RIJDER) || null });
    c.driver = null; c.ai = null; c.star = null; c.keep = false; c.waveT = 0; c.bark = null; c.rider = null; c.klapN = 0; c.sp *= 0.45; if (D.twee) c.om = kx * -Math.sin(c.ang) + ky * Math.cos(c.ang) > 0 ? 1 : -1; c.schok = 1; c.losT = S.time;
    GT.hurtPed(e, src === 'car' ? dmg : Math.min(dmg, e.hp - 2), src, kx, ky, snd); if (!e.dead) { e.stunT = 1.0; e.valT = S.time + 0.75; e._fall = 0.5; }
    if (src === 'p') GT.crime('assault', e.x, e.y, e); void l; return e;
  };
  /* klap of trap van de speler. Eerste stoot: hij zwabbert, remt en scheurt er daarna vandoor. Tweede stoot, trap of wapen: eraf */
  X.rijderKlap = function (c, dmg, mk, fx, fy) {
    const kick = mk.charAt(0) === 'k', snd = kick ? 'kick' : mk === 'pl' || mk === 'dw' || mk === 'hd' ? 'slap' : 'punch'; if (S.time - (c.klapT || -9) > 6) c.klapN = 0; c.klapT = S.time; c.klapN = (c.klapN || 0) + 1;
    if (kick || mk === 'dw' || mk === 'hd' || c.klapN > 1) { X.rijderEraf(c, dmg, 'p', fx * 70, fy * 70, snd); return; }
    const z = zit(c); A.impact(snd === 'slap' ? 'klap' : 'slag', { x: c.x, y: c.y, look: c.rider || {} }, {}); c.hitT = 0.15; c.schok = 1; c.sp *= 0.3; c.ai.blockT = 0.9; c.ai.mode = 'flee'; GT.bark(c, pick(GT.CARS[c.type].fiets ? TX.raak : TX.raak.slice(1)), 2);
    GT.puff(z[0], z[1] - 10, '#ffe060', 4, 50, 0.3, 1); if (GT.feel) { GT.feel.ster(z[0] - fx * 2, z[1] - fy * 2, 14, 11.5); GT.feel.stop(50); GT.feel.veer(c, -0.12, 27, 8); }
    GT.crime('assault', c.x, c.y, c);
  };
  /* een fiets ontploft niet: hij is gewoon stuk */
  X.fietsKapot = function (c) {
    if (c.driver === 'ai' && c.ai) { c.hp = 1; X.rijderEraf(c, 12, 'boom', Math.cos(c.ang) * 40, Math.sin(c.ang) * 40, 'punch'); }
    if (S.p.car === c) { const p = S.p; p.car = null; c.driver = null; A.setEngine(false); GT.hurtPlayer(8, 'car'); for (const s of [[9, 0], [-9, 0], [0, 9], [0, -9]]) if (!GT.solidAt(S.M, c.x + s[0], c.y + s[1])) { p.x = c.x + s[0]; p.y = c.y + s[1]; break; } }
    c.wreck = true; c.hp = 0; c.ud = 0; c.om = c.om || 1; c.losT = S.time; c.ai = null; c.driver = null; c.sp *= 0.3; A.sfx('clank', { x: c.x, y: c.y }); A.sfx('crash', { x: c.x, y: c.y, i: 0.15 }); GT.puff(c.x, c.y - 3, '#c9c6d0', 8, 50, 0.5, 1, 1);
  };
  X.bel = (o) => { A.sfx('fietsbel', o); };

  let vorig = 0;
  const up = X.update; X.update = function (dt) {
    up(dt); X._volT = (X._volT || 0) - dt; if (X._volT <= 0) { X._volT = 5; vol(false); }
    const pc = S.p.car, sp = pc ? Math.max(Math.abs(pc.sp), vorig) : 0;
    for (const c of S.cars) {
      if (c.schok > 0) c.schok = Math.max(0, c.schok - dt * 1.8);
      if (c.bark && !c.star) { c.bark.t -= dt; if (c.bark.t <= 0) c.bark = null; }
      // met een auto hard tegen iemand op twee wielen of een scootmobiel aan: die valt eraf
      if (pc && c !== pc && sp > 70 && !GT.CARS[pc.type].open && c.type !== 'tractor' && open(c) && hyp(c.x - pc.x, c.y - pc.y) < 40 && GT.carBlockers(pc.type, pc.x, pc.y, pc.ang, pc, 3.5).indexOf(c) >= 0) { const s = pc.sp < 0 ? -1 : 1, e = X.rijderEraf(c, sp * 0.4, 'car', Math.cos(pc.ang) * 90 * s, Math.sin(pc.ang) * 90 * s); if (e.dead) GT.crime('runover', e.x, e.y, e); }
    }
    vorig = pc ? Math.abs(pc.sp) : 0;
  };

  /* extra rekken bij plekken waar je ze verwacht (alle steden); roads.js roept dit aan als de rest van de straat klaar is */
  GT.zetRekken = function (B) {
    const M = B.M, had = () => M.statics.filter((s) => s.kind === 'fietsen'), graag = ['station', 'gym', 'club', 'bios', 'casino', 'hospital', 'theater', 'stadion', 'gemeentehuis', 'smitje', 'frietkot', 'kapper', 'police', 'coffeeshop', 'kleren'];
    const L = M.gebouwen.filter((o) => o.id !== 'garagebox' && o.id !== 'home' && o.id !== 'gerrie' && o.id !== 'crackschuur').sort((a, b) => (graag.indexOf(b.id) >= 0) - (graag.indexOf(a.id) >= 0));
    for (const o of L) {
      if (had().length >= 14) break;
      for (const p of [[-o.w / 2 + 10, 12], [o.w / 2 - 10, 12], [-o.w / 2 - 13, 2], [o.w / 2 + 13, 2], [-o.w / 2 + 10, 18], [o.w / 2 - 10, 18], [-o.w / 2 - 13, -12], [o.w / 2 + 13, -12]]) {
        if (Math.abs(p[0] - (o.deur || o.dx || 0)) < 22) continue; const q = B.lok(o, p[0], p[1]);
        let ok = M.road(q[0], q[1]) > 7 && !B.inGeb(q[0], q[1], 8) && !B.nat(q[0], q[1], 12) && !had().some((s) => hyp(s.x - q[0], s.y - q[1]) < 190) && !M.statics.some((s) => hyp(s.x - q[0], s.y - q[1]) < 14) && !M.parked.some((s) => hyp(s.x - q[0], s.y - q[1]) < 26) && !Object.keys(M.plek).some((k) => hyp(M.plek[k].x - q[0], M.plek[k].y - q[1]) < 30);
        for (let i = 0; i < 12 && ok; i++) if (M.hit(q[0] + Math.cos(i * 0.524) * 8, q[1] + Math.sin(i * 0.524) * 8)) ok = false; for (const k in M.pois) if (hyp(M.pois[k].x - q[0], M.pois[k].y - q[1]) < 20) ok = false;
        if (ok) { B.prop('fietsen', q[0], q[1], o.a, 6); break; }
      }
    }
  };
})();
