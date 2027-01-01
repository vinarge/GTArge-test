/* GTArge - [NIEUW] DANSMODUS op de Groene Heer (de verrookte hovercraft). Zelfde knop als het vuur van de Droomkever en de turbo van de Zorgkar
   (F, Q of de knop DANS): aan is aan, tot je hem weer uitzet. Hij hopt als een lowrider op de maat van wat er op Radio Arge. draait, ook tijdens het rijden.
   Het is alleen beeld: sturen, botsen en snelheid veranderen niet.
   De maat komt uit de lage tonen van de muziek zelf, dus het werkt met elk nummer in assets/music zonder iets in te stellen.
   Radio uit, een stuk zonder bas, of het spel los geopend (file://): dan houdt hij zijn eigen ritme aan. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, EIGEN = 60 / 96;
  const D = (GT.dans = {});
  /* ---------- maat zoeken: aanslagen in de bas, daaruit het tempo, daarop een lopende teller ---------- */
  const m = (D.maat = { t: 0, P: EIGEN, slag: 0, n: 0, fase: 0, vast: 0, echt: false });
  let an = null, buf = null, vorigE = 0, gem = 4, laatst = [], mis = 0, hist = new Float32Array(48), stilT = 9, sig = '';
  const LO = 0.4, HI = 0.8, bak = (p) => Math.log2(p / LO) * 48;
  D.tap = function (bron) { try { if (!an) { an = A.ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0; an.minDecibels = -75; an.maxDecibels = -12; buf = new Uint8Array(an.frequencyBinCount); } bron.connect(an); } catch (e) { an = null; } };
  D.wis = function () { hist.fill(0); laatst.length = 0; m.vast = 0; m.echt = false; mis = 0; gem = 4; stilT = 9; };
  const energie = D._e = () => { if (!an || !GT.radio || !GT.radio.active) return 0; an.getByteFrequencyData(buf); return (buf[1] + buf[2] + buf[3]) / 3; };
  D.luister = function (e, dt) {   // e = sterkte van de bas (0..255)
    m.t += dt; const flux = Math.max(0, e - vorigE); vorigE += (e - vorigE) * Math.min(1, dt * 28);
    const raak = flux > 9 + gem * 2.2 && (!laatst.length || m.t - laatst[laatst.length - 1] > 0.17); gem += (flux - gem) * Math.min(1, dt * 1.6); stilT += dt;
    if (raak) {
      stilT = 0; for (let i = 0; i < hist.length; i++) hist[i] *= 0.965;
      for (let i = 0; i < laatst.length; i++) { let p = m.t - laatst[i]; if (p < 0.17 || p > 3.3) continue; const w = p < 0.9 ? 1 : 0.6; while (p >= HI) p /= 2; while (p < LO) p *= 2; const b = bak(p); for (let k = -2; k <= 2; k++) hist[(Math.round(b) + k + 48) % 48] += w * (1 - Math.abs(b - Math.round(b) - k) / 3); }
      laatst.push(m.t); if (laatst.length > 7) laatst.shift();
      let b = 0, som = 0; for (let i = 0; i < 48; i++) { som += hist[i]; if (hist[i] > hist[b]) b = i; }
      if (som > 6) { let sw = 0, sx = 0; for (let k = -2; k <= 2; k++) { const w = hist[(b + k + 48) % 48]; sw += w; sx += w * (b + k); } const P = LO * Math.pow(2, sx / sw / 48); m.P += (P - m.P) * (Math.abs(P - m.P) > 0.04 ? 1 : 0.25); m.vast = hist[b] * 5 / som; if (!m.echt) { m.echt = true; m.slag = m.t; } }
      if (m.echt) { const f = (m.t - m.slag) / m.P, fout = (f - Math.round(f)) * m.P; if (Math.abs(fout) < m.P * 0.2) { m.slag += fout * 0.3; mis = Math.max(0, mis - 1); } else if (++mis > 5) { m.slag += fout; mis = 0; } }
    }
    if (m.echt && stilT > 4) { D.wis(); m.P = EIGEN; }
    while (m.t - m.slag >= m.P) { m.slag += m.P; m.n++; }
    m.fase = Math.max(0, Math.min(1, (m.t - m.slag) / m.P));
  };
  /* ---------- de pasjes: [neus omhoog, rol, hoogte], één per tel ---------- */
  const PAS = [[0.24, 0, 0.5], [0.3, 0, 0.5], [-0.2, 0, 0.5], [-0.25, 0, 0.5], [0, 0.3, 0.5], [0, -0.3, 0.5], [0, 0.32, 0.5], [0.05, 0, 6.5], [0.2, 0.2, 0.5], [0.2, -0.2, 0.5], [-0.18, 0.2, 0.5], [-0.18, -0.2, 0.5], [0.3, 0, 1], [-0.25, 0, 1], [0, 0, 5], [0, 0, 7.5]];
  const KL = (D.KL = [[1, 0.25, 0.7], [0.25, 0.9, 1], [1, 0.85, 0.2], [0.5, 1, 0.3], [0.7, 0.4, 1]]);
  D.mag = (c) => !!c && c.type === 'hover';
  D.update = function (dt) {
    const pc = S.p.car, I = GT.input; let dansers = 0;
    if (D.mag(pc) && !pc.wreck && (I.hit('flame') || I.hit('wpn'))) { pc.dans = !pc.dans; A.sfx('select'); GT.ui.toast(pc.dans ? 'Dansmodus aan' : 'Dansmodus uit', 1500); if (pc.dans && !m.echt) { m.slag = m.t; m.n = 15; } }
    for (const c of S.cars) { if (c.type !== 'hover') continue; if (c.wreck) c.dans = false; if (c.dans || c.dk > 0) dansers++; }
    if (D.mag(pc) || dansers) { const s = GT.radio && GT.radio.active ? GT.radio.lastId : ''; if (s !== sig) { sig = s; D.wis(); m.P = EIGEN; } const n0 = m.n; D.luister(energie(), dt); if (m.n !== n0) D.tel(); }
    for (const c of S.cars) {
      if (c.type !== 'hover' || !(c.dans || c.dk > 0)) continue;
      c.dk = Math.max(0, Math.min(1, (c.dk || 0) + (c.dans ? dt * 4 : -dt * 3)));
      const p = PAS[m.n % PAS.length], f = m.fase, e = Math.sin(Math.PI * Math.pow(f, 0.72)) * c.dk, na = Math.sin(f * 12.6) * Math.exp(-f * 7) * c.dk;   // hup op de tel, land op de volgende; na = naveren
      const o = c._dans || (c._dans = {}); o.pit = p[0] * e + na * 0.03; o.rol = p[1] * e; o.h = p[2] * e - na * 0.5 + Math.abs(o.pit) * 13 + Math.abs(o.rol) * 7; o.kl = KL[m.n % KL.length]; o.gl = c.dk * (0.35 + 0.65 * Math.pow(1 - f, 1.5));
      if (!c.dk) c._dans = null;
    }
  };
  D.tel = function () { if (m.n % 8 !== 0) return; for (const c of S.cars) if (c.type === 'hover' && c.dans && !c.wreck && !GT.solidAt(S.M, c.x, c.y)) GT.puff(c.x, c.y, '#e9e4da', 5, 45, 0.45, 1.6, 1); };
})();
