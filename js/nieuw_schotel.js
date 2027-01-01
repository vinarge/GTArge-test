/* GTArge - [NIEUW] Het gebouw op de campus van Eindje blijkt een vliegende schotel. Na het uitspelen stap je in: de schijf komt los van zijn poten, je vliegt vrij
   boven de stad, landt op een paar open plekken en schiet met lasers. Staat bewust NIET in S.cars: geen botsingen, geen verkeerslogica.
   Toestand in S.ufo; tekenen gebeurt onderaan (R.ufoTeken), de schijf zelf is een losse mesh uit r3d_eindje.js (M.schotelG). */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, IN = GT.input, R = GT.r3d, T = 16, PI = Math.PI, hyp = Math.hypot, cl = GT.clamp, pick = GT.pick;
  const THUIS = 31.5, LAND = 24, VLIEG = 135, KLEIN = 0.42, VOOR = 120, SNAP = 52;   // hoogte onderkant op de poten / geland / in de lucht; schaal in de lucht; richtpunt voor de schotel
  GT.CARS.ufo = { n: 'Gejatte Vliegende Schotel' /* [NIEUW] */, l: 56, w: 56, v: 165, a: 130, t: 1.7, hp: 400, cols: ['#e4e8ec'], ufo: true };
  const TX = GT.TXT.ufo = {   // [NIEUW]
    in: 'Instappen: de vliegende schotel', land: 'Landen', thuis: 'Landen op de poten', uit: 'Uitstappen',
    schiet: ['Spatie = laser schieten', 'LASER = schieten'],
    uitleg: ['Spatie = laser. Landen doe je in de groene ringen, met E.', 'LASER = schieten. Landen doe je in de groene ringen, met LAND.'],
    over: 'Overslaan',
    stuk: 'De schotel gaat neer. Veertig jaar onderzoek, hoppa.'
  };
  /* open plekken waar hij past (tegels); gecontroleerd op muren, bomen en weg */
  const PLEKKEN = [[42.5, 62], [52, 82], [80, 66], [116.5, 26], [59.5, 5], [106, 80], [31.5, 79.5]].map((q) => ({ x: q[0] * T, y: q[1] * T }));
  const X = GT.ufo = { PLEKKEN, TX }; let camTerug = null;
  const TEST_VRIJ = true;   // [TEST] op true: schotel, bundel en scene meteen vrij zonder uitspelen, plus een TEST-knop in het pauzemenu
  const klaar = () => S.finished || TEST_VRIJ;
  X.vrij = () => { if (klaar()) return true; const s = S.state === 'title' && GT.store.get('save'); return !!(s && s.finished); };   // voor het besturingsmenu: pas uitleg als je hem hebt
  const mag = () => klaar() && S.city === 'eindje' && S.M && S.M.schotel && GT.gfx3d && R && R.setCam;
  const camHerstel = () => { if (camTerug) { R.setCam(camTerug, true); camTerug = null; } };
  const nieuw = () => { const q = S.M.schotel; S.ufo = { type: 'ufo', x: q.x, y: q.z, ang: -PI / 2, sp: 0, vx: 0, vy: 0, hp: 400, maxHp: 400, hitT: 0, l: 56, w: 56, id: 7, hoog: THUIS, s: 1, st: 'thuis', bijHuis: true, spin: 0, rol: 0, duik: 0, cd: 0, kant: 1 }; };
  const lc = GT.loadCity; GT.loadCity = function () { S.ufo = null; if (camTerug) camHerstel(); const r = lc.apply(this, arguments); if (mag()) nieuw(); return r; };
  X.inLucht = () => { const c = S.p && S.p.car; return !!c && c.type === 'ufo'; };

  function plekBij(u) {
    const q = S.M.schotel; let b = null, bd = 48; for (const p of [{ x: q.x, y: q.z, huis: true }].concat(PLEKKEN)) { const d = hyp(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; b = p; } }
    return b;
  }
  X.plekBij = plekBij;
  function instappen(u) {
    S.p.car = u; u.sp = u.vx = u.vy = 0; u.st = 'op'; u.vh = 0; S.p.stand = null; A.sfx('carDoor'); GT.ui.carName(GT.CARS.ufo.n);
    if (R.camMode !== 'derde') { camTerug = R.camMode; R.setCam('derde', true); }
    if (!u.uitleg) { u.uitleg = true; GT.ui.toast(TX.uitleg[document.body.classList.contains('touch') ? 1 : 0], 5200); }
  }
  function vrijBij(x, y, r0) { for (let r = r0; r < 120; r += 6) for (let i = 0; i < 12; i++) { const a = PI / 2 + i * PI / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!GT.solidAt(S.M, px, py) && !GT.solidAt(S.M, px + 5, py) && !GT.solidAt(S.M, px - 5, py) && !GT.solidAt(S.M, px, py + 5)) return [px, py]; } return [x, y]; }
  function uitstappen(u) {
    const q = vrijBij(u.x, u.y, u.bijHuis ? 28 : 6); S.p.x = q[0]; S.p.y = q[1]; S.p.car = null; S.p.fx = 0; S.p.fy = 1; u.st = u.bijHuis ? 'thuis' : 'geland'; A.setEngine(false); A.sfx('carDoor'); camHerstel();
  }
  /* knop ACTIE: te voet onder de schotel, of in de schotel */
  X.actie = function (p, bd) {
    const u = S.ufo; if (!u || p.car || (u.st !== 'thuis' && u.st !== 'geland')) return null;
    const d = hyp(p.x - u.x, p.y - u.y); return d < (u.bijHuis ? 46 : 26) && 20 < bd ? { d: 20, prompt: TX.in, act: () => instappen(u) } : null;
  };
  X.cabine = function (u) {
    if (u.st === 'geland' || u.st === 'thuis') { S.prompt = TX.uit; S.act = () => uitstappen(u); return; }
    if (u.st !== 'vlieg') { S.promptBtn = '...'; return; }
    const b = plekBij(u); if (b) { S.prompt = b.huis ? TX.thuis : TX.land; S.promptBtn = 'LAND'; S.act = () => { u.st = 'af'; u.doel = b; u.bijHuis = !!b.huis; u.sp = 0; A.sfx('ok'); }; } else { S.promptBtn = '-'; if ((u.raak || 0) < 4) S.prompt = '!' + TX.schiet[document.body.classList.contains('touch') ? 1 : 0]; }   // blijft staan tot je een paar keer hebt geschoten
  };

  const doelen = (x, y, f) => { for (const e of S.peds) if (!e.dead && !e.inCar && !e.rm) f(e, hyp(e.x - x, e.y - y), false); for (const c of S.cars) if (!c.wreck && !c.rm) f(c, hyp(c.x - x, c.y - y) - 6, true); };
  function laser(u, dt) {
    const mx = u.x + Math.cos(u.ang) * VOOR, my = u.y + Math.sin(u.ang) * VOOR; let t = null, bd = SNAP, auto = false;
    doelen(mx, my, (e, d, a) => { const w = d - (e.kind === 'cop' || e.kind === 'me' || e.siren ? 12 : 0) - (e === u.doelwit ? 10 : 0); if (d < SNAP && w < bd) { bd = w; t = e; auto = a; } });   // politie gaat voor; wie je al vast had houd je vast
    u.doelwit = t; u.mik = t ? { x: t.x, y: t.y, vast: true, r: auto ? GT.CARS[t.type].l * 0.6 : 9 } : { x: mx, y: my, vast: false, r: 15 };
    u.cd -= dt; if (u.straal && (u.straal.t -= dt) <= 0) u.straal = null;
    if (!(IN.down.atk || IN.down.flame || IN.down.wpn) || u.cd > 0) return;
    u.cd = 0.17; u.raak = (u.raak || 0) + 1; u.kant = -u.kant; const x = u.mik.x + (t ? 0 : (Math.random() - 0.5) * 8), y = u.mik.y + (t ? 0 : (Math.random() - 0.5) * 8);
    u.straal = { x, y, t: 0.15, n: u.raak }; A.sfx('laser'); GT.puff(x, y, '#3dff3a', 7, 95, 0.32, 2); GT.puff(x, y, '#e6ffc8', 4, 60, 0.22, 1); if (u.raak % 3 === 0) GT.puff(x, y, '#2a5a34', 2, 22, 0.6, 3, 1);
    u.sp *= 0.995; if (!t) return;
    const wet = t.kind === 'cop' || t.kind === 'me' || t.siren;
    if (auto) { t.hp -= 42; t.hitT = 0.12; if (t.hp <= 0) GT.puff(x, y, '#444', 8, 40, 1, 3, 1); }
    else { const a = Math.atan2(t.y - u.y, t.x - u.x); GT.hurtPed(t, 40, 'p', Math.cos(a) * 70, Math.sin(a) * 70, 'fire'); if (t.dead !== true) { t.burnT = Math.max(t.burnT || 0, 0.8); t.burnTick = 0.3; } }
    GT.crime(wet ? 'copassault' : 'assault', x, y, auto ? null : t);
  }

  function neer(u) {   // neergestort: knal, KO, en de schotel staat daarna weer op zijn poten
    const q = vrijBij(u.x, u.y, 0); S.p.car = null; S.p.x = q[0]; S.p.y = q[1]; A.setEngine(false); camHerstel(); GT.explode(u.x, u.y, true); nieuw(); S.ufo.uitleg = true;
    if (S.state === 'play') GT.hurtPlayer(999, 'boom');
  }
  X.tick = function (dt) {
    if (!S.ufo && S.p && mag()) nieuw();
    if (S.ufo && !gezien() && !S.mission && !S.p.crab && !S.p.ear && S.p.hp > 0 && S.ufo.st === 'thuis') { wacht += dt; if (wacht > 1.4) { start(); return; } } else wacht = 0;
    const u = S.ufo; if (!u) return; const in_ = S.p.car === u;
    if (!in_) { if (u.st !== 'thuis' && u.st !== 'geland') { nieuw(); camHerstel(); } u.spin += dt * 0.1; u.rol *= 0.9; u.duik *= 0.9; u.mik = u.straal = null; if (u.bijHuis) u.hp = u.maxHp; return; }
    const D = GT.CARS.ufo; u.hitT = Math.max(0, u.hitT - dt);
    let thr = cl(-IN.ay(), -1, 1), st = cl(IN.ax(), -1, 1); const rem = IN.down.sprint;   // spatie en de grote rode knop zijn hier de laser; remmen gaat met S of de joystick naar achteren
    if (u.hp <= 0 && u.st !== 'valt') { u.st = 'valt'; u.vh = 20; GT.ui.toast(TX.stuk, 3200); A.sfx('crash'); }
    const grond = u.bijHuis ? THUIS : LAND; let gas = 0;
    if (u.st === 'valt') { u.vh -= 130 * dt; u.hoog += u.vh * dt; u.ang += 5 * dt; u.rol = 0.35; u.x += u.vx * dt * 0.6; u.y += u.vy * dt * 0.6; if (u.hoog < 8) { neer(u); return; } }
    else if (u.st === 'geland' || u.st === 'thuis') { u.sp = 0; if (thr > 0.3) { u.st = 'op'; u.vh = 0; } }
    else if (u.st === 'op') {
      u.vh = Math.min(46, (u.vh || 0) + 26 * dt); u.hoog += Math.min(u.vh, 6 + (VLIEG - u.hoog) * 1.6) * dt; u.ang += st * 1.2 * dt; gas = 0.5; if (u.hoog < grond + 30) { S.shake = Math.max(S.shake, 2.2); if (Math.random() < dt * 30) { const a = Math.random() * 7, r = 20 + Math.random() * 30; GT.puff(u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, pick(['#d8d2c4', '#bdb6a6']), 1, 40, 0.8, 3, 1); } }
      if (u.hoog >= VLIEG - 0.6) { u.hoog = VLIEG; u.st = 'vlieg'; u.bijHuis = false; }
    } else if (u.st === 'af') {
      const k = Math.min(1, dt * 3.4); u.x += (u.doel.x - u.x) * k; u.y += (u.doel.y - u.y) * k; u.vx = u.vy = 0; u.hoog -= Math.min(44, 5 + (u.hoog - grond) * 1.7) * dt; gas = 0.25;
      if (u.hoog <= grond + 0.3) { u.hoog = grond; u.x = u.doel.x; u.y = u.doel.y; u.st = u.bijHuis ? 'thuis' : 'geland'; if (u.bijHuis) u.hp = u.maxHp; A.sfx('crash', { v: 0.25 }); S.shake = Math.max(S.shake, 3); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; GT.puff(u.x + Math.cos(a) * 24, u.y + Math.sin(a) * 24, '#cfc8b8', 1, 30, 0.7, 3, 1); } }
    } else {
      if (thr > 0.05) u.sp += D.a * thr * dt * (1 - Math.max(0, u.sp) / (D.v * 1.15)); else if (thr < -0.05) u.sp -= D.a * (u.sp > 0 ? 2 : 0.6) * -thr * dt; else u.sp *= 1 - Math.min(1, 0.9 * dt);
      if (rem) u.sp *= 1 - Math.min(1, 3 * dt); u.sp = cl(u.sp, -D.v * 0.45, D.v); u.ang += st * D.t * dt;
      const k = Math.min(1, dt * 2.6); u.vx += (Math.cos(u.ang) * u.sp - u.vx) * k; u.vy += (Math.sin(u.ang) * u.sp - u.vy) * k; gas = Math.abs(u.sp) / D.v;
      const nx = u.x + u.vx * dt, ny = u.y + u.vy * dt; u.x = cl(nx, 44, S.M.pw - 44); u.y = cl(ny, 44, S.M.ph - 44); if (nx !== u.x || ny !== u.y) u.sp *= 1 - Math.min(1, 4 * dt);
      laser(u, dt);
    }
    if (u.st !== 'vlieg') { u.mik = u.straal = null; }
    if (!isFinite(u.ang)) u.ang = 0; u.s = u.bijHuis ? 1 - (1 - KLEIN) * smooth((u.hoog - 42) / (VLIEG - 50)) : KLEIN;
    const t = Math.min(1, dt * 4); u.rol += ((u.st === 'vlieg' ? st * 0.22 : 0) - u.rol) * (u.st === 'valt' ? 0 : t); u.duik += ((u.st === 'vlieg' ? cl(u.sp / D.v, -1, 1) * 0.16 : 0) - u.duik) * t; u.spin += dt * (0.3 + gas * 1.3);
    S.p.x = u.x; S.p.y = u.y; if (IN.hit('horn')) A.sfx('horn'); A.setEngine(true, 0.25 + gas * 0.7, 'ufo');
  };
  /* ---- scene: de schotel wordt wakker en de bundel ontstaat. Een keer na het uitspelen, zonder tekst: de speler moet er zelf achter komen ---- */
  let wacht = 0, sc = null, testGezien = false; const gezien = () => S.ufoScene || testGezien, body = document.body, LEN = 11.2, STRAAL = 5.2;
  const film = document.createElement('div'); film.id = 'film'; film.innerHTML = '<i></i><i></i><span></span>'; film.lastChild.textContent = TX.over; body.appendChild(film);
  function start() {
    sc = { t: 0, cam: R.camMode, bundel: false }; S.state = 'scene'; X.g = 0; wacht = 0; body.classList.add('film'); if (R.camMode !== 'derde') R.setCam('derde', true);
    A.setEngine(false); A.setSiren(false); A.sfx('ufowek');
  }
  function klaarMet() {
    const c = sc.cam; sc = null; X.g = 1; body.classList.remove('film'); if (c !== 'derde') R.setCam(c, true); else R.setCam('derde', true);
    if (S.finished) { S.ufoScene = true; GT.save(); } else testGezien = true;   // alleen wie het echt heeft uitgespeeld krijgt dit in zijn savegame
    if (S.state === 'scene') S.state = 'play';
  }
  const weg = (e) => { if (!sc) return; e.stopImmediatePropagation(); if (e.cancelable && e.type !== 'touchstart') e.preventDefault(); if (sc.t > 0.7 && !e.repeat) klaarMet(); };
  ['keydown', 'pointerdown', 'touchstart'].forEach((n) => window.addEventListener(n, weg, { capture: true, passive: false }));
  X.scene = () => sc;
  X.sceneTick = function (dt) {
    if (!sc) return; if (S.state !== 'scene' || !S.ufo) { const c = sc.cam; body.classList.remove('film'); sc = null; R.setCam(c, true); return; }
    sc.t += dt; const u = S.ufo, t = sc.t; u.spin += dt * (t < 2.4 ? 0.02 : Math.min(2.2, (t - 2.4) * 0.9)); if (t > 1 && t < STRAAL) S.shake = Math.max(S.shake, 0.5 + t * 0.3);
    if (t > STRAAL && !sc.bundel) { sc.bundel = true; A.sfx('ufobundel'); S.shake = 9; S.flash = 0.18; }
    if (t > STRAAL) { const k = t - STRAAL; X.g = k < 1.3 ? 0.085 * (k / 1.3) * (k / 1.3) + 0.002 : Math.min(1, 0.087 + (k - 1.3) * 0.8); if (k >= 1.3 && !sc.schiet) { sc.schiet = true; S.shake = 7; } } if (t > LEN) klaarMet();
  };
  const gu = GT.update; GT.update = function (dt) { gu(dt); X.sceneTick(dt); };
  /* vier shots: aanloop over het gras, onder de rand, de bundel omhoog, en het uitzicht vanuit de stad */
  const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const SHOTS = [[2.5, [-60, 20, 205], [-34, 15, 168], [0, 46, 0], [0, 50, 0], 50], [4.5, [74, 13, 92], [50, 11, 104], [6, 44, 0], [0, 54, 0], 62], [7.9, [30, 16, 232], [44, 12, 262], [0, 70, 0], [0, 190, 0], 66], [LEN, [-500, 150, -10], [-640, 185, -70], [0, 150, 0], [0, 170, 0], 52]];
  X.sceneCam = function () {
    if (!sc) return null; const q = S.M.schotel; let t0 = 0; for (const s of SHOTS) { if (sc.t <= s[0] || s === SHOTS[3]) { const k = smooth((sc.t - t0) / (s[0] - t0)), e = mx(s[1], s[2], k), l = mx(s[3], s[4], k); return { eye: [q.x + e[0], e[1], q.z + e[2]], look: [q.x + l[0], l[1], q.z + l[2]], fov: s[5] }; } t0 = s[0]; }
  };
  const ld = GT.loadGame, ng = GT.newGame, sv = GT.save; let vlucht = false;
  GT.loadGame = function () { vlucht = false; return ld.apply(this, arguments); }; GT.newGame = function () { vlucht = false; return ng.apply(this, arguments); }; GT.save = function () { if (!vlucht) return sv.apply(this, arguments); };
  /* [TEST] knop in het pauzemenu: naar de campus en de scene (opnieuw) bekijken. Vanaf dan wordt er niets meer opgeslagen tot je het spel opnieuw laadt */
  if (TEST_VRIJ) window.addEventListener('load', () => {
    const b = document.createElement('button'); b.className = 'btn'; b.id = 'btnUfoTest'; b.textContent = 'TEST: schotelscène'; const na = document.getElementById('btnSave'); na.parentNode.insertBefore(b, na.nextSibling);
    b.onclick = () => {
      if (!S.p || !GT.gfx3d) return; vlucht = true; document.getElementById('pause').classList.add('hidden'); if (S.p.car && S.p.car.type === 'ufo') S.p.car = null;
      S.mission = null; S.wanted = 0; S.heat = 0; GT.loadCity('eindje', 'save'); const q = S.M.schotel, v = vrijBij(q.x - 20, q.z + 150, 0); S.p.x = v[0]; S.p.y = v[1]; S.p.fx = 0.1; S.p.fy = -1; GT.fillPopulation(true);
      testGezien = false; S.ufoScene = false; S.state = 'play'; wacht = 1; GT.ui.toast('TEST: opslaan staat uit. Kies "Naar titelscherm" om met je eigen savegame verder te gaan.', 6500);
    };
  });
  const smooth = (k) => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
  X.landkaart = () => (S.ufo ? { u: S.ufo, in: S.p.car === S.ufo, L: PLEKKEN.concat([{ x: S.M.schotel.x, y: S.M.schotel.z }]) } : null);

  /* ---- tekenen ---- */
  if (!R || !R.mx) return; const { M3, mul, tr, rotY, rotZ } = R.mx, a = M3(), b = M3(), c = M3(), d = M3();
  const buis = (sol, x0, y0, z0, x1, y1, z1, r0, r1, col, n) => { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = hyp(dx, dy, dz); tr(a, x0, y0, z0); rotY(b, -Math.atan2(dz, dx)); mul(a, b, c); rotZ(b, -Math.acos(cl(dy / L, -1, 1))); mul(c, b, d); sol.tube(d, 0, 0, 0, L, r0, r0, r1, r1, col, null, n || 6, true, true); };
  X.camera = function (u) { const k = (u.s - KLEIN) / (1 - KLEIN), f = smooth((u.hoog - 30) / (VLIEG - 30)); return { D: 92 + 128 * k, H: 32 + 30 * k + (u.bijHuis ? 0 : 46 * (1 - f)), L: 176 * f, Ht: 18 * (1 - f) - u.hoog * f }; };
  /* lichtbundel: eigen mesh zonder mist, dus in heel Eindje te zien zolang er niets voor staat. Van ver weg blijft hij minstens een paar beeldpunten breed */
  let bundel = null, vorig = 0; X.g = 0;
  function bundelTeken(G, u) {
    const nu = S.time, dt = Math.min(0.1, Math.max(0, nu - vorig)); vorig = nu; const thuis = !!G && !!u && u.st === 'thuis' && S.p.car !== u && S.state !== 'title';
    if (!sc) X.g = thuis && gezien() ? Math.min(1, X.g + dt * 0.9) : Math.max(0, X.g - dt * 2.2);
    if (!G || !u || S.state === 'title' || X.g <= 0) { if (bundel) bundel.visible = false; return; }
    if (!bundel) {
      bundel = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 12, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uG: { value: 0 }, uT: { value: 0 }, uH: { value: 1500 }, uN: { value: 0 } },
        vertexShader: 'uniform float uH; varying float vY; varying vec3 vN, vV; void main(){ vec3 c = modelMatrix[3].xyz; float d = distance(cameraPosition.xz, c.xz), r = max(7.0, d * 0.013) * mix(0.55, 1.5, smoothstep(0.0, 0.35, position.y)); vec3 w = c + vec3(position.x * r, position.y * uH, position.z * r); vY = position.y; vN = vec3(position.x, 0.0, position.z); vV = vec3(cameraPosition.x - w.x, 0.0, cameraPosition.z - w.z); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader: 'uniform float uG, uT, uN; varying float vY; varying vec3 vN, vV; void main(){ if (vY > uG) discard; float f = dot(normalize(vN), normalize(vV)), b = step(0.55, fract(vY * 16.0 - uT * 1.1)); vec3 c = f > 0.86 ? vec3(1.0, 1.0, 0.9) : f > 0.5 ? vec3(0.8, 1.0, 0.3) : vec3(0.36, 0.86, 0.2); float a = f > 0.86 ? 0.96 : f > 0.5 ? 0.8 + 0.1 * b : 0.4 + 0.16 * b; if (uG < 1.0) { float e = smoothstep(0.0, min(0.07, uG * 0.6), uG - vY); c = mix(vec3(0.36, 0.95, 0.2), c, e); a *= e; } a *= 1.0 - smoothstep(0.55, 1.0, vY); gl_FragColor = vec4(c, a); }' }));
      bundel.frustumCulled = false; bundel.renderOrder = 3.2; R.scene().add(bundel);
    }
    const U = bundel.material.uniforms; bundel.visible = true; bundel.position.set(u.x, G.position.y + 99 * u.s, u.y); bundel.updateMatrixWorld(); U.uG.value = X.g; U.uT.value = nu; U.uH.value = R.camTP ? 1500 : 90;
  }
  X.bundelUit = () => { if (bundel) bundel.visible = false; };   // de bundel hoort alleen bij Eindje
  X.teken = function (sol, fxA, fxB, FUV, gh) {
    const M = S.M, G = M && M.schotelG, u = S.ufo; bundelTeken(G, u); if (!G) return;
    const q = M.schotel, weg = !!u && !(u.bijHuis && u.hoog <= THUIS + 0.5); if (q.dak) q.dak.h = weg ? 999 : 32;
    if (!u) { G.position.set(q.x, 0, q.z); G.scale.setScalar(1); G.rotation.set(0, 0, 0); G.children[0].rotation.y = 0; return; }
    const zweef = u.st === 'vlieg' ? Math.sin(S.time * 1.7) * 1.6 : 0, hg = u.hoog + zweef;
    G.position.set(u.x, hg - THUIS * u.s, u.y); G.scale.setScalar(u.s); G.rotation.order = 'YZX'; G.rotation.set(u.rol, -u.ang, -u.duik); G.children[0].rotation.y = u.spin + (u.bijHuis ? 0 : 0);
    const pulse = Math.sin(S.time * 4), ring = (x, z, r, col, al) => fxB.flat(x, gh(M, x, z) + 0.4, z, 0, (r + pulse) * 2.1, (r + pulse) * 2.1, FUV('ring'), col, al || 0.95), in_ = S.p.car === u;
    if (u.st === 'thuis' && R.camTP && (sc ? sc.t > 1.1 : X.g > 0)) for (let i = 0; i < 16; i++) {   // lampjes langs de rand: eerst haperend, daarna een looplicht
      const a = i / 16 * PI * 2 + u.spin * 0.3, aan = sc && sc.t < STRAAL ? Math.sin(i * 7.3 + Math.floor(sc.t * 9) * 2.1) > 1.9 - sc.t * 0.62 : (i + Math.floor(S.time * 7)) % 4 === 0; if (aan) { fxB.sprite(u.x + Math.cos(a) * 71.5, 51.5, u.y + Math.sin(a) * 71.5, 9, 9, FUV('bol'), [0.5, 1, 0.3], 0.55); fxB.sprite(u.x + Math.cos(a) * 72, 51.5, u.y + Math.sin(a) * 72, 4.6, 4.6, FUV('bol'), [0.95, 1, 0.75], 1); }
    }
    if (sc && sc.t > 3.6) { const r = Math.min(1, (sc.t - 3.6) / 1.6) * (30 + 5 * Math.sin(S.time * 23)); fxB.sprite(u.x, 101, u.y, r, r, FUV('bol'), [0.55, 1, 0.3], 0.4); fxB.sprite(u.x, 101, u.y, r * 0.5, r * 0.5, FUV('bol'), [1, 1, 0.85], 0.95); }   // de antenne laadt op
    if (!u.bijHuis || u.hoog > 60) {
      const k = cl((90 - u.hoog) / 50, 0, 1); if (k > 0 && !u.bijHuis) for (let i = 0; i < 3; i++) { const h = u.ang + PI / 6 + i * PI * 2 / 3, cx = Math.cos(h), cz = Math.sin(h), y1 = u.hoog - LAND * k; buis(sol, u.x + cx * 21, y1 + 0.6, u.y + cz * 21, u.x + cx * 14, u.hoog + 3, u.y + cz * 14, 1, 1.5, '#c9ccd4', 8); tr(a, u.x + cx * 21, y1, u.y + cz * 21); sol.tube(a, 0, 0, 0, 1.4, 3.4, 3.4, 2.6, 2.6, '#5a93b4', null, 10, true, true); }   // landingspoten klappen uit
      const r = 62 * u.s * 2; fxB.flat(u.x, gh(M, u.x, u.y) + 0.3, u.y, 0, r, r, FUV('bol'), [0.05, 0.04, 0.1], 0.34);
    }
    if (sc) return; if (!in_) { ring(u.x, u.y, u.bijHuis ? 30 : 14, [0.4, 0.95, 1]); return; }
    /* landingsplekken: groene dubbele ring met een lichtbundel, dus van ver te zien */
    if (u.st === 'vlieg') {
      const bij = plekBij(u), L = [{ x: q.x, y: q.z, huis: true }].concat(PLEKKEN); for (const p of L) { if (hyp(p.x - u.x, p.y - u.y) > 620) continue; const k = bij === p || (bij && bij.huis && p.huis), col = k ? [0.55, 1, 0.6] : [0.25, 0.95, 0.4]; if (!p.huis) { ring(p.x, p.y, 34, col); ring(p.x, p.y, 15, col, 0.8); } else ring(p.x, p.y, 54, col); for (const w of [7, 2.6]) fxB.sprite(p.x, p.huis ? 110 : 75, p.y, w, p.huis ? 140 : 150, FUV('white'), w > 5 ? [0.3, 1, 0.45] : [0.8, 1, 0.85], (k ? 0.42 : 0.26) + (w < 5 ? 0.2 : 0)); }
      const m = u.mik; if (m) { ring(m.x, m.y, m.r * (m.vast ? 1.15 : 1), m.vast ? [1, 0.25, 0.18] : [1, 0.88, 0.24], m.vast ? 1 : 0.7); }
    }
    /* lasers: felgroen, witte kern, zachte gloed eromheen, lopende lichtbobbels en een inslag in dezelfde kleur */
    const s = u.straal; if (s) {
      const nx = -Math.sin(u.ang), nz = Math.cos(u.ang), vx = Math.cos(u.ang), vz = Math.sin(u.ang), y = gh(M, s.x, s.y) + 4, k = cl(s.t / 0.15, 0, 1), f = 0.35 + 0.65 * k, oog = R.camera().position, bol = FUV('bol'), wit = FUV('white'), G1 = [0.1, 1, 0.16], G2 = [0.5, 1, 0.4], G3 = [0.95, 1, 0.9];
      for (const z of [-1, 1]) {
        const A0 = [u.x + nx * 11 * z + vx * 12, hg + 2, u.y + nz * 11 * z + vz * 12], B0 = [s.x, y, s.y], dx = B0[0] - A0[0], dy = B0[1] - A0[1], dz = B0[2] - A0[2], ex = oog.x - (A0[0] + B0[0]) / 2, ey = oog.y - (A0[1] + B0[1]) / 2, ez = oog.z - (A0[2] + B0[2]) / 2;
        let qx = dy * ez - dz * ey, qy = dz * ex - dx * ez, qz = dx * ey - dy * ex; const L = hyp(qx, qy, qz) || 1; qx /= L; qy /= L; qz /= L; const vol = z === u.kant ? 1 : 0.72;
        const band = (b0, b1, col, al) => fxB.face([A0[0] - qx * b0, A0[1] - qy * b0, A0[2] - qz * b0], [B0[0] - qx * b1, B0[1] - qy * b1, B0[2] - qz * b1], [B0[0] + qx * b1, B0[1] + qy * b1, B0[2] + qz * b1], [A0[0] + qx * b0, A0[1] + qy * b0, A0[2] + qz * b0], 0, 1, 0, col, al, wit);
        band(2.6 * f, 5.2 * f, G1, 0.2 * vol); band(1.7 * f, 3.2 * f, G1, 0.34 * vol); band(1.1 * f, 1.8 * f, G2, 0.95 * vol); band(0.5 * f, 0.8 * f, G3, 1);
        for (let i = 0; i < 4; i++) { const p = (i / 4 + (1 - k) * 0.25 + (z > 0 ? 0.12 : 0)) % 1, r = (4.5 + 4 * p) * f; fxB.sprite(A0[0] + dx * p, A0[1] + dy * p, A0[2] + dz * p, r, r, bol, G2, 0.75); }
        fxB.sprite(A0[0], A0[1], A0[2], 9 * f, 9 * f, bol, G1, 0.55); fxB.sprite(A0[0], A0[1], A0[2], 4.5 * f, 4.5 * f, bol, G3, 1);
      }
      const g = 1 - k, r = 16 + 26 * g; fxB.flat(s.x, y - 3.4, s.y, 0, 46, 46, bol, G1, 0.34 * f); fxB.flat(s.x, y - 3.3, s.y, 0, r * 2, r * 2, FUV('ring'), G2, 0.95 * k);
      fxB.sprite(s.x, y + 2, s.y, 30 * f, 30 * f, bol, G1, 0.4); fxB.sprite(s.x, y + 2, s.y, 18 * f, 18 * f, bol, G2, 0.7); fxB.sprite(s.x, y + 2, s.y, 9 * f, 9 * f, bol, G3, 1);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + s.n * 1.7, d = 6 + 20 * g * (0.7 + 0.3 * Math.sin(i * 5 + s.n)); fxB.sprite(s.x + Math.cos(a) * d, y + 2 + 13 * g * (1 - g * 0.6), s.y + Math.sin(a) * d, 2.6 * f, 2.6 * f, bol, i % 2 ? G3 : G2, 1); }   // vonken
    }
    if (u.hp < u.maxHp * 0.4) for (let i = 0; i < 5; i++) { const p = (S.time * 0.9 + i / 5) % 1, rr = 4 + p * 9; fxB.sprite(u.x - Math.cos(u.ang) * (12 + p * 34) + Math.sin(i * 9) * 4, hg + 12 + p * 16, u.y - Math.sin(u.ang) * (12 + p * 34), rr, rr, FUV('wolk'), [0.3, 0.28, 0.32], 0.9 * (1 - p)); }
  };
})();
