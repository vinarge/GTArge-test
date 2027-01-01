/* GTArge - extra's: springen, inventaris uit De Crackschuur (roken/eten + trip), klapperjonko (chill-status), zeldzame droomauto */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, IN = GT.input, T = 16;
  const X = (GT.extras = { timers: [] });
  const toast = (t, ms) => GT.ui && GT.ui.toast(t, ms);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- spullen uit de coffeeshop ---------- */
  X.ITEMS = {
    wiet: {
      n: 'Wiet-joint', d: 'Rustige trip, ongeveer een minuut', price: 20, dur: 55, peak: 0.6, delay: 0, hp: 8, cough: 0.3,
      buy: 'Menno: "Hij is zelf gedraaid. Min of meer. Hij heeft een vorm."',
      say: 'Je steekt hem op. Hij smaakt naar een tuinmeubel met dromen.',
    },
    hasj: {
      n: 'Hasj-pijpje', d: 'Zwaarder en trager, ongeveer driekwart minuut', price: 30, dur: 45, peak: 0.85, delay: 0, hp: 5, cough: 0.45,
      buy: 'Menno: "Dit is het goede spul. Het andere spul is ook goed. Dit is het goedere."',
      say: 'Zwaar spul. Je ogen sluiten even uit beleefdheid.',
    },
    edible: {
      n: 'Space cake', d: 'Duurt even voor hij werkt. Daarna duurt hij lang', price: 45, dur: 85, peak: 1.0, delay: 12, hp: 20, cough: 0,
      buy: 'Menno: "Eet er niet twee. Iedereen eet er twee. Eet er niet twee."',
      say: 'Je eet het koekje. Het smaakt naar brownie en spijt.',
    },
  };
  X.KEYS = ['wiet', 'hasj', 'edible'];
  const EMPTY = ['Je zakken zijn leeg. Alleen een kauwgom uit 2019.', 'Niks bij je. Zelfs je eigen gedachten zijn weg.', 'Leeg. De Crackschuur is open tot de zon er genoeg van heeft.'];
  const HALL = ['De lucht kijkt terug.', 'Dat huis ademt. Ik zeg niks.', 'Elke auto heeft een gezicht. Ze kijken teleurgesteld.', 'Je hand is een dier. Een rustig dier.', 'De zon is een pannenkoek. Niemand durft het te zeggen.', 'Alles klopt. Dat is het enge.', 'Je schaduw loopt een stukje voor. Hij heeft haast.', 'Je vergeet waarom je rent. Het rennen blijft.'];
  const COMEDOWN = ['Je zakt terug naar de werkelijkheid. Ze is nog steeds hetzelfde. Jammer.', 'De wereld is weer scherp. Daar had je niet om gevraagd.', 'Het is voorbij. Je hebt trek in een dürüm döner. En in begrip.'];
  const CIVCHILL = ['CHILL MAN.', 'WAUW. KLEUREN.', 'IK GA ZITTEN.', 'ALLES IS GOED.', 'IK VOEL MIJN HANDEN.', 'MOOIE LUCHT.'];
  const COPCHILL = ['IK WAS IETS VAN PLAN.', 'WIE IS DE POLITIE?', 'ARRESTEREN IS ZO DRUK.', 'MIJN PET IS ZACHT.', 'IK HEB GEEN HAAST.'];
  const WAKE = ['WAT? WIE? WAAR?', 'IK HEB GESLAPEN.', 'IK DROOMDE VAN KAAS.', 'HEB IK IETS GEMIST?'];

  X.total = () => X.KEYS.reduce((n, k) => n + ((S.inv && S.inv[k]) || 0), 0);
  X.avail = () => X.KEYS.filter((k) => S.inv && S.inv[k] > 0);
  X.cycle = function (sound) {
    const a = X.avail();
    if (!a.length) { toast(pick(EMPTY), 2200); return; }
    S.item = a[(a.indexOf(S.item) + 1) % a.length];
    if (sound) A.sfx('select');
    toast(X.ITEMS[S.item].n + ' x' + S.inv[S.item], 1000);
  };

  /* ---------- gebruiken (roken / eten) ---------- */
  const USE_T = 1.9;
  /* wat je in je hand hebt nemen met de Sla-knop; bier en eten uit een winkel hebben hun werking al gehad bij het kopen, dit is het gebaar */
  X.handGebruik = function () {
    const p = S.p, h = p.hand; if (!h || p.useT > 0) return;
    p.cd = USE_T + 0.15;
    if (!h.nep) { X.use(true); return; }
    p.hand = null; p.useT = USE_T; p.useK = h.k; p.useDone = true; A.sfx('eat');
  };
  X.use = function (nu) {
    const p = S.p; if (!p || p.car || p.useT > 0) return;
    if (p.hand && p.hand.nep) { X.handGebruik(); return; }
    if (!nu && !p.hand && document.body.classList.contains('touch') && X.avail().length) {   // telefoon: eerst in de hand nemen, dan heet de Sla-knop POF, HIJS of KANEN
      if (!(S.inv[S.item] > 0)) S.item = X.avail()[0]; p.hand = { k: S.item, t: 20 }; A.sfx('select'); return;
    }
    p.hand = null; let k = S.item;
    if (!k || !(S.inv[k] > 0)) { const a = X.avail(); if (!a.length) { A.sfx('beep'); toast(pick(EMPTY), 2200); return; } k = S.item = a[0]; }
    if ((S.tripT || 0) > 120) { A.sfx('beep'); toast('Zo is het wel genoeg voor nu. Echt.', 2200); return; }
    S.inv[k]--; p.useT = USE_T; p.useK = k; p.useDone = false;
    A.sfx(k === 'edible' ? 'eat' : 'smoke', k === 'edible' ? undefined : { v: 1.6 });
    if (S.inv[k] <= 0) { const a = X.avail(); if (a.length) S.item = a[0]; }
  };
  function startTrip(k) {
    const it = X.ITEMS[k];
    const go = () => {
      const was = (S.tripT || 0) > 0; S.drunkK = false;
      S.tripGoal = Math.min(1, Math.max(S.tripGoal || 0, it.peak) + (was ? 0.1 : 0));
      S.tripT = Math.min(150, (S.tripT || 0) + it.dur);
      if (!was) toast(it.say, 3200);
    };
    S.p.hp = Math.min(100, S.p.hp + it.hp);
    if (it.delay) { X.timers.push({ t: it.delay, f: go }); toast(it.say + ' Nog niks. Dat is normaal. Wacht even.', 3600); }
    else go();
  }
  function useStep(p, dt) {
    p.useT -= dt;
    const t = USE_T - p.useT;
    if (!p.useDone && t >= 1.0) {
      p.useDone = true;
      const k = p.useK, it = X.ITEMS[k];
      if (k !== 'edible') {
        A.sfx('exhale');
        for (let i = 0; i < 9; i++) S.parts.push({ x: p.x + p.fx * 5, y: p.y - 6 + p.fy * 5, vx: p.fx * (10 + Math.random() * 22) + (Math.random() - 0.5) * 14, vy: p.fy * (6 + Math.random() * 12) - 8 - Math.random() * 10, life: 1.3, max: 1.5, col: pick(['#e8e8f0', '#cfd4dc', '#d8ead0']), size: 1.2, g: 1 });
        if (Math.random() < it.cough) { A.sfx('cough'); GT.floatText(p.x, p.y, 'KUCH KUCH', '#fff', 24); }
      }
      startTrip(k);
    }
    if (p.useT <= 0) { p.useT = 0; p.useK = null; }
  }

  /* ---------- springen + per-frame speler ---------- */
  X.player = function (dt) {
    const p = S.p; if (!p) return;
    if (!p.car) {
      p.jcd = Math.max(0, (p.jcd || 0) - dt);
      /* ondergrond: de grond (0) of het dak van een auto waar je boven/op staat */
      const top = GT.carTop ? GT.carTop(p.x, p.y, p.z || 0, 2.5) : null, fl = top ? GT.carRoofH(top) : 0;
      p.gz = fl;
      if (IN.hit('jump') && p.z <= fl + 0.02 && !(p.vz > 0) && p.jcd <= 0 && !(p.useT > 0)) {
        p.vz = 132; p.z = fl + 0.01; p.jcd = 0.12; A.sfx('jump');
        S.jumps = (S.jumps || 0) + 1;
        if (S.jumps === 1) toast('Je kunt springen! Dat kon al die tijd. Niemand zei iets.', 3600);
      }
      if (p.z > fl + 0.02 || p.vz > 0) {
        p.vz -= 500 * dt; p.z += p.vz * dt;
        const pl = GT.plafond(p.x, p.y) - 18.4;   // hoofd tegen een luifel, afdak of boomkruin: niet hoger. Van opzij erin zweven kan ook niet.
        if (p.z > Math.max(fl, pl)) { if (p.z - Math.max(fl, pl) > 3.5 && p._vx != null && GT.plafond(p._vx, p._vy) - 18.4 > p.z) { p.x = p._vx; p.y = p._vy; } else { p.z = Math.max(fl, pl); p.vz = Math.min(0, p.vz); } }
        p._vx = p.x; p._vy = p.y;
        if (p.z <= fl && p.vz <= 0) {
          p.z = fl; p.vz = 0; A.sfx('land'); GT.puff(p.x, p.y - 2 + (fl ? -fl : 0), fl ? '#cfd6dc' : '#d8cfae', 4, 26, 0.35, 1);        }
      } else { p.z = fl; p.vz = 0; p._vx = p.x; p._vy = p.y; }
      if (p.hand) { p.hand.t -= dt; if (p.hand.t <= 0 || p.crab || p.ear || (!p.hand.nep && !(S.inv[p.hand.k] > 0))) p.hand = null; else if (IN.hit('atk')) X.handGebruik(); }
      if (IN.hit('item')) { X.cycle(true); if (p.hand && !p.hand.nep) p.hand.k = S.item; }
      if (IN.hit('use')) X.use();
      if (p.useT > 0) useStep(p, dt);
    } else { p.z = 0; p.vz = 0; p.gz = 0; p.stand = null; p.useT = 0; p.hand = null; }
  };
  /* beweegsnelheid-factor: sprong geeft vaart, trip en roken remmen */
  X.speedMul = function () {
    const p = S.p; let m = 1;
    if ((p.z || 0) - (p.gz || 0) > 0.5) m *= 1.2;
    if (p.useT > 0) m *= 0.4;
    m *= 1 - 0.18 * (S.trip || 0);
    return m;
  };
  /* dromerig zijwaarts zweven bij een trip */
  X.wobble = function () {
    const k = S.trip || 0; if (k < 0.2) return [0, 0];
    const t = S.time;
    return [Math.sin(t * 1.3) * 9 * k, Math.cos(t * 1.7) * 7 * k];
  };

  /* ---------- trip-verloop (elke speel-frame) ---------- */

  /* ---------- brandkranen: kapot rijden (of opblazen), dan spuit er water uit de grond ---------- */
  const SPRAY_LIFE = 55;
  function hydList() { const M = S.M; return M ? (M._hyd || (M._hyd = M.statics.filter((q) => q.k === 'p' && q.kind === 'hydrant'))) : []; }
  X.breakHydrant = function (h, c, hard) {
    if (!h || h.broken) return; const M = S.M;
    h.broken = true; h.t0 = S.time; (M._sprays || (M._sprays = [])).push(h);
    if (GT.r3d && GT.r3d.world && GT.r3d.world.rebuildHydrants) GT.r3d.world.rebuildHydrants();
    A.sfx('hydrant', { x: h.x, y: h.y }); A.sfx('splash', { x: h.x, y: h.y, delay: 0.12 });
    GT.puff(h.x, h.y - 4, '#d22', 7, 70, 0.6, 1.3, 1); GT.puff(h.x, h.y - 4, '#e8e8e8', 5, 50, 0.5, 1.1, 1);
    if (!S.water) S.water = [];
    for (let i = 0; i < 40; i++) S.water.push({ x: h.x + (Math.random() - 0.5) * 3, y: h.y + (Math.random() - 0.5) * 3, h: 3 + Math.random() * 3, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70, vh: 90 + Math.random() * 90, s: 0.6 + Math.random() * 0.8, w: 1 });
    if (c) {   // de auto merkt het ook: even afremmen en een tikje schade
      c.sp *= hard ? 0.7 : 0.82; c.hp -= 3; c.hitT = 0.2;
      if (S.p && S.p.car === c) S.shake = Math.max(S.shake || 0, 4);
    }
  };
  X.hydrantsBlast = function (x, y, r) {   // explosie in de buurt: ook kranen springen af
    for (const h of hydList()) if (!h.broken && Math.hypot(h.x - x, h.y - y) < r) X.breakHydrant(h, null);
  };
  function hydrantTick(dt) {
    const M = S.M; if (!M || !S.p) return; const H = hydList(), P = S.p.car || S.p;
    for (const c of S.cars) {   // rijdende voertuigen tegen een kraan
      if (c.rm || c.wreck || c.parked || Math.abs(c.sp) < 24) continue;
      const D = GT.CARS[c.type]; if (!D) continue;
      if (Math.abs(c.x - P.x) > 420 || Math.abs(c.y - P.y) > 420) continue;
      const co = Math.cos(c.ang), si = Math.sin(c.ang), hl = D.l * 0.5 + 2.4, hw = D.w * 0.5 + 2.4;
      for (let i = 0; i < H.length; i++) {
        const h = H[i]; if (h.broken) continue; const dx = h.x - c.x, dy = h.y - c.y; if (Math.abs(dx) > hl + 2 || Math.abs(dy) > hl + 2) continue;
        const lx = dx * co + dy * si, ly = -dx * si + dy * co;
        if (Math.abs(lx) < hl && Math.abs(ly) < hw) X.breakHydrant(h, c, Math.abs(c.sp) > 90);
      }
    }
    // de fonteinen
    const sp = M._sprays; if (!sp || !sp.length) { if (A.setSpray) A.setSpray(0, 0); return; }
    if (!S.water) S.water = [];
    let best = 0, bpan = 0;
    for (let i = sp.length - 1; i >= 0; i--) {
      const h = sp[i], age = S.time - h.t0; if (age > SPRAY_LIFE || age < 0) { sp.splice(i, 1); continue; }
      const k = age < SPRAY_LIFE - 12 ? 1 : Math.max(0, (SPRAY_LIFE - age) / 12), d = Math.hypot(h.x - P.x, h.y - P.y);
      const lv = Math.pow(Math.max(0, 1 - d / 240), 1.5) * k; if (lv > best) { best = lv; bpan = Math.max(-0.8, Math.min(0.8, (h.x - P.x) / 160)); }
      if (d > 300 || S.water.length > 900) continue;
      h._em = (h._em || 0) + dt * 190 * k; while (h._em >= 1) { h._em -= 1; const a = Math.random() * 6.283, w = Math.random(); S.water.push({ x: h.x + Math.cos(a) * 0.5, y: h.y + Math.sin(a) * 0.5, h: 3, vx: Math.cos(a) * w * 13, vy: Math.sin(a) * w * 13, vh: (88 + Math.random() * 42) * (0.62 + 0.38 * k), s: 0.45 + Math.random() * 0.65, w }); }   // recht uit de stomp van de kraan; hoe schever, hoe verder van het midden
    }
    if (A.setSpray) A.setSpray(best, bpan);
    for (let i = S.water.length - 1; i >= 0; i--) {
      const q = S.water[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.h += q.vh * dt; q.vh -= 190 * dt; q.t = (q.t || 0) + dt;
      if (q.h <= 0) { if (Math.random() < 0.3) S.parts.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 8, life: 0.22, max: 0.22, col: '#cfe8ff', size: 0.9, g: 0 }); S.water[i] = S.water[S.water.length - 1]; S.water.pop(); }
    }
  }
  X.hydrantTick = hydrantTick;
  /* hoogte van het laagste ding boven je hoofd (999 = open lucht) */
  GT.plafond = function (x, y) { const L = S.M && S.M.daken; let h = 999; if (L) for (const q of L) { const dx = x - q.x, dz = y - q.z; if (q.r) { if (q.h < h && dx * dx + dz * dz < (q.r + 3) * (q.r + 3)) h = q.h; } else if (q.h < h && Math.abs(dx) + Math.abs(dz) < 90) { const u = dx * q.c + dz * q.s, v = -dx * q.s + dz * q.c; if (u > q.x0 - 3 && u < q.x1 + 3 && v > -2 && v < q.z1 + 3) h = q.h; } } return h; };

  X.update = function (dt) {
    hydrantTick(dt);
    for (let i = X.timers.length - 1; i >= 0; i--) { const o = X.timers[i]; o.t -= dt; if (o.t <= 0) { X.timers.splice(i, 1); o.f(); } }
    if (S.tripT > 0) { S.tripT -= dt; if (S.tripT <= 0) { S.tripT = 0; S.tripGoal = 0; toast(pick(S.drunkK ? GT.TXT.drunkSober : COMEDOWN), 3600); S.drunkK = false; } }
    const goal = S.tripT > 0 ? S.tripGoal : 0, rate = goal > S.trip ? 0.16 : 0.11;
    S.trip = clamp((S.trip || 0) + clamp(goal - (S.trip || 0), -rate * dt, rate * dt), 0, 1);
    if (S.trip < 0.003 && goal === 0) S.trip = 0;
    if (S.trip > 0.45) { S.hallT = (S.hallT == null ? 6 : S.hallT) - dt; if (S.hallT <= 0) { S.hallT = 14 + Math.random() * 10; toast(pick(HALL), 3400); } }
    S.zT = (S.zT || 0) - dt;
    if (S.zT <= 0) { S.zT = 1.1; for (const e of S.peds) if (e.sleeping && !e.dead) GT.floatText(e.x + 3, e.y, 'Z', '#cfe8ff', 12); }
  };
  X.reset = function () { S.tripT = 0; S.tripGoal = 0; S.drunkK = false; X.timers.length = 0; if (S.p) { S.p.useT = 0; S.p.z = 0; S.p.vz = 0; } };

  /* 2D-terugval voor het trip-effect (in 3D doet de shader dit) */
  X.css2d = function () {
    const el = GT.$('view'); if (!el) return;
    const k = S.trip || 0;
    if (k < 0.01) { if (X._css) { el.style.filter = ''; X._css = false; } return; }
    const t = performance.now() / 1000; X._css = true;
    el.style.filter = 'hue-rotate(' + Math.round(Math.sin(t * 0.6) * 80 * k) + 'deg) saturate(' + (1 + k * 1.4).toFixed(2) + ') contrast(' + (1 + k * 0.2).toFixed(2) + ') blur(' + (k * (1.0 + 0.6 * Math.sin(t * 1.3))).toFixed(1) + 'px)';
  };

  /* ---------- klapperjonko: rookwolk, doelwit wordt chill en valt in slaap ---------- */
  X.chill = function (e) {
    if (e.dead || e.chill > 0) return false;
    const cop = e.kind === 'cop' || e.kind === 'me';
    e.chillMax = cop ? 24 : 16; e.chill = e.chillMax; e.sleeping = false; e.hostile = false;
    if (e.state === 'fight' || e.state === 'flee' || e.state === 'chase') e.state = 'walk';
    e.t = 0; e.wt = 0; e.vx = e.vy = 0;
    A.sfx('chill', { x: e.x, y: e.y });
    GT.bark(e, pick(cop ? COPCHILL : CIVCHILL), 2.6);
    return true;
  };
  /* geeft true terug zolang het poppetje met chillen bezig is (de gewone AI slaat het dan over) */
  X.chillTick = function (e, dt) {
    e.chill -= dt;
    if (e.chill <= 0) { e.chill = 0; e.sleeping = false; e.state = 'walk'; e.t = 0; e.vx = e.vy = 0; GT.bark(e, pick(WAKE), 2.4); return true; }
    if (e.chill < e.chillMax * 0.62) {
      if (!e.sleeping) { e.sleeping = true; A.sfx('snore', { x: e.x, y: e.y }); GT.bark(e, 'ZZZ', 3); }
      e.anim = 0; return true;
    }
    e.wt = (e.wt || 0) - dt;
    if (e.wt <= 0) { e.wt = 0.8 + Math.random() * 1.2; const a = Math.random() * 6.283; e.wvx = Math.random() < 0.35 ? 0 : Math.cos(a); e.wvy = e.wvx ? Math.sin(a) : 0; }
    if (e.wvx || e.wvy) {
      GT.moveEnt(e, e.wvx * 16, e.wvy * 16, dt, 4); e.anim += dt * 4;
      e.dir = Math.abs(e.wvx) > Math.abs(e.wvy) ? (e.wvx > 0 ? 'r' : 'l') : e.wvy > 0 ? 'd' : 'u';
    } else e.anim = 0;
    return true;
  };
  X.klapper = function () {
    const p = S.p;
    if ((S.ammo.klapper || 0) <= 0) { A.sfx('empty'); p.cd = 0.4; toast('Je klapperjonko is op. Menno heeft navullingen.', 2200); return; }
    S.ammo.klapper--; p.atkT = 0.75; p.cd = 1.0; A.sfx('klapper');
    let fx = p.fx, fy = p.fy, best = null, bd = 90;
    for (const e of S.peds) { // beetje richthulp
      if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d < bd && (dx * fx + dy * fy) / (d || 1) > 0.6) { bd = d; best = e; }
    }
    if (best) { const d = Math.hypot(best.x - p.x, best.y - p.y) || 1; fx = (best.x - p.x) / d; fy = (best.y - p.y) / d; p.fx = fx; p.fy = fy; }
    let n = 0;
    for (const e of S.peds) {
      if (e.dead) continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d < 60 && (dx * fx + dy * fy) / (d || 1) > 0.76 && X.chill(e)) n++;
    }
    for (let i = 0; i < 20; i++) {
      const sp = 28 + Math.random() * 62, off = (Math.random() - 0.5) * 0.9, c = Math.cos(off), s = Math.sin(off);
      S.parts.push({ x: p.x + fx * 7, y: p.y - 6 + fy * 7, vx: (fx * c - fy * s) * sp, vy: (fx * s + fy * c) * sp - 6, life: 1.1, max: 1.4, col: pick(['#eeeef4', '#d4d9e0', '#d8ead0', '#e6e0f0']), size: 1.3, g: 1 });
    }
    if (n) toast(n > 1 ? n + ' mensen zijn ineens heel chill.' : 'Chill.', 1400);
  };

  /* ---------- de zeldzame droomauto: staat vast in Tilly, bij de oude fabriek ---------- */
  X.droomSpot = function (M, city) {
    if (city !== 'tilly' || M._droom !== undefined) return;
    M._droom = null;
    if (M.plek && M.plek.droom) { const q = M.plek.droom; M._droom = { type: 'droom', color: '#ff8ad8', x: q.x, y: q.y, ang: q.ang }; M.parked.push(M._droom); return; }   // de stad wijst zelf een verborgen plek aan
    const f = M.pois && M.pois.fabriek; if (!f) return;
    const ok = (x, y) => { // vrij vlak voor een auto (± 22 x 12)
      for (const o of [[-12, -7], [12, -7], [-12, 7], [12, 7], [0, 0]]) { const tx = Math.floor((x + o[0]) / T), ty = Math.floor((y + o[1]) / T); if (GT.solidAt(M, x + o[0], y + o[1])) return false; const t = M.tiles[ty * M.w + tx]; if (t === GT.TL.WATER || t === GT.TL.ROAD) return false; }
      for (let s = 1; s <= 5; s++) if (GT.solidAt(M, x + 0.62 * 12 * s, y + 0.79 * 12 * s)) return false;   // geen gebouw tussen camera (zuidoost) en auto
      return true;
    };
    for (let r = 2; r < 16; r++) for (let a = 0; a < 16; a++) {
      const ang = 0.785 + a / 16 * 6.283, x = Math.round(f.x + Math.cos(ang) * r * T), y = Math.round(f.y + Math.sin(ang) * r * T);
      if (ok(x, y)) { M._droom = { type: 'droom', color: '#ff8ad8', x, y, ang: Math.PI * 0.5 + 0.35 }; M.parked.push(M._droom); return; }
    }
  };


  /* ---------- vlammenwerper op de Droomkever ----------
     vuurknop (F, Q of de WAPEN-knop op je telefoon) = vlammen uit de neus. De tank (balk onder je levensbalk) loopt leeg
     terwijl je vuurt en vult daarna langzaam vanzelf weer bij. Leeg = even niet meer kunnen vuren tot er genoeg in zit. */
  const FLAME_COL = ['#fff6b0', '#ffe060', '#ffc030', '#ff9a20', '#ff7a18'];
  X.flame = function (c, dt) {
    const D = GT.CARS[c.type];
    if (c.fuel == null) { c.fuel = 100; c.fuelCd = 0; c.fuelLock = false; c.flT = 0; }
    const want = !!(IN.down.flame || IN.down.wpn);
    if (c.fuelLock && c.fuel >= 22) c.fuelLock = false;
    const fire = want && !c.fuelLock && c.fuel > 0;
    c.fuelCd = Math.max(0, c.fuelCd - dt);
    if (fire) {
      c.fuel = Math.max(0, c.fuel - 21 * dt); c.fuelCd = 0.8;
      if (c.fuel <= 0) { c.fuelLock = true; A.sfx('beep'); }
    } else if (c.fuelCd <= 0) c.fuel = Math.min(100, c.fuel + 8 * dt);
    c.firing = fire;
    A.setFlame && A.setFlame(fire ? 1 : 0);
    if (!fire) return;
    const co = Math.cos(c.ang), si = Math.sin(c.ang), nx = c.x + co * (D.l * 0.5 + 1), ny = c.y + si * (D.l * 0.5 + 1), L = 66;
    // vlammen (deeltjes)
    c.flT += dt;
    while (c.flT > 0.011) {
      c.flT -= 0.011;
      const a = c.ang + (Math.random() - 0.5) * 0.26, sp = 150 + Math.random() * 50 + Math.max(0, c.sp) * 0.7, life = 0.26 + Math.random() * 0.14;
      S.parts.push({ x: nx, y: ny, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life, max: life, col: pick(FLAME_COL), size: 1.4, g: 0, fl: true });
    }
    // schade in de kegel
    const hit = (e, dmg) => { if (S.time - (e._ft || -9) < 0.12) return false; e._ft = S.time; GT.hurtPed(e, dmg, 'p', co * 30, si * 30, 'fire'); e.burnT = 2.6; e.burnTick = 0; return true; };
    let any = false;
    for (const e of S.peds) {
      if (e.dead || e.inCar || e.rm) continue;
      const rx = e.x - nx, ry = e.y - ny; if (rx * rx + ry * ry > (L + 10) * (L + 10)) continue;
      const f = rx * co + ry * si, cr = Math.abs(-rx * si + ry * co);
      if (f > -4 && f < L && cr < 5 + Math.max(0, f) * 0.26) { any = true; if (hit(e, 7) && (e.kind === 'cop' || e.kind === 'me')) GT.crime('copassault', e.x, e.y, e); }
    }
    for (const o of S.cars) {
      if (o === c || o.wreck || o.rm) continue;
      const Do = GT.CARS[o.type]; const rx = o.x - nx, ry = o.y - ny; if (rx * rx + ry * ry > (L + Do.l) * (L + Do.l)) continue;
      const f = rx * co + ry * si, cr = Math.abs(-rx * si + ry * co);
      if (f > -Do.l * 0.5 && f < L + Do.l * 0.5 && cr < Do.w * 0.5 + 5 + Math.max(0, f) * 0.2) {
        any = true; o.hp -= 58 * dt; o.hitT = Math.max(o.hitT, 0.05);
        if (Math.random() < dt * 14) GT.puff(o.x + (Math.random() - 0.5) * Do.l * 0.6, o.y + (Math.random() - 0.5) * Do.w * 0.6, pick(FLAME_COL), 1, 22, 0.35, 2, 1);
        if (o.ai && o.ai.mode === 'route' && o.driver === 'ai') o.ai.blockT = Math.max(o.ai.blockT || 0, 0.4);
      }
    }
    if (any) { c.crT = (c.crT || 0) - dt; if (c.crT <= 0) { c.crT = 0.6; GT.crime('assault', nx + co * 30, ny + si * 30); } }
    S.shake = Math.max(S.shake, 0.6);
  };
  /* brandende poppetjes: rennen in paniek en nemen nog even schade */
  X.burnTick = function (e, dt) {
    if (!(e.burnT > 0)) return false;
    e.burnT -= dt; e.burnTick = (e.burnTick || 0) - dt;
    if (Math.random() < dt * 22) S.parts.push({ x: e.x + (Math.random() - 0.5) * 5, y: e.y - 2, vx: (Math.random() - 0.5) * 12, vy: -6, life: 0.45, max: 0.45, col: pick(FLAME_COL), size: 1.2, g: 0, fl: true });
    if (e.burnTick <= 0) { e.burnTick = 0.4; GT.hurtPed(e, 3.2, 'boom', 0, 0); }
    return true;
  };

  /* ---------- Berookte Edwin: blaast rook uit zijn klapperjonko; wie het inademt wordt high (trager, wazig) ---------- */
  let edwinToastT = -99;
  X.edwinBlow = function (e) {
    const p = S.p, pp = p.car || p, dx = pp.x - e.x, dy = pp.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    e.blowT = 0.9; e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u';
    A.sfx('klapper', { x: e.x, y: e.y });
    for (let i = 0; i < 16; i++) {
      const a = Math.atan2(uy, ux) + (Math.random() - 0.5) * 0.7, sp = 26 + Math.random() * 36;
      S.parts.push({ x: e.x + ux * 7, y: e.y - 8 + uy * 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, life: 1.5, max: 1.7, col: pick(['#eeeef4', '#d4d9e0', '#d8ead0', '#e6e0f0']), size: 2.0, g: 1 });
    }
    if (d < 64 && GT.airZ(p) < 6) {
      const was = (S.tripT || 0) > 0; S.drunkK = false;
      S.tripGoal = Math.min(1, Math.max(S.tripGoal || 0, 0.6) + (was ? 0.08 : 0));
      S.tripT = Math.min(150, (S.tripT || 0) + 9);
      if (S.time - edwinToastT > 9) { edwinToastT = S.time; toast(pick(['Edwin blaast rook in je gezicht. Alles wordt zacht.', 'Je ademt in. Dat was niet je bedoeling. Het is nu wel gebeurd.', 'Rook. Overal rook. Ook in je gedachten.']), 2600); }
    }
  };


  /* een lichte 'dronken' toestand via het trip-effect (zacht: onder de grens waarbij de hallucinatie-meldingen beginnen) */
  X.drunk = function (peak, dur) {
    if (peak <= 0 && dur <= 0) { S.tripGoal = Math.max(0, (S.tripGoal || 0) + peak); if (S.tripGoal === 0) { S.tripT = Math.min(S.tripT || 0, 1); } return; }
    if (S.tripT > 0 && !S.drunkK) return;   // zit je al in een echte trip: bier doet niks extra's
    S.drunkK = true; S.tripGoal = Math.min(0.42, (S.tripT > 0 ? S.tripGoal : 0) + peak); S.tripT = Math.max(S.tripT || 0, dur);
  };

  /* ---------- bekende gezichten: in elke stad 1 (of 2) vaste personages die rondrijden/-lopen ----------
     Eigen personages met eigen gedrag. Hennie (De Kets) zwaait naar iedereen, Jan (Tilly) loopt met een hand vooruit en roept om
     een halven euro, Arnol (Eindje) preekt vanaf zijn scootmobiel en Kees (Eindje) scheurt op een scooter rond en roept. */
  /* [NIEUW] eenzelfde tokkie in alle drie de steden: matje, snor, trainingspak, ketting */
  const TOKKIE = { id: 'denkte', ped: true, look: { skin: '#e6b090', hair: '#d8b450', style: 'matje', shirt: '#1f9e96', pants: '#1f9e96', shoes: '#f2f2f2', acc: ['trainingspak', 'chain', 'stache'], stype: 'pencil', long: true, mouth: 1 } };
  X.denkte = () => (Math.random() < 0.04 ? GT.TXT.denkteZeldzaam : pick(GT.TXT.denkte));
  const STARS = {
    kets: [{ id: 'hennie', veh: 'scootT', col: '#27408a', look: { skin: '#d9a07c', hair: '#a3a19d', style: 'short', shirt: '#f4f0e4', pants: '#1a1a20', shoes: '#6a4a34', acc: ['kraag'], long: false, fat: 3, mouth: 5 } }, TOKKIE],
    tilly: [{ id: 'jan', ped: true, look: { skin: '#e2ac90', hair: '#c4a868', style: 'sluik', shirt: '#a4a4aa', pants: '#3f6da6', shoes: '#33302c', acc: ['col'], thin: true, long: true, mouth: 3 } }, TOKKIE],
    eindje: [
      { id: 'arnol', veh: 'scoot', col: '#c8201e', look: { skin: '#dfa07e', hair: '#d6d3cc', style: 'krans', shirt: '#f4f4f0', pants: '#4a5a78', shoes: '#2a2a2a', acc: ['glasses', 'langebaard', 'kraag'], long: false, fat: 1 } },
      { id: 'kees', veh: 'bike', col: '#f0a000', look: { skin: '#dba184', hair: '#7a6048', style: 'short', shirt: '#39424e', pants: '#2a3a58', shoes: '#16161a', acc: ['bril', 'stache'], stype: 'thick', helm: 'open', thin: true, long: true, mouth: 3 } },
      TOKKIE,
    ],
  };
  X.STARS = STARS;
  const celFind = (id) => S.cars.find((c) => c.star === id && !c.wreck) || S.peds.find((e) => e.star === id && !e.dead);
  X.celebTick = function (dt) {
    if (!S.M || !S.p || !S.cars) return;
    X.brawlPopulate(dt); X.smitjePopulate(dt); if (X.voetbalStap) X.voetbalStap(dt); if (X.ijsStap) X.ijsStap(dt);
    const list = STARS[S.city];
    if (X._celCity !== S.city) { X._celCity = S.city; X._celCd = {}; X._celHad = {}; X._celInit = true; }
    if (!list) return;
    const P = S.p.car ? S.p.car : S.p, px = P.x, py = P.y;
    for (const df of list) {
      const e = celFind(df.id);
      if (!e) {
        if (X._celHad[df.id]) { X._celHad[df.id] = false; X._celCd[df.id] = 25 + Math.random() * 15; }   // opgeblazen of gestolen: even later een nieuwe
        X._celCd[df.id] = (X._celCd[df.id] || 0) - dt;
        if (X._celCd[df.id] > 0) continue;
        const a = X._celInit ? 110 : 300, b = X._celInit ? 320 : 440;
        let made = null;
        if (df.ped) {
          for (let k = 0; k < 40 && !made; k++) {
            const ang = Math.random() * 6.283, d = a + Math.random() * (b - a), x = px + Math.cos(ang) * d, y = py + Math.sin(ang) * d;
            const tx = Math.floor(x / T), ty = Math.floor(y / T);
            if (tx < 3 || ty < 3 || tx >= S.M.w - 3 || ty >= S.M.h - 3) continue;
            const tl = GT.TL, t = S.M.tiles ? S.M.tiles[ty * S.M.w + tx] : null;
            if (GT.solidAt(S.M, x, y)) continue;
            if (t === tl.ROAD || t === tl.WATER || t === tl.BRICK) continue;
            if (S.peds.some((o) => !o.dead && Math.hypot(o.x - x, o.y - y) < 14)) continue;
            made = GT.spawnPed('civ', x, y, { look: df.look }); made.star = df.id; made.spd = 14; made.celT = 3 + Math.random() * 4;
          }
        } else {
          for (let k = 0; k < 20 && !made; k++) {
            const sp = GT.randRoadSpot({ x: px, y: py }, a, b); if (!sp) continue;
            const c = GT.spawnTraffic(sp.x, sp.y, { type: df.veh, col: df.col, mode: 'route' });
            if (c) { made = c; c.star = df.id; c.keep = true; c.rider = df.look || null; c.celT = 2 + Math.random() * 4; c.waveT = 0; }
          }
        }
        if (made) { X._celHad[df.id] = true; X._celCd[df.id] = 0; } else X._celCd[df.id] = 0.6;
        continue;
      }
      X._celHad[df.id] = true;
      const isCar = !!e.type, d = Math.hypot(e.x - px, e.y - py);
      if (d > 640 && !(isCar && e.driver === 'player')) { e.rm = true; X._celCd[df.id] = 0.5; X._celHad[df.id] = false; continue; }   // te ver weg: dichterbij opnieuw laten beginnen
      if (isCar && e.driver !== 'ai') continue;
      if (isCar && e.bark) { e.bark.t -= dt; if (e.bark.t <= 0) e.bark = null; }
      e.celT = (e.celT == null ? 3 : e.celT) - dt;
      if (df.id === 'hennie') { X.hennieGroet(e, dt);   // zwaait af en toe, als hij iemand tegenkomt (en zegt niks)
      } else if (e.celT <= 0) {
        const TX = GT.TXT;
        if (df.id === 'arnol' && d < 150) { GT.bark(e, pick(TX.arnolPreek), 3.6); e.celT = 6 + Math.random() * 5; }
        else if (df.id === 'denkte' && d < 150 && !e.bark) { GT.bark(e, X.denkte(), 2.2); e.celT = 4 + Math.random() * 5; }
        else if (df.id === 'kees' && d < 170) { GT.bark(e, pick(TX.keesShout), 3.4); e.celT = 4 + Math.random() * 3.5; }
        else if (df.id === 'jan' && d < 110 && (e.state === 'walk' || e.state === 'idle') && !e.bark) { GT.bark(e, pick(TX.janBeg), 2.4); e.celT = 9 + Math.random() * 6; }
        else e.celT = 1.5;
      }
    }
    X._celInit = false;
  };


  /* ---------- Café Smitje: voor de deur vechten altijd twee mannen (ze slaan elkaar, maar niemand gaat dood) ---------- */
  const menLook = () => { let l, k = 0; do { l = GT.randomLook(); } while (l.fem && k++ < 20); l.fem = false; if (l.style === 'long' || l.style === 'bun') l.style = 'short'; l.acc = (l.acc || []).filter((a) => a !== 'strawhat'); return l; };
  /* Hennie zwaait kort naar iemand die nieuw in de buurt komt; daarna een tijdje niet, en naar dezelfde persoon pas weer als die weg is geweest */
  X.hennieGroet = function (e, dt) {
    e.waveT = Math.max(0, (e.waveT || 0) - dt); e.groetCd = Math.max(0, (e.groetCd || 0) - dt);
    const G = e._gegroet || (e._gegroet = new Map()), nu = S.time, bij = [];
    const kijk = (o, r) => { if (Math.hypot(o.x - e.x, o.y - e.y) < r) bij.push(o); };
    if (!S.p.car) kijk(S.p, 58); for (const o of S.peds) if (!o.dead && !o.junk) kijk(o, 48); for (const o of S.cars) if (o !== e && !o.wreck && o.driver) kijk(o, 48);
    for (const o of bij) { const l = G.get(o), nieuw = l == null || nu - l > 12; if (nieuw && (e.waveT > 0 || e.groetCd > 0)) { if (l == null) G.set(o, nu); continue; } G.set(o, nu); if (nieuw) { e.waveT = 1.7; e.groetCd = 9 + Math.random() * 6; } }
    if (G.size > 40) for (const [o, l] of G) if (nu - l > 12) G.delete(o);
  };
  X.brawlTick = function (e, dt) {
    const q = e.brawl;
    if (!q || q.dead || q.rm || !S.peds.includes(q) || e.state === 'flee' || e.state === 'fight' || e.sleeping || e.chill > 0 || e.burnT > 0 || e.crab) { e.brawl = null; return false; }
    const dx = q.x - e.x, dy = q.y - e.y, ang = Math.atan2(dy, dx), t = S.time;
    e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u';
    e.vx = e.vy = 0; e.state = 'walk'; e.anim = 0;
    const sway = Math.sin(t * 7 + e.id * 1.3) * 1.4;   // heen-en-weer-geschud (ze duwen en trekken)
    e.x = e.bx + Math.cos(ang) * sway; e.y = e.by + Math.sin(ang) * sway;
    e.bT = (e.bT == null ? Math.random() * 0.8 : e.bT) - dt;
    if (e.bT <= 0 && !(e.atkT > 0)) {
      const kk = ['pr', 'pl', 'pr', 'k1'][(Math.random() * 4) | 0];
      e.atkK = kk; e.atkDur = kk === 'k1' ? 0.42 : 0.34; e.atkT = e.atkDur; e.atkAng = ang; e.hitIn = 0;
      e.bT = 0.55 + Math.random() * 0.9; e.bHit = kk === 'k1' ? 0.17 : 0.1;
    }
    if (e.bHit > 0) {   // de klap landt: de ander schrikt even, geluid en een stofwolkje
      e.bHit -= dt;
      if (e.bHit <= 0) {
        q.hitT = 0.14;
        const d = Math.hypot(e.x - S.p.x, e.y - S.p.y); if (d < 260) { A.sfx(Math.random() < 0.5 ? 'clank' : 'ping', { x: e.x, y: e.y, v: 0.5 }); }
        GT.puff((e.x + q.x) / 2, (e.y + q.y) / 2 - 10, '#e8e0d0', 3, 26, 0.35, 1);
        if (Math.random() < 0.3) GT.floatText((e.x + q.x) / 2, (e.y + q.y) / 2, pick(['POW', 'BAM', 'AU', 'KLAP']), '#ffe070', 22);
      }
    }
    const d2 = Math.hypot(e.x - S.p.x, e.y - S.p.y);
    if (!e.bark && d2 < 130 && Math.random() < dt * 0.2) GT.bark(e, pick(GT.TXT.brawlBark), 2.6);
    return true;
  };
  /* houdt het vechtende paar bij Smitje in stand: opnieuw spawnen als ze weggerend/verwijderd zijn (niet in beeld) */
  X.brawlPopulate = function (dt) {
    const M = S.M, door = M && M.pois && M.pois.smitje;
    if (!door || S.city !== 'kets') { X._brD = null; return; }
    if (X._brD !== door) { X._brD = door; X._brInit = true; X._brCd = 0; }
    const live = S.peds.filter((e) => e.brawl && !e.club && !e.dead && !e.rm);
    if (live.length >= 2) { X._brCd = 3; return; }
    X._brCd = (X._brCd || 0) - dt; if (X._brCd > 0) return;
    const d = Math.hypot(door.x - S.p.x, door.y - S.p.y), view = Math.max(GT.view.w, GT.view.h) * 0.6;
    if (!X._brInit && d < view + 30) return;   // een vervangend paar verschijnt nooit voor de ogen van de speler
    X._brInit = false; X._brCd = 3;
    live.forEach((e) => { e.brawl = null; });
    const h = door.a || 0, pl = (u) => [door.x + Math.cos(h) * u - Math.sin(h) * 7, door.y + Math.sin(h) * u + Math.cos(h) * 7], q0 = pl(-22.5), q1 = pl(-11.5);   // binnen armlengte van elkaar, links van de deur
    const a = GT.spawnPed('civ', q0[0], q0[1], { look: menLook() }), b = GT.spawnPed('civ', q1[0], q1[1], { look: menLook() });
    [a, b].forEach((e, i) => { e.brawl = i ? a : b; e.bx = e.x; e.by = e.y; e.spd = 0; e.bT = Math.random(); });
  };

  /* Jan Smit, de eigenaar van Café Smitje, staat altijd buiten naast zijn deur: pilsje in de hand, lachen om de vechtpartij. Wordt hij weggejaagd of neergeslagen, dan komt hij (weer) naar buiten en gaat terug naar zijn plek. */
  X.smitjePopulate = function (dt) {
    const M = S.M, door = S.city === 'kets' && M && M.pois && M.pois.smitje; if (!door) { X._smM = null; return; }
    if (X._smM !== M) { X._smM = M; X._smCd = 0; }
    const P = S.p.car || S.p; if (Math.hypot(door.x - P.x, door.y - P.y) > 520 || S.peds.some((e) => e.post && !e.rm)) return;   // ook zolang hij nog neerligt niet dubbel
    if ((X._smCd -= dt) > 0) return; X._smCd = 1;
    const a = door.a || 0, c = Math.cos(a), s = Math.sin(a), L = (u, v) => [door.x + c * u - s * v, door.y + s * u + c * v], q = L(13.5, -1.5), v = Math.hypot(door.x - P.x, door.y - P.y) < 300 && X._smEer ? L(0, -1.5) : q;   // tweede keer: hij komt zijn eigen deur uit
    X._smEer = true; const e = GT.spawnPed('civ', v[0], v[1], { look: GT.CAST.smitje.look }); e.post = { x: q[0], y: q[1], a: a + Math.PI / 2 - 0.35 }; e.lachT = 1.5; e.spd = 24;
  };
  X.postTick = function (e, dt) {
    if (e.state !== 'walk' && e.state !== 'idle') { if (e.state === 'fight' && Math.hypot(S.p.x - e.post.x, S.p.y - e.post.y) > 150) { e.state = 'walk'; e.hostile = false; } return false; }
    const q = e.post, dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy); e.hostile = false;
    if (d > (e.opPost ? 5 : 1.2)) {   // terug naar zijn deur; zit er iets in de weg en kijkt er niemand, dan staat hij er gewoon weer
      e.opPost = false; const wp = d > 30 ? GT.navTarget('foot', e.x, e.y, 3.5, q.x, q.y) : q, wx = wp.x - e.x, wy = wp.y - e.y, l = Math.hypot(wx, wy) || 1, ox = e.x, oy = e.y, v = Math.min(e.spd, d / dt); GT.moveEnt(e, wx / l * v, wy / l * v, dt, 3.6);
      e.anim += dt * 7; e.poseAng = null; e.dir = Math.abs(wx) > Math.abs(wy) ? (wx > 0 ? 'r' : 'l') : wy > 0 ? 'd' : 'u'; e.ha = Math.atan2(wy, wx); e.haD = e.dir;
      e.vastT = Math.hypot(e.x - ox, e.y - oy) < v * dt * 0.3 ? (e.vastT || 0) + dt : 0; if (e.vastT > 2 && Math.hypot(e.x - S.p.x, e.y - S.p.y) > 230) { e.x = q.x; e.y = q.y; e.vastT = 0; }
      return true;
    }
    e.opPost = true; e.vx = e.vy = 0; if (d > 1.2 && !(e.ppT > 0)) { e.x += dx * dt * 2; e.y += dy * dt * 2; } e.ppT = Math.max(0, (e.ppT || 0) - dt);
    const p = S.p, pd = Math.hypot(p.x - e.x, p.y - e.y), wil = pd < 60 && !p.car ? Math.atan2(p.y - e.y, p.x - e.x) : q.a; if (e.poseAng == null) e.poseAng = q.a; e.poseAng += GT.angDiff(e.poseAng, wil) * Math.min(1, dt * 4);
    e.lachT = (e.lachT || 0) - dt; if (e.lachT < -3.5) e.lachT = 1.6 + Math.random() * 1.4;   // buldert het om de paar tellen uit
    return true;
  };

  /* ---------- junks: sjofele types die rondschuifelen of met een crackpijp op de grond zitten ---------- */
  const JSKIN = ['#cbb59c', '#bfa48a', '#d4c0a8', '#b89a80'], JHAIR = ['#3a3028', '#5a4a3a', '#8a8a80', '#2a2420'], JSHIRT = ['#6a6a5a', '#7a5a4a', '#4a5a5a', '#8a8068', '#5a4a58'], JPANTS = ['#3a3a3a', '#4a4038', '#2e3a44'];
  X.junkLook = function () {
    const r = Math.random(), ac = r < 0.3 ? ['stache'] : r < 0.5 ? ['beard'] : [];
    return { skin: pick(JSKIN), hair: pick(JHAIR), style: pick(['wild', 'short', 'long', 'beanie', 'wild']), cap: '#4a4a3a', shirt: pick(JSHIRT), pants: pick(JPANTS), shoes: '#5a4a3a', acc: ac, thin: true, long: true };
  };
  X.spawnJunk = function (x, y, sit, look) {
    const e = GT.spawnPed('civ', x, y, { look: look || X.junkLook() });
    e.junk = sit ? 2 : 1; e.spd = 11 + Math.random() * 5; e.smkT = 1 + Math.random() * 4; e.smk = 0;
    if (sit) { e.state = 'sit'; e.dir = pick(['d', 'd', 'l', 'r']); }
    return e;
  };
  /* true = verder bijwerken overslaan (zittende junk) */
  X.junkTick = function (e, dt, d) {
    const TX = GT.TXT;
    if (e.state !== 'sit') {
      if ((e.state === 'walk' || e.state === 'idle') && d < 75 && !e.bark && !S.p.car && Math.random() < dt * 0.22) GT.bark(e, pick(TX.junkBeg), 3.2);
      return false;
    }
    e.anim = 0;
    if (e.smk > 0) {
      e.smk -= dt;
      if (e.smk <= 0) { A.sfx('exhale', { x: e.x, y: e.y }); GT.puff(e.x + 5, e.y - 12, '#d8d8d0', 5, 18, 1.3, 2); if (Math.random() < 0.35) { A.sfx('cough', { x: e.x, y: e.y }); if (d < 90) GT.floatText(e.x, e.y - 26, 'KUCH', '#ddd'); } }
    } else if ((e.smkT -= dt) <= 0) { e.smk = 1.9; e.smkT = 4 + Math.random() * 4; A.sfx('smoke', { x: e.x, y: e.y }); }
    if (d < 60 && !e.bark && !S.p.car && Math.random() < dt * 0.18) GT.bark(e, pick(TX.junkSit), 3.4);
    return true;
  };
  /* houdt 2 rondlopende en 2 zittende junks in de buurt van de speler */
  X.junkPopulate = function (initial, view, pos, tileAt, solidAt) {
    const TL = GT.TL; let jw = 0, js = 0;
    S.peds.forEach((e) => { if (e.junk && !e.dead) { if (e.junk === 1) jw++; else js++; } });
    for (const sit of [false, true]) {
      let want = 2 - (sit ? js : jw), tries = 0;
      while (want > 0 && tries++ < 50) {
        const a = Math.random() * 6.283, d = initial ? 60 + Math.random() * 240 : view + 20 + Math.random() * 360, x = pos.x + Math.cos(a) * d, y = pos.y + Math.sin(a) * d, t = tileAt(x, y);
        if (solidAt(x, y) || t === TL.ROAD || t === TL.WATER || (sit && t === TL.BRICK)) continue;
        if (S.peds.some((o) => !o.dead && Math.hypot(o.x - x, o.y - y) < 14)) continue;
        X.spawnJunk(x, y, sit); want--;
      }
    }
  };
})();
