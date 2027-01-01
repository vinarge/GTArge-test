/* GTArge - [NIEUW] poppodium O13 in 3D: het gebouw (zwarte kussengevel vol cd's), de zaal, en het tekenen van het optreden. Logica en muziek: nieuw_optreden.js. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, R = GT.r3d, hx = R.hx, PI = Math.PI, PI2 = PI * 2, O = GT.optreden;
  const ZW = '#1d1a24', ZW2 = '#2a2633', GRIJS = '#565264', ROZE = '#ff3f8f', klem = (x, a, b) => Math.max(a, Math.min(b, x)), zacht = (k) => { k = klem(k, 0, 1); return k * k * (3 - 2 * k); };

  /* ---------- het gebouw: voorgevel lokaal op z = 0, kijkt naar +z ---------- */
  R.o13Bouw = function (K) {
    const { M, G, lamps, bord, Q, litGeo, snij } = K;
    return { o13(b) {
      const xf = [b.x, 0, b.z, b.a], W = b.w / 2, D = b.d, H = 60, g = G('big', b.x, b.z), s = G('small', b.x, b.z), d = G('deco', b.x, b.z), q = Q(d, xf), zij = [[xf, W], [[b.x - Math.cos(b.a) * W + Math.sin(b.a) * D / 2, 0, b.z - Math.sin(b.a) * W - Math.cos(b.a) * D / 2, b.a + PI / 2], D / 2], [[b.x + Math.cos(b.a) * W + Math.sin(b.a) * D / 2, 0, b.z + Math.sin(b.a) * W - Math.cos(b.a) * D / 2, b.a - PI / 2], D / 2], [[b.x + Math.sin(b.a) * D, 0, b.z - Math.cos(b.a) * D, b.a + PI], W]];
      g.at(...xf); g.bevel(-W, 0, -D, W, H, 0, 2.2, ZW); g.at(...xf); g.bevel(-W * 0.62, H - 1, -D * 0.86, W * 0.5, H + 20, -D * 0.34, 1.6, ZW2); s.at(...xf); s.box(W * 0.56, H, -D * 0.7, W * 0.56 + 12, H + 8, -D * 0.7 + 14, GRIJS); s.at(...xf); s.box(W * 0.6, H, -D * 0.4, W * 0.6 + 8, H + 6, -D * 0.4 + 8, GRIJS);
      /* kussens met een cd als knoop, rondom */
      zij.forEach(([x, w], zi) => { const n = Math.round(2 * w / 15), br = 2 * w / n, y0 = 24, rijen = 2, h = (H - y0 - 3) / rijen; for (let r = 0; r < rijen; r++) for (let i = 0; i < n; i++) { if (zi === 0 && r === 1 && Math.abs(i + 0.5 - n / 2) < 2.2) continue; const a = -w + i * br + 0.7, y = y0 + r * h; s.at(...x); s.bevel(a, y, -0.3, a + br - 1.4, y + h - 1.4, 2.1, 1.5, (i + r) % 2 ? '#332e3e' : '#28242f'); const cx = a + br / 2 - 0.7, cy = y + h / 2 - 0.7, ring = (rr, z, c) => { const P = []; for (let k = 0; k < 14; k++) P.push([cx + Math.cos(k / 14 * PI2) * rr, cy + Math.sin(k / 14 * PI2) * rr]); snij(d, x, P, z - 0.05, z, c); }; ring(3.5, 2.3, '#d5dbe6'); d.at(...x); d.tri([cx, cy, 2.36], [cx + 3.2, cy + 1, 2.36], [cx + 2, cy + 2.7, 2.36], hx('#9fe8ff')); d.tri([cx, cy, 2.36], [cx - 3.2, cy - 1, 2.36], [cx - 2, cy - 2.7, 2.36], hx('#ffb0e0')); ring(1.1, 2.42, ZW); } if (zi) { const p = Q(d, x); p(-w + 3, 3, w - 3, 20, 0.2, '#24202c'); p(-w + 3, 20, w - 3, 21.2, 0.25, ROZE); } });
      /* ingang: glas, warm licht, affiches */
      q(-W + 3, 1, W - 3, 21, 0.2, '#24202c'); for (let i = -1; i <= 1; i += 2) { s.at(...xf); s.box(i * 9 - 8.6, 0, 0, i * 9 + 8.6, 19.4, 1, '#3a3644'); q(i * 9 - 7.4, 0.8, i * 9 - 0.4, 17.6, 1.1, '#ffb75a'); q(i * 9 + 0.4, 0.8, i * 9 + 7.4, 17.6, 1.1, '#ffb75a'); q(i * 9 - 1.8, 7, i * 9 - 1, 11, 1.2, ZW); q(i * 9 + 1, 7, i * 9 + 1.8, 11, 1.2, ZW); litGeo.at(...xf); litGeo.quad([i * 9 - 7.4, 0.8, 1.25], [i * 9 + 7.4, 0.8, 1.25], [i * 9 + 7.4, 17.6, 1.25], [i * 9 - 7.4, 17.6, 1.25], hx('#ffcf7a')); }
      g.at(...xf); g.bevel(-22, 20.6, 0, 22, 23.6, 11, 0.8, ROZE, { bottom: true }); M.daken.push({ x: b.x, z: b.z, c: Math.cos(b.a), s: Math.sin(b.a), x0: -22, x1: 22, z1: 11, h: 20.6 });
      [[-W + 9, '#ffd23f'], [-W + 21, '#3ad0ff'], [W - 21, '#7dff6a'], [W - 9, '#ff7a3a']].forEach((p, i) => { s.at(...xf); s.box(p[0] - 5, 4, 0, p[0] + 5, 18, 0.9, GRIJS); q(p[0] - 4.2, 4.8, p[0] + 4.2, 17.2, 1, p[1]); q(p[0] - 2, 7, p[0] + 2, 13, 1.06, ZW); q(p[0] - 1.4, 13, p[0] + 1.4, 15.8, 1.06, ZW); q(p[0] - 3.4, 5.4, p[0] + 3.4, 6.3, 1.06, i % 2 ? '#fffaf0' : ZW); });
      bord(G('big', b.x, b.z), xf, 'O13' /* [NIEUW] */, '#ffffff', 0, H - 19, 3.4, 34, 0, ROZE, 2.4); for (const x of [-16, 16]) lamps.push([b.x + Math.cos(b.a) * x - Math.sin(b.a) * 12, 14, b.z + Math.sin(b.a) * x + Math.cos(b.a) * 12, 1.5, '#7a2f58']);
    } };
  };

  /* ---------- de zaal: staat ver buiten de stad, wordt pas gemaakt bij het eerste optreden ---------- */
  const HX = -6000, VL = 13, RZ = -16; let zaal = null;
  function bouwZaal() {
    const MT = R.materials(), g = new R.Geo(), f = new R.Geo(), b = (x0, y0, z0, x1, y1, z1, c, gg) => { (gg || g).at(0, 0, 0, 0); (gg || g).box(x0, y0, z0, x1, y1, z1, c); };
    b(-210, -2, -80, 210, 0, 230, '#3a3444', f); b(-210, 0, -84, 210, 150, -78, '#2c2836', f); for (const s of [-1, 1]) b(s < 0 ? -214 : 208, 0, -84, s < 0 ? -208 : 214, 150, 230, '#2c2836', f);
    b(-92, 0, -62, 92, VL - 1.2, 2, '#2a2633'); b(-94, VL - 1.2, -62, 94, VL, 4, '#4a4456'); for (let x = -84; x <= 84; x += 14) b(x - 5.4, 2, 2, x + 5.4, VL - 3, 2.8, '#1c1924');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * 78, y = VL + i * 15; b(x - 11, y, -12, x + 11, y + 14, 2, '#211e29'); for (const k of [-5, 5]) { b(x + k - 3.8, y + 3.2, 2, x + k + 3.8, y + 10.8, 2.6, '#6a6478'); } }   // luidsprekertorens
    for (const z of [-40, 0]) { for (const y of [92, 98]) b(-96, y, z, 96, y + 1.2, z + 1.2, '#8b8896'); for (let x = -96; x <= 90; x += 8) { b(x, 92, z + 0.2, x + 1, 98, z + 1, '#8b8896'); } } for (const s of [-1, 1]) for (const z of [-40, 0]) b(s * 95 - 1.4, 0, z - 1, s * 95 + 1.4, 98, z + 1.6, '#77738a');
    b(-48, VL, -56, -30, VL + 9, -44, '#3b3648'); b(30, VL, -56, 48, VL + 9, -44, '#3b3648'); b(-9, VL, -52, 9, VL + 10, -42, '#3b3648'); b(-7, VL + 10, -50, 7, VL + 11, -44, '#c9ccd4');   // versterkers en de tafel van de dj
    b(-210, 52, 168, 210, 56, 230, '#3a3444'); b(-210, 56, 168, 210, 66, 170, '#4a4456');   // balkon
    const G0 = new THREE.Group(); for (const [q, lijn] of [[f, null], [g, MT.lijnG]]) { const geo = q.build(!!lijn), m = new THREE.Mesh(geo, MT.plain); m.receiveShadow = true; m.castShadow = !!lijn; G0.add(m); if (lijn) { const l = new THREE.Mesh(geo, lijn); l.renderOrder = 1.2; G0.add(l); } }
    G0.position.set(HX, 0, 0); R.scene().add(G0); return G0;
  }

  /* ---------- licht en camera per nummer ---------- */
  const KL = [[1, 0.32, 0.55], [0.25, 0.7, 1], [1, 0.72, 0.2], [0.45, 1, 0.4], [0.75, 0.4, 1], [1, 0.38, 0.22], [0.3, 1, 0.9], [1, 0.95, 0.85], [1, 0.4, 0.8]];
  const KL2 = [[0.3, 0.6, 1], [1, 0.3, 0.7], [0.8, 0.25, 1], [1, 0.95, 0.3], [0.3, 1, 0.8], [1, 0.85, 0.3], [1, 0.35, 0.6], [0.3, 0.5, 1], [0.35, 1, 0.9]];
  O.licht = function (sun, amb, richting) {
    const q = O.bezig; if (!q) return; const p = q.puls, k = q.fase === 'in' ? [0.16, 0.14, 0.3] : q.fase === 'uit' ? [1, 0.9, 0.75] : KL[q.s.stijl].map((v, i) => (v * 0.8 + KL2[q.s.stijl][i] * 0.2 * p) * (0.72 + 0.4 * p)); sun.color.setRGB(k[0], k[1], k[2]); const a = q.fase === 'in' ? 0.3 : 0.42; amb.color.setRGB(a * 0.75 + k[0] * 0.08, a * 0.6 + k[1] * 0.08, a + k[2] * 0.08); richting.set(0.35, 0.75, 0.55);
  };
  const MIX = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const CAM = [[[-34, 27, 58], [30, 24, 52], [0, 25, RZ], 44], [[60, 18, -2], [36, 20, 12], [0, 26, RZ], 46], [[18, 42, -58], [-14, 36, -50], [0, 17, 50], 64], [[-10, 112, 150], [6, 54, 96], [0, 22, RZ], 48], [[-16, 33, 40], [12, 30, 26], [0, 25, RZ], 50], [[11, 29, 12], [-8, 27, 8], [0, 26.5, RZ], 36], null, [[-78, 50, 150], [-30, 44, 128], [0, 26, RZ], 46], null];
  O.cam = function () {
    const q = O.bezig; if (!q) return null; let e, l, fov = 50; if (q.fase === 'in') { const k = zacht(q.t / 4); e = MIX([60, 40, 170], [20, 34, 120], k); l = [0, 26, RZ]; } else if (q.fase === 'uit') { const k = zacht(q.t / 2.6); e = MIX([0, 44, -58], [0, 60, -64], k); l = [0, 14, 70]; fov = 66; } else {
      const s = q.s, k = klem((q.t - s.t0) / s.len, 0, 1), c = CAM[s.stijl], r = held(q); if (s.stijl === 6) { const a = 0.4 + k * 2.3; e = [r.x + Math.cos(a) * 46, 27 + 8 * k, r.z + Math.sin(a) * 46]; l = [r.x, 26, r.z]; } else if (s.stijl === 8) { const a = 0.95 + k * 1.2; e = [r.x * 0.9 + Math.cos(a) * 52, 50 - 4 * k, r.z + Math.sin(a) * 50]; l = [r.x, r.y + 3, r.z]; fov = 46; } else { e = MIX(c[0], c[1], k); l = [c[2][0] + r.x * 0.5, c[2][1], c[2][2]]; fov = c[3]; } fov -= q.puls * 2;
    }
    return { eye: [HX + e[0], e[1], e[2]], look: [HX + l[0], l[1], l[2]], fov, mid: { x: HX, z: 20 }, zaal: true };
  };

  /* ---------- de moves ---------- */
  function held(q) {
    const s = q.s, o = { x: 0, y: VL, z: RZ, ang: PI / 2, swing: 0, flash: 0, dead: 0, gun: null, arms: { r: 0.2, l: 0.4 }, angry: 0, scared: 0, sm: 1, smK: 'mic', id: 3, ph: 0, amp: 0, rate: 7, turn: 0, praat: 1 }; if (q.fase === 'in') { o.sm = 0; o.praat = 0; o.knik = -0.25; return o; } if (q.fase === 'uit') { o.sm = 0; o.praat = 0; o.z = -4; o.arms = { r: 2.6, l: 2.6 }; o.lean = 0.1; o.ang = PI / 2; return o; }
    const b = q.b, hop = Math.abs(Math.sin(PI * b)), f = b - Math.floor(b), w = Math.sin(PI * b), t = (q.t - s.t0) / s.len;
    switch (s.stijl) {
      case 0: o.y += hop * 2.2; o.x = Math.sin(b * PI / 4) * 16; o.arms.l = 1.2 + 1.1 * (1 - f); o.lean = -0.12 * hop; break;   // stuiteren, vrije hand pompt op de tel
      case 1: o.legs = [0.75, -0.55]; o.legK = 0.5; o.lean = -0.32 - 0.1 * w; o.arms.l = 1.1 + 0.6 * w; o.y -= 0.8; o.ang -= 0.75; o.angry = 1; break;   // diep door de knieen, recht de camera in
      case 2: o.y += hop * 6.5; o.air = 0; o.arms.l = 2.7; o.legs = [0.4 * hop, -0.3 * hop]; o.legK = 0.7 * hop; break;   // hoog springen
      case 3: { const v = Math.cos(b * PI / 4); o.x = Math.sin(b * PI / 4) * 44; o.z = -8; o.ang = PI / 2 - v * 1.15; o.ph = b * PI * 2; o.amp = 0.9 * Math.abs(v); o.arms.l = 1.3 + 0.5 * w; break; }   // heen en weer over het hele podium
      case 4: o.lean = -0.25 - 0.28 * hop; o.knik = -0.45 * hop + 0.2; o.legs = [0.3, -0.3]; o.legK = 0.3; o.arms.l = 0.9; o.y += hop * 0.8; o.angry = 1; break;   // headbangen
      case 5: o.ang += Math.sin(b * PI / 2) * 0.35; o.arms.l = f < 0.5 ? 1.55 : 1.1; o.lean = -0.1 + 0.06 * w; o.angry = 1; o.z = -10; break;   // dichtbij, wijst het publiek aan
      case 6: o.ang = PI / 2 + (Math.floor(b / 2) + zacht((b / 2 - Math.floor(b / 2)) * 1.6)) * PI; o.arms.l = 1.5; o.y += hop * 1.4; break;   // om zijn as
      case 7: o.legs = [1.35, -0.25]; o.legK = 1.35; o.y -= 3.4; o.lean = 0.12 + 0.1 * w; o.arms.l = 2.3 + 0.5 * w; o.scared = 0; break;   // op een knie
      default: {   // de duik: aanloop, sprong, en dan over de handen door de zaal
        const a = klem(t / 0.3, 0, 1), u = klem((t - 0.3) / 0.7, 0, 1); o.ang = PI / 2; if (a < 1) { const sp = klem((a - 0.4) / 0.6, 0, 1); o.z = RZ + a * 40; o.y = a < 0.4 ? VL : VL + Math.sin(sp * PI) * 16 + sp * 3; o.ph = a * 14; o.amp = a < 0.4 ? 1 : 0; o.rate = 10; if (sp > 0) { o.arms = { r: 2.5, l: 2.6 }; o.sm = 0; o.dead = zacht((sp - 0.45) / 0.5); o.rug = 1; } } else { o.dead = 1; o.rug = 1; o.sm = 0; o.y = VL + 8 + hop * 1.5; o.z = RZ + 40 + u * 24; o.x = Math.sin(u * 3.4) * 24; o.ang = PI / 2 + u * 2.4; o.arms = { r: 2.5 + 0.3 * w, l: 2.3 - 0.3 * w }; } }
    }
    return o;
  }

  const LET = { O: ['01110', '10001', '10001', '10001', '01110'], 1: ['010', '110', '010', '010', '111'], 3: ['111', '001', '011', '001', '111'] }, NAAM = ['O', '1', '3'];
  const P0 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  O.teken = function (sol, fxB, FUV, persoon, prep, heldLook) {
    const q = O.bezig; if (zaal) zaal.visible = !!q; if (!q) return; if (!zaal) zaal = bouwZaal();
    const show = q.fase === 'show', s = q.s, st = show ? s.stijl : 7, c1 = q.fase === 'in' ? [0.3, 0.25, 0.6] : KL[st], c2 = KL2[st], p = q.puls, b = show ? q.b : S.time * 1.4, wit = FUV('white'), bol = FUV('bol');
    /* de held */
    const hd = held(q); { const o = Object.assign({}, hd); o.x += HX; sol.k = 1; persoon(sol, prep(heldLook), o); }
    /* publiek: drie rijen echte mensen, daarachter donkere ruggen met armen */
    const mob = R.small, V = q.volk; V.forEach((e, i) => { if (mob && e.id % 3 === 2 && e.z > 24) return; const bb = b + e.f, hop = Math.abs(Math.sin(PI * bb)), duik = show && s.duik, o = { x: HX + e.x, y: 0, z: e.z, ang: -PI / 2 + Math.sin(e.id) * 0.2, swing: 0, flash: 0, dead: 0, gun: null, arms: null, angry: 0, scared: 0, id: e.id, ph: 0, amp: 0, rate: 7, turn: 0, praat: i % 3 ? 1 : 0 }; if (q.fase === 'in') { o.arms = { r: i % 4 === 0 ? 2.6 : 0.2, l: 0.2 }; o.y = i % 3 ? 0 : hop; } else { o.y = hop * (2 + (i % 3)); const w = Math.sin(PI * bb) * 0.3; o.arms = duik || q.fase === 'uit' ? { r: 2.75 + w, l: 2.7 - w } : e.soort === 0 ? { r: 2.6 + w, l: 2.6 - w } : e.soort === 1 ? { r: 1.5 + hop, l: 0.3 } : e.soort === 2 ? { r: 2.2, l: 2.2 + w } : { r: 0.5, l: 2.5 + w }; if (e.soort === 3) o.knik = -0.3 * hop; } sol.k = mob ? 0.36 : 0.4; persoon(sol, prep(e.look), o); }); sol.k = 1;
    sol.ow = 0.5; const nR = mob ? 42 : 60, don = [hx('#4a4160'), hx('#3d3650'), hx('#574b6e')], huid = hx('#8a6a78'); for (let i = 0; i < nR; i++) { const r = i / 18 | 0, x = (i % 18 - 8.5) * 11.5 + Math.sin(i * 7.7) * 4, z = (mob ? 62 : 80) + r * 17 + Math.sin(i * 3.1) * 5, hop = Math.abs(Math.sin(PI * (b + Math.sin(i * 5.3) * 0.1))) * 2.6, k = don[i % 3]; P0[3] = HX + x; P0[7] = hop; P0[11] = z; sol.tube(P0, 0, 0, 0, 9.4, 1.9, 1.5, 2.7, 1.7, k, null, 7, true, false); sol.sph(P0, 0, 9.2, 0, 3.5, 1.7, 1.9, k, 8, 5); sol.sph(P0, 0, 13, 0, 2.2, 2.5, 2.2, don[(i + 1) % 3], 8, 6); if (i % 3 !== 1) for (const a of i % 3 ? [1] : [-1, 1]) sol.tube(P0, a * 3.2, 0, 9.5, 18 + Math.sin(PI * b + i) * 1.2, 0.85, 0.85, 0.6, 0.6, i % 2 ? huid : k, null, 5, true, false); } sol.ow = 1;
    /* ledmuur achter het podium: balken, letters, golven, dambord */
    const vl = (x0, y0, x1, y1, z, c, a) => fxB.face([HX + x0, y0, z], [HX + x1, y0, z], [HX + x1, y1, z], [HX + x0, y1, z], 0, 0, 1, c, a, wit);
    vl(-62, 24, 62, 88, -76, [0.05, 0.04, 0.09], 1); const NX = 17, NY = 9, bx = 120 / NX, by = 60 / NY, mode = q.fase === 'in' ? -1 : q.fase === 'uit' || (show && Math.floor(b / 4) % 2 === 1 && !s.snel) ? 9 : st % 4;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      let v = 0, c = c1; if (mode === 9) { const k = i < 7 ? 0 : i < 11 ? 1 : 2, u = i - [1, 8, 12][k]; if (j >= 1 && j < 6 && LET[NAAM[k]][5 - j][u] === '1') { v = 0.75 + 0.25 * p; c = k === 1 ? c2 : c1; } } else if (mode === 0) { const h = (0.35 + 0.65 * Math.abs(Math.sin(i * 2.3 + Math.floor(b * 2) * 1.7))) * NY * (0.45 + 0.55 * p); v = j < h ? 1 : 0; if (j > NY * 0.6) c = c2; } else if (mode === 1) { v = Math.sin(i * 0.8 + b * 2) * 0.5 + 0.5 > j / NY ? 1 : 0.12; if (j % 2) c = c2; } else if (mode === 2) { v = (i + j + Math.floor(b * 2)) % 2 ? 1 : 0.1; c = (i + j) % 4 < 2 ? c1 : c2; } else if (mode === 3) { const r = Math.hypot(i - 8, (j - 4) * 1.5); v = Math.floor(r - b * 4 + 400) % 4 < 2 ? 1 : 0.08; if (r % 4 < 2) c = c2; } else v = 0.05;
      if (v > 0.03) vl(-60 + i * bx + 0.5, 26 + j * by + 0.5, -60 + (i + 1) * bx - 0.5, 26 + (j + 1) * by - 0.5, -75.4, c, Math.min(1, v));
    }
    /* lichtbundels uit de truss */
    if (q.fase !== 'in') for (let i = 0; i < 10; i++) { const x = (i - 4.5) * 19, z = i % 2 ? 1 : -39, a = Math.sin(b * PI / 4 + i * (st % 2 ? 0.9 : 2.1)) * 0.55, n = (i % 2 ? 0.5 : 0.25) + Math.sin(b * PI / 8 + i) * 0.35, L = 110, ex = x + Math.sin(a) * L, ez = z + n * L * 0.8, w = 8 + 5 * p, al = 0.13 + 0.2 * p, c = i % 2 ? c1 : c2; for (const u of [[1, 0], [0, 1]]) fxB.face([HX + x - u[0], 92, z - u[1]], [HX + x + u[0], 92, z + u[1]], [HX + ex + u[0] * w, 0, ez + u[1] * w], [HX + ex - u[0] * w, 0, ez - u[1] * w], 0, 1, 0, c, al, wit); fxB.sprite(HX + x, 92, z, 7, 7, bol, [1, 1, 0.92], 0.95); }
    /* volgspot op de rapper */
    if (q.fase !== 'in') { const x = HX + hd.x, y = hd.y, z = hd.z, w = 9; for (const u of [[1, 0], [0, 1]]) for (const v of [1, 0.6]) fxB.face([x - 1, 100, z + 46], [x + 1, 100, z + 46], [x + u[0] * w * v, y - u[1] * 2, z + u[1] * w * v], [x - u[0] * w * v, y + u[1] * 2, z - u[1] * w * v], 0, 1, 0, [1, 0.97, 0.88], 0.07, wit); if (hd.y < VL + 7.9) fxB.flat(x, VL + 0.25, z, 0, 26, 22, bol, [1, 0.96, 0.85], 0.3); }
    /* vuurwerk op de wissel, rook en snippers */
    if (show) { const u = (q.t - s.t0) / 0.7; if (u < 1 && !(s.snel && s.stijl % 2)) for (const x of [-66, -44, 44, 66]) for (let k = 0; k < 6; k++) { const h = (k / 6) * 34 * Math.sin(Math.min(1, u * 1.3) * PI * 0.9), r = (7 - k * 0.8) * (1 - u * 0.5); fxB.sprite(HX + x + Math.sin(k * 3 + S.time * 30) * 0.8, VL + 2 + h, -4, r, r * 1.5, bol, k < 2 ? [1, 0.95, 0.6] : k < 4 ? [1, 0.62, 0.15] : [0.9, 0.25, 0.1], 0.9); } }
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 22 + Math.sin(S.time * 0.5 + i) * 6, r = 26 + Math.sin(S.time + i * 2) * 4; fxB.sprite(HX + x, VL + 3, -2 + (i % 3) * 4, r, r * 0.34, bol, [0.5 + c1[0] * 0.3, 0.5 + c1[1] * 0.3, 0.55 + c1[2] * 0.3], 0.16); }
    if (q.fase === 'uit' || (show && s.duik)) { const t0 = q.fase === 'uit' ? q.t + 3 : q.t - s.t0; for (let i = 0; i < 90; i++) { const v = 16 + (i % 5) * 3, y = 104 - ((t0 * v + i * 7.3) % 104), x = Math.sin(i * 12.9) * 88 + Math.sin(S.time * 2 + i) * 4, z = Math.sin(i * 4.7) * 46 + 36; fxB.sprite(HX + x, y, z, 1.5, 0.6 + 1.3 * Math.abs(Math.sin(S.time * 6 + i)), wit, KL[i % 8], 1); } }
  };
})();
