/* GTArge - Het Snooker (Kaatsheuvel, De Kets): een potje poolen tegen Krijn Krijt. Eigen 2D-scherm met eigen lus; zolang het open staat ligt de 3D-wereld stil. Alle teksten en namen hieronder zijn [NIEUW]. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, pick = GT.pick, PI = Math.PI, hyp = Math.hypot, cl = GT.clamp;
  const LOOK = { skin: '#e0ac86', hair: '#6a5a4a', style: 'bald', shirt: '#6a2434' };
  GT.CAST.krijn = { name: 'Krijn Krijt', look: Object.assign({ pants: '#22222a', shoes: '#2a2420', acc: ['beard'], fat: 1 }, LOOK), port: Object.assign({ acc: ['beard'], brows: 'angry', bg: '#2f7a52' }, LOOK) };
  GT.SHOPS.snooker = { title: 'HET SNOOKER', who: 'krijn', hello: 'Welkom bij Het Snooker. We hebben alleen pool. Vraag er niet naar. Mijn vrouw vroeg er ook naar. Die speelt nu bowlen.' };
  const TX = {
    start: ['Twee vaasjes op tafel. Eén van mij, één van jou. Wie er eentje omgooit, betaalt. Zo is de wet.', 'Jij breekt. Doe het netjes, het laken is ouder dan je moeder.', 'Niet op de tafel leunen. De vorige leunde ook. Die leunt nu op krukken.'],
    potJij: ['Geluk. Dat heb ik ook wel eens gehad. In 1994.', 'Hm. Die lag er al half in.', 'Mooie bal. Lelijke houding.', 'Jaja. Een blind varken vindt ook wel eens een gat.'],
    mis: ['Dat was geen stoot, dat was een hulpvraag.', 'Je richt zoals mijn vader opvoedde. Er ver naast en te hard.', 'Zelfs het bier keek weg.', 'De tafel staat recht. Dat ben jij niet.'],
    potKrijn: ['Zo doe je dat. Met twee promille en één goed oog.', 'Die ging erin als mijn eerste huwelijk. Veel te snel.', 'Hoor je dat? Zo klinkt vakmanschap.', 'Ik keek niet eens. Dat scheelt.'],
    misKrijn: ['Er zit een bobbel in het laken. Van jou.', 'Ik miste expres. Dat heet gastvrijheid.', 'Mijn krijt is op. Mijn geduld ook.'],
    foutJij: ['Fout. Ik krijg de witte in de hand. Handen wassen doen we hier niet.', 'Fout! Nog zo\'n bal en je mag gaan midgetgolfen.'],
    foutKrijn: ['Foutje. Komt door het bier. Leg jij de witte maar neer.', 'Dat telt niet. Dat telt wel. Pak die witte bal maar.'],
    bierJij: ['MIJN VAASJE! Dat is vier dollar. En een excuus. Aan het vaasje.', 'Zonde! Een mens kun je reanimeren. Bier niet. Vier dollar.'],
    bierKrijn: ['Dat was mijn eigen vaasje. Laat me even.', 'Ik gooi mijn eigen bier om. Dit wordt een lange avond.'],
    hele: ['Jij hebt de hele. Ik de halve. Zoals altijd.'], halve: ['Jij hebt de halve. Past bij je.'],
    acht: ['Alleen de zwarte nog. Niet gaan trillen nu.'], achtKrijn: ['Nog één zwarte. Trek je jas maar aan.'],
    wint: ['Gewonnen. Van een dronken man van zestig. Bel de krant.', 'Goed gespeeld. Ik haat je. Hier is je geld.'],
    verliest: ['Verloren. Niet erg. Voor mij dan.', 'Je hebt gevochten als een leeuw. Een hele oude. Met één poot.'],
    zwart: ['De zwarte te vroeg. Dat is hier verloren. Buiten trouwens ook.'],
  };

  /* ---------- tafel (alles in tafelmaten; het scherm wordt er één keer op geschaald) ---------- */
  const VW = 1240, VH = 700, X0 = 110, Y0 = 158, TW = 900, TH = 450, X1 = X0 + TW, Y1 = Y0 + TH, R = 13.5, MAXV = 1650, H = 1 / 360;
  const GAT = [[X0 - 9, Y0 - 9, 27], [X0 + TW / 2, Y0 - 17, 23], [X1 + 9, Y0 - 9, 27], [X0 - 9, Y1 + 9, 27], [X0 + TW / 2, Y1 + 17, 23], [X1 + 9, Y1 + 9, 27]], HK = 32, MD = 28;   // gaten; HK/MD = halve opening in de band
  const HOEK = [[X0 + HK, Y0], [X0 + TW / 2 - MD, Y0], [X0 + TW / 2 + MD, Y0], [X1 - HK, Y0], [X0 + HK, Y1], [X0 + TW / 2 - MD, Y1], [X0 + TW / 2 + MD, Y1], [X1 - HK, Y1], [X0, Y0 + HK], [X0, Y1 - HK], [X1, Y0 + HK], [X1, Y1 - HK]];
  const KLEUR = ['#fbf6e6', '#f2b51d', '#2a5fd0', '#d8281e', '#6a3ab0', '#f07a1a', '#1f8a4a', '#8a2430', '#1c1822'], kl = (n) => KLEUR[n > 8 ? n - 8 : n], half = (n) => n > 8;
  const INKT = '#1c1424', PLEK = [[X0 + TW * 0.37, Y0 + 66], [X0 + TW * 0.63, Y1 - 60]], GR = 20;   // de twee vaasjes
  const NET = [X0 + TW * 0.24, Y0 + TH / 2], PUNT = [X0 + TW * 0.7, Y0 + TH / 2];
  let G = null, el = null, cv = null, cx = null, tafel = null, U = 1, OX = 0, OY = 0, DP = 1, raf = 0, last = 0;

  /* ---------- geluid: korte tikjes, los van de bestaande geluiden ---------- */
  let ruis = null, tikT = 0;
  function tik(f, d, v, soort) {
    if (!A.ctx || A.muted || !A.sfxBus || A.ctx.state !== 'running' || v < 0.02) return; const c = A.ctx, t = c.currentTime, g = c.createGain(); if (soort !== 'gat' && t - tikT < 0.012) return; tikT = t;
    g.gain.setValueAtTime(Math.min(0.6, v), t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); g.connect(A.sfxBus);
    if (soort === 'band' || soort === 'gat') { if (!ruis) { ruis = c.createBuffer(1, c.sampleRate * 0.4 | 0, c.sampleRate); const b = ruis.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), l = c.createBiquadFilter(); s.buffer = ruis; l.type = 'lowpass'; l.frequency.value = f; s.connect(l); l.connect(g); s.start(t); s.stop(t + d); return; }
    const o = c.createOscillator(), o2 = c.createOscillator(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + d); o2.frequency.value = f * 2.3; o.connect(g); o2.connect(g); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d);
  }

  /* ---------- ballen ---------- */
  const bal = (n, x, y) => { const a = Math.random() * 2 * PI, k = 0.25; return { n, x, y, vx: 0, vy: 0, uit: false, p: norm([Math.cos(a) * k, Math.sin(a) * k, 1]), a: null, beeld: null }; };
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rek(kort) {   // kort = ruit van negen, heel = driehoek van vijftien; de zwarte ligt in het midden
    const rijen = kort ? [1, 2, 3, 2, 1] : [1, 2, 3, 4, 5], hele = kort ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7], halve = hele.map((n) => n + 8), schud = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
    const P = schud(hele.concat(halve)), L = [bal(0, NET[0], NET[1])]; let i = 0;
    rijen.forEach((m, r) => { for (let k = 0; k < m; k++) L.push(bal(r === 2 && k === 1 ? 8 : P[i++], PUNT[0] + r * R * 1.75, PUNT[1] + (k - (m - 1) / 2) * R * 2.03)); });
    for (const b of L) { const u = b.p; b.a = norm(Math.abs(u[0]) < 0.9 ? [0, u[2], -u[1]] : [u[2], 0, -u[0]]); } return L;
  }
  const rest = (L, g) => L.filter((b) => !b.uit && b.n && b.n !== 8 && half(b.n) === (g === 'halve')).length;
  const vrij = (L, x, y, ik) => x > X0 + R && x < X1 - R && y > Y0 + R && y < Y1 - R && !L.some((b) => b !== ik && !b.uit && hyp(b.x - x, b.y - y) < 2 * R + 0.5) && !G.glas.some((g) => g.ok && hyp(g.x - x, g.y - y) < R + GR + 1);

  /* één tel van de natuurkunde; e = wat er gebeurt (null bij proefstoten van de tegenstander) */
  function stap(L, e) {
    let leeft = false;
    for (const b of L) {
      if (b.uit) continue; const v = hyp(b.vx, b.vy); if (v === 0) continue;
      let rem = 215 + v * 0.22; for (const q of G.plas) if (hyp(b.x - q.x, (b.y - q.y) * 1.25) < q.r) { rem *= 4; break; }   // door het bier rolt hij zwaarder
      const nv = v - rem * H; if (nv <= 1) { b.vx = b.vy = 0; continue; } leeft = true; b.vx *= nv / v; b.vy *= nv / v; const dx = b.vx * H, dy = b.vy * H; b.x += dx; b.y += dy; if (e) rol(b, dx, dy);
      for (const g of GAT) if (hyp(b.x - g[0], b.y - g[1]) < g[2]) { b.uit = true; b.vx = b.vy = 0; if (e) e.gat(b, g); break; }
      if (b.uit) continue;
      const inX = b.x > X0 + HK && b.x < X1 - HK && Math.abs(b.x - X0 - TW / 2) > MD, inY = b.y > Y0 + HK && b.y < Y1 - HK; let tegen = 0;
      if (inY && b.x < X0 + R && b.vx < 0) { tegen = -b.vx; b.x = X0 + R; b.vx *= -0.78; b.vy *= 0.97; } else if (inY && b.x > X1 - R && b.vx > 0) { tegen = b.vx; b.x = X1 - R; b.vx *= -0.78; b.vy *= 0.97; }
      if (inX && b.y < Y0 + R && b.vy < 0) { tegen = -b.vy; b.y = Y0 + R; b.vy *= -0.78; b.vx *= 0.97; } else if (inX && b.y > Y1 - R && b.vy > 0) { tegen = b.vy; b.y = Y1 - R; b.vy *= -0.78; b.vx *= 0.97; }
      if (!tegen && (!inX || !inY)) for (const h of HOEK) tegen = tegen || vast(b, h[0], h[1], R, 0.7);
      if (tegen && e) e.band(tegen);
      if (b.x < X0 - 45 || b.x > X1 + 45 || b.y < Y0 - 45 || b.y > Y1 + 45) { b.uit = true; b.vx = b.vy = 0; if (e) e.gat(b, GAT.slice().sort((p, q) => hyp(b.x - p[0], b.y - p[1]) - hyp(b.x - q[0], b.y - q[1]))[0]); continue; }
      for (const g of G.glas) if (g.ok) { const k = vast(b, g.x, g.y, R + GR, 0.55); if (k && e) e.glas(g, k, b); }
    }
    for (let i = 0; i < L.length; i++) { const b = L[i]; if (b.uit) continue; for (let j = i + 1; j < L.length; j++) { const c = L[j]; if (c.uit || (b.vx === 0 && b.vy === 0 && c.vx === 0 && c.vy === 0)) continue; let dx = c.x - b.x, dy = c.y - b.y; if (Math.abs(dx) >= 2 * R || Math.abs(dy) >= 2 * R) continue; let d = hyp(dx, dy); if (d >= 2 * R || d === 0) continue;
      { const wx = c.vx - b.vx, wy = c.vy - b.vy, A2 = wx * wx + wy * wy, B2 = dx * wx + dy * wy; if (B2 < 0 && A2 > 1) { const u = Math.max(0, Math.min(H * 1.5, (Math.sqrt(Math.max(0, B2 * B2 - A2 * (d * d - 4 * R * R))) + B2) / A2)); b.x -= b.vx * u; b.y -= b.vy * u; c.x -= c.vx * u; c.y -= c.vy * u; dx = c.x - b.x; dy = c.y - b.y; d = hyp(dx, dy) || 1; } }   // terug naar het echte raakpunt: dan klopt de hulplijn ook bij harde stoten
      const nx = dx / d, ny = dy / d, over = Math.max(0, 2 * R - d) / 2; b.x -= nx * over; b.y -= ny * over; c.x += nx * over; c.y += ny * over; const vn = (b.vx - c.vx) * nx + (b.vy - c.vy) * ny; if (vn <= 0) continue; const p = vn * 0.975; b.vx -= p * nx; b.vy -= p * ny; c.vx += p * nx; c.vy += p * ny; leeft = true; if (e) e.tik(b, c, vn); } }
    return leeft;
  }
  function vast(b, x, y, r, k) { const dx = b.x - x, dy = b.y - y, d = hyp(dx, dy); if (d >= r || d === 0) return 0; const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = x + nx * r; b.y = y + ny * r; if (vn >= 0) return 0; b.vx -= (1 + k) * vn * nx; b.vy -= (1 + k) * vn * ny; return -vn; }
  function rol(b, dx, dy) {   // de bal draait echt mee
    const d = hyp(dx, dy); if (!d) return; const w = d / R, ax = -dy / d, ay = dx / d, c = Math.cos(w), s = Math.sin(w), dr = (v) => { const k = (ax * v[0] + ay * v[1]) * (1 - c); return [v[0] * c + ay * v[2] * s + ax * k, v[1] * c - ax * v[2] * s + ay * k, v[2] * c + (ax * v[1] - ay * v[0]) * s]; };
    b.p = norm(dr(b.p)); b.a = norm(dr(b.a)); b.beeld = null;
  }

  /* waar komt de witte het eerst uit als je hem in deze richting stoot? */
  function straal(L, x, y, a, ik) {
    const ux = Math.cos(a), uy = Math.sin(a); let t = 1e9, wat = null; const test = (cx0, cy0, r, w) => { const dx = cx0 - x, dy = cy0 - y, p = dx * ux + dy * uy, q = dx * dx + dy * dy - p * p; if (p <= 0 || q >= r * r) return; const s = p - Math.sqrt(r * r - q); if (s >= -0.5 && s < t) { t = Math.max(0, s); wat = w; } };
    for (const b of L) if (!b.uit && b !== ik) test(b.x, b.y, 2 * R, b); for (const g of G.glas) if (g.ok) test(g.x, g.y, R + GR, 'glas');
    const kant = (s) => { if (s > 0 && s < t) { t = s; wat = 'band'; } }; if (ux) kant(((ux > 0 ? X1 - R : X0 + R) - x) / ux); if (uy) kant(((uy > 0 ? Y1 - R : Y0 + R) - y) / uy);
    return { t, wat, x: x + ux * t, y: y + uy * t };
  }
  const baan = (L, x, y, tx, ty, r, zonder) => { const d = hyp(tx - x, ty - y) || 1, ux = (tx - x) / d, uy = (ty - y) / d, raak = (cx0, cy0, rr) => { const p = (cx0 - x) * ux + (cy0 - y) * uy; return p > 0 && p < d && Math.abs((cx0 - x) * uy - (cy0 - y) * ux) < rr; }; return !L.some((b) => !b.uit && zonder.indexOf(b) < 0 && raak(b.x, b.y, 2 * R - 0.5)) && !G.glas.some((g) => g.ok && raak(g.x, g.y, R + GR)); };

  /* ---------- Krijn ---------- */
  const mag = (b, wie) => { const g = G.groep[wie]; if (b.n === 0) return false; if (!g) return b.n !== 8; return rest(G.L, g) ? b.n !== 8 && half(b.n) === (g === 'halve') : b.n === 8; };
  function kies(x, y, wie) {   // beste stoot vanaf hier
    let best = null; const L = G.L, w = L[0];
    for (const b of L) if (!b.uit && mag(b, wie)) for (const g of GAT) {
      const mid = g[1] < Y0 - 12 || g[1] > Y1 + 12, mx = mid ? g[0] : cl(g[0], X0 + HK / 2, X1 - HK / 2), my = mid ? cl(g[1], Y0, Y1) : cl(g[1], Y0 + HK / 2, Y1 - HK / 2), d = hyp(mx - b.x, my - b.y), ux = (mx - b.x) / d, uy = (my - b.y) / d, sx = b.x - ux * 2 * R, sy = b.y - uy * 2 * R, e = hyp(sx - x, sy - y) || 1, cos = ((sx - x) * ux + (sy - y) * uy) / e;
      if (cos < 0.3 || sx < X0 + R || sx > X1 - R || sy < Y0 + R || sy > Y1 - R) continue; if (mid && Math.abs(uy) < 0.6) continue;
      if (!baan(L, b.x, b.y, mx, my, 0, [b, w]) || !baan(L, x, y, sx, sy, 0, [b, w])) continue; const s = cos * cos * 900 / (180 + d) * 600 / (260 + e);
      const nat = G.plas.some((q) => langs(x, y, sx, sy, q) || langs(b.x, b.y, mx, my, q)) ? 1.22 : 1, tol = (mid ? 13 * Math.abs(uy) : 9) / d * 2 * R * cos / e;   // tol = hoeveel hij ernaast mag richten
      if (!best || s > best.s) best = { s, tol, a: Math.atan2(sy - y, sx - x), k: cl(Math.pow((Math.sqrt(2 * 300 * (d + 110) / (cos * cos) + 2 * 300 * e) * 1.08 * nat - 40) / MAXV, 0.8), 0.2, 0.95) };
    }
    return best;
  }
  const langs = (x, y, tx, ty, q) => { const d = hyp(tx - x, ty - y) || 1, p = cl(((q.x - x) * (tx - x) + (q.y - y) * (ty - y)) / d, 0, d); return hyp(x + (tx - x) * p / d - q.x, y + (ty - y) * p / d - q.y) < q.r; };
  const VAST = 0.0085;   // hoe vast zijn hand is: simpele ballen gaan er bijna altijd in, bij lange en schuine is hij twee keer zo onrustig (hoger = makkelijker te verslaan)
  function denkt(wie, hand) {
    const w = G.L[0];
    if (G.hand) { let b = null; for (let i = 0; i < 60; i++) { const x = X0 + 30 + Math.random() * (TW - 60), y = Y0 + 30 + Math.random() * (TH - 60); if (!vrij(G.L, x, y, w)) continue; const k = kies(x, y, wie); if (!b || (k && (!b.k || k.s > b.k.s))) b = { x, y, k }; } if (b) { w.x = b.x; w.y = b.y; } G.hand = false; }
    let k = kies(w.x, w.y, wie);
    if (!k) { const M = []; for (let i = 0; i < 180; i++) { const a = i / 180 * 2 * PI, s = straal(G.L, w.x, w.y, a, w); if (s.wat && s.wat.n != null && mag(s.wat, wie)) M.push(a); } k = { a: M.length ? pick(M) : Math.random() * 2 * PI, k: 0.45 + Math.random() * 0.25 }; }
    const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2; G.tol = k.tol || 0; G.richt = k.a + g * hand * (G.tol > 0.012 || wie === 0 ? 1 : 2); G.kracht = cl(k.k * (0.94 + Math.random() * 0.14), 0.15, 1);
  }

  /* ---------- verloop van het potje ---------- */
  const zeg = (L, wie) => { G.tekst = pick(L); G.wie = wie || 'krijn'; };
  function begin(kort) {
    const inzet = kort ? 10 : 25, om = S.money >= inzet ? inzet : 0; if (om) { S.money -= om; A.sfx('cash'); }
    G = { kort, om, L: null, glas: PLEK.map((p) => ({ x: p[0], y: p[1], ok: true })), plas: [], vallen: [], beurt: 0, groep: [null, null], fase: 'richt', hand: false, richt: 0, kracht: 0, t: 0, breek: true, tekst: '', wie: 'krijn', scherm: [], pot: [], eerste: null, wissel: 0 };
    G.L = rek(kort); zeg(TX.start); menu(false); hint();
  }
  function stoot() {
    if (G.kracht < 0.04) { G.kracht = 0; return; } G.fase = 'stoot'; G.t = 0; G.k0 = G.kracht; G.pot = []; G.eerste = null; G.schoon = G.groep[G.beurt] && !rest(G.L, G.groep[G.beurt]);
  }
  const E = {
    gat(b, g) { tik(420, 0.3, 0.55, 'gat'); G.pot.push(b); G.scherm.push({ k: 'pot', b, x: g[0], y: g[1], t: 0 }); },
    band(v) { tik(700, 0.09, v / 2600, 'band'); },
    tik(b, c, v) { tik(1500 + Math.random() * 180, 0.045, v / 1500); if (G.eerste == null && (b.n === 0 || c.n === 0)) G.eerste = b.n === 0 ? c : b; },
    glas(g, v, b) {
      tik(3100, 0.16, Math.min(0.4, v / 900)); g.wie = b; g.tril = 0.4; if (v < 420) return; g.ok = false; const u = hyp(b.vx, b.vy) || 1; const vx = -b.vx / u, vy = -b.vy / u, h = (vx < 0 ? -1 : 1) * cl(Math.abs(Math.atan2(vx, -vy)), 1.15, 2); G.vallen.push({ x: g.x, y: g.y, h, t: 0, op: false }); G.omver = (G.omver || 0) + 1;
      A.sfx('clank');    },
  };
  function klaar() {   // alles ligt stil: wie mag er nu, en is het afgelopen?
    const ik = G.beurt, L = G.L, w = L[0], pot = G.pot.filter((b) => b.n), acht = G.pot.some((b) => b.n === 8), g0 = G.groep[ik], had = G.breek; G.breek = false; let fout = w.uit;
    if (!G.eerste) fout = true; else if (!g0) { if (G.eerste.n === 8 && !had) fout = true; } else if (G.schoon ? G.eerste.n !== 8 : G.eerste.n === 8 || half(G.eerste.n) !== (g0 === 'halve')) fout = true;
    if (G.omver) { const n = G.omver; G.omver = 0; if (ik === 0) { S.money = Math.max(0, S.money - 4 * n); zeg(TX.bierJij); } else zeg(TX.bierKrijn); G.bierT = true; }
    if (w.uit) { let q = NET.slice(); for (let i = 0; i < 80 && !vrij(L, q[0], q[1], w); i++) q = [X0 + 40 + Math.random() * TW * 0.35, Y0 + 40 + Math.random() * (TH - 80)]; w.uit = false; w.x = q[0]; w.y = q[1]; w.vx = w.vy = 0; }
    if (acht) {
      if (had) { const b = L.find((q) => q.n === 8); let x = PUNT[0]; while (!vrij(L, x, PUNT[1], b) && x < X1 - 40) x += 4; b.uit = false; b.x = x; b.y = PUNT[1]; } else return einde(!fout && G.schoon ? ik === 0 : ik !== 0, !(G.schoon && !fout));
    }
    let door = false;
    if (!fout && !g0 && !had && pot.some((b) => b.n !== 8)) { const b = pot.find((q) => q.n !== 8); G.groep[ik] = half(b.n) ? 'halve' : 'hele'; G.groep[1 - ik] = half(b.n) ? 'hele' : 'halve'; door = true; if (!G.bierT) zeg(TX[G.groep[0]]); G.net = true; }
    else if (!fout) door = g0 ? pot.some((b) => b.n !== 8 && half(b.n) === (g0 === 'halve')) : pot.some((b) => b.n !== 8);
    if (!G.bierT && !G.net) { if (fout) zeg(ik === 0 ? TX.foutJij : TX.foutKrijn); else if (door) zeg(ik === 0 ? TX.potJij : TX.potKrijn); else if (!had && Math.random() < 0.7) zeg(ik === 0 ? TX.mis : TX.misKrijn); }
    if (!G.bierT && !fout && door && G.groep[ik] && !rest(L, G.groep[ik])) zeg(ik === 0 ? TX.acht : TX.achtKrijn);
    G.bierT = G.net = false; if (!door) G.beurt = 1 - ik; G.hand = fout; G.fase = 'richt'; G.kracht = 0; G.t = 0; G.wissel = 1; G.klaarT = false;
    if (G.beurt === 0) { const s = L.filter((b) => !b.uit && mag(b, 0)).sort((a, b) => hyp(a.x - w.x, a.y - w.y) - hyp(b.x - w.x, b.y - w.y))[0]; if (s) G.richt = Math.atan2(s.y - w.y, s.x - w.x); } hint();
  }
  function einde(gewonnen, zwart) {
    G.fase = 'uit'; G.gewonnen = gewonnen; if (gewonnen && G.om) S.money += G.om * 2; A.sfx(gewonnen ? 'win' : 'lose'); zeg(zwart && !gewonnen ? TX.zwart : gewonnen ? TX.wint : TX.verliest); hint(); menu(true);
  }

  /* ---------- scherm ---------- */
  function maak() {
    el = document.createElement('div'); el.id = 'pool'; el.className = 'hidden';
    el.innerHTML = '<canvas id="poolCv"></canvas><button id="poolWeg" class="btn">Weglopen</button><div id="poolHint"></div><div id="poolMenu" class="panel"><div class="ph"><canvas id="poolPort" width="32" height="32"></canvas><div><h2>HET SNOOKER</h2><p id="poolMsg"></p></div></div><div class="row"><button class="btn go" data-kort="1">Kort potje<br><small>9 ballen, inzet $10</small></button><button class="btn go" data-kort="0">Heel potje<br><small>15 ballen, inzet $25</small></button><button id="poolUit" class="btn">Naar buiten</button></div></div>';
    document.getElementById('view').appendChild(el); cv = el.querySelector('#poolCv'); cx = cv.getContext('2d');
    el.querySelectorAll('[data-kort]').forEach((b) => (b.onclick = () => { A.sfx('ok'); begin(b.dataset.kort === '1'); })); el.querySelector('#poolUit').onclick = el.querySelector('#poolWeg').onclick = () => dicht();
    cv.addEventListener('pointerdown', neer); cv.addEventListener('pointermove', sleep); cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', (e) => { if (P.id === e.pointerId) { P.id = null; if (G) G.kracht = 0; } }); cv.addEventListener('contextmenu', (e) => { e.preventDefault(); });
    addEventListener('keydown', (e) => { if (!SN.bezig || !G || G.fase !== 'richt' || G.beurt !== 0) return; const k = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (k) { G.richt += k * (e.shiftKey ? 0.03 : 0.004); e.preventDefault(); } });
  }
  function menu(aan) { const m = el.querySelector('#poolMenu'); m.classList.toggle('hidden', !aan); el.querySelector('#poolWeg').classList.toggle('hidden', aan); if (!aan) return; const c = el.querySelector('#poolPort').getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(GT.spr.portrait(GT.CAST.krijn.port), 0, 0); el.querySelector('#poolMsg').textContent = G && G.fase === 'uit' ? G.tekst + (G.gewonnen && G.om ? ' (+$' + G.om * 2 + ')' : '') : GT.SHOPS.snooker.hello; m.querySelector('h2').textContent = G && G.fase === 'uit' ? (G.gewonnen ? 'GEWONNEN!' : 'VERLOREN') : 'HET SNOOKER'; }
  function hint() {
    const t = document.body.classList.contains('touch'), h = el.querySelector('#poolHint'); if (!G || G.fase === 'uit' || G.beurt !== 0) { h.textContent = ''; return; }
    h.textContent = (G.hand ? 'Versleep de witte bal naar waar je hem wilt. ' : '') + (t ? 'Sleep over de tafel om te richten. Trek rechts de keu omlaag en laat los.' : 'Richt met de muis. Houd de knop in, trek naar achteren en laat los.');
  }
  function maat() {
    const w = el.clientWidth, h = el.clientHeight; DP = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * DP); cv.height = Math.round(h * DP); U = Math.min(w / VW, h / VH) * DP; OX = (cv.width - VW * U) / 2; OY = (cv.height - VH * U) / 2;
    tafel = document.createElement('canvas'); tafel.width = cv.width; tafel.height = cv.height; const c = tafel.getContext('2d'); tekenTafel(c); if (G && G.L) for (const b of G.L) b.beeld = null;
  }

  /* ---------- muis en vingers ---------- */
  const P = { id: null, soort: null }, SL = { x: 1150, y0: Y0 + 10, y1: Y1 - 10 };   // SL = keu aan de rechterkant (kracht)
  const waar = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * cv.width - OX) / U, ((e.clientY - r.top) / r.height * cv.height - OY) / U]; };
  const jij = () => G && G.fase === 'richt' && G.beurt === 0;
  function neer(e) {
    e.preventDefault(); if (!jij() || P.id != null) return; const [x, y] = waar(e), w = G.L[0], muis = e.pointerType === 'mouse'; if (muis && e.button) return; P.id = e.pointerId; P.x = x; P.y = y; try { cv.setPointerCapture(e.pointerId); } catch (q) { /* */ }
    if (x > SL.x - 60 && y > Y0 - 50) { P.soort = 'kracht'; P.y = y; return; }
    if (G.hand && hyp(x - w.x, y - w.y) < (muis ? 24 : 55)) { P.soort = 'bal'; return; }
    if (muis) { P.soort = 'trek'; mik(x, y); return; }
    P.soort = 'mik'; P.a = Math.atan2(y - w.y, x - w.x); P.r0 = G.richt; P.weg = 0; P.t = performance.now();
  }
  const mik = (x, y) => { const w = G.L[0]; if (hyp(x - w.x, y - w.y) > R) G.richt = Math.atan2(y - w.y, x - w.x); };
  function sleep(e) {
    if (!G) return; const [x, y] = waar(e); if (P.id == null) { if (e.pointerType === 'mouse' && jij() && x < SL.x - 60) mik(x, y); return; } if (P.id !== e.pointerId || !jij()) return; const w = G.L[0];
    if (P.soort === 'kracht') G.kracht = cl((y - P.y) / 300, 0, 1);
    else if (P.soort === 'trek') G.kracht = cl(((P.x - x) * Math.cos(G.richt) + (P.y - y) * Math.sin(G.richt)) / 230, 0, 1);
    else if (P.soort === 'bal') { if (vrij(G.L, x, y, w)) { w.x = x; w.y = y; } }
    else { const a = Math.atan2(y - w.y, x - w.x); P.weg += hyp(x - P.x, y - P.y); P.x = x; P.y = y; G.richt += GT.angDiff(P.a, a); P.a = a; }   // de richting draait met je vinger mee, dus je hoeft de bal niet af te dekken
  }
  function los(e) {
    if (P.id !== e.pointerId) return; const s = P.soort; P.id = null; if (!jij()) return; const [x, y] = waar(e);
    if (s === 'kracht' || s === 'trek') { if (G.kracht >= 0.04) G.hand = false; stoot(); } else if (s === 'mik' && P.weg < 9) mik(x, y); else if (s === 'bal') hint();   // kort tikken = daarheen richten
  }

  /* ---------- tekenen: vlakke kleuren, dikke inktlijnen, zelfde lettertype als de rest ---------- */
  const F = (c, px) => (c.font = px + 'px "Jersey 15", sans-serif');
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const cirk = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 2 * PI); };
  function tekenTafel(c) {
    c.fillStyle = '#5a3226'; c.fillRect(0, 0, tafel.width, tafel.height); c.setTransform(U, 0, 0, U, OX, OY); const L = -OX / U, B = VW - L, T = -OY / U, O = VH - T;
    for (let y = Math.floor(T / 58) * 58, i = 0; y < O; y += 58, i++) { c.fillStyle = i % 2 ? '#643a2b' : '#5a3226'; c.fillRect(L, y, B - L, 58); c.fillStyle = '#472519'; c.fillRect(L, y, B - L, 3); for (let x = Math.floor(L / 300) * 300 + (i % 3) * 110; x < B; x += 300) c.fillRect(x, y, 3, 58); }   // planken vloer
    c.fillStyle = 'rgba(20,10,30,.38)'; rr(c, X0 - 44, Y0 - 30, TW + 104, TH + 92, 34); c.fill();   // schaduw onder de tafel
    c.lineWidth = 6; c.strokeStyle = INKT; c.fillStyle = '#8a4a26'; rr(c, X0 - 52, Y0 - 52, TW + 104, TH + 104, 34); c.fill(); c.stroke(); c.fillStyle = '#a85f32'; rr(c, X0 - 48, Y0 - 48, TW + 96, 20, 16); c.fill(); c.fillStyle = '#6a361c'; rr(c, X0 - 46, Y1 + 34, TW + 92, 13, 8); c.fill();
    c.fillStyle = '#1f6b45'; c.lineWidth = 4; rr(c, X0 - 20, Y0 - 20, TW + 40, TH + 40, 10); c.fill(); c.stroke();
    c.fillStyle = '#2f9a62'; c.fillRect(X0, Y0, TW, TH); c.fillStyle = '#38a86c'; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + TW * 0.62, Y0); c.lineTo(X0 + TW * 0.3, Y1); c.lineTo(X0, Y1); c.fill(); c.fillStyle = 'rgba(16,60,46,.4)'; c.fillRect(X0, Y0, TW, 9); c.fillRect(X0, Y0, 9, TH);
    c.strokeStyle = 'rgba(240,255,235,.4)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(NET[0], Y0 + 4); c.lineTo(NET[0], Y1 - 4); c.stroke(); c.fillStyle = 'rgba(240,255,235,.55)'; cirk(c, PUNT[0], PUNT[1], 4); c.fill(); cirk(c, NET[0], NET[1], 4); c.fill();
    const band = (P0) => { c.beginPath(); P0.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = '#267a50'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INKT; c.stroke(); }, m = X0 + TW / 2;
    for (const [y, o] of [[Y0, -20], [Y1, 20]]) { band([[X0 + HK, y], [m - MD, y], [m - MD + 7, y + o], [X0 + HK - 16, y + o]]); band([[m + MD, y], [X1 - HK, y], [X1 - HK + 16, y + o], [m + MD - 7, y + o]]); } for (const [x, o] of [[X0, -20], [X1, 20]]) band([[x, Y0 + HK], [x, Y1 - HK], [x + o, Y1 - HK + 16], [x + o, Y0 + HK - 16]]);
    for (const g of GAT) { cirk(c, g[0], g[1], g[2] + 4); c.fillStyle = '#d9a63a'; c.fill(); c.lineWidth = 3.5; c.stroke(); cirk(c, g[0], g[1], g[2] - 2); c.fillStyle = '#120c1a'; c.fill(); }
    c.fillStyle = '#ffe9b0'; for (let i = 1; i < 8; i++) if (i !== 4) for (const y of [Y0 - 36, Y1 + 36]) { c.beginPath(); const x = X0 + TW * i / 8; c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.fill(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function balBeeld(b) {   // echte bol per pixel: kleur, witte band, rondje met nummer, twee tinten licht. Alleen opnieuw als hij gerold is
    const r = R * U, n = Math.ceil(r * 2) + 2, k = b.beeld || (b.doek = b.doek || document.createElement('canvas')); if (k.width !== n) k.width = k.height = n; const c = k.getContext('2d'), I = c.createImageData(n, n), D = I.data, col = hx(kl(b.n)), wit = [251, 246, 230], h = n / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5 - h) / r, y = (j + 0.5 - h) / r, d = x * x + y * y; if (d > 1) continue; const z = Math.sqrt(1 - d); let q = b.n === 0 ? wit : half(b.n) && Math.abs(x * b.a[0] + y * b.a[1] + z * b.a[2]) > 0.52 ? wit : col; const p = Math.abs(x * b.p[0] + y * b.p[1] + z * b.p[2]); if (b.n && p > 0.87) q = wit; else if (!b.n && p > 0.975) q = [216, 40, 30];
      const l = -0.5 * x - 0.62 * y + 0.6 * z, m = l < 0.12 ? 0.62 : l < 0.36 ? 0.84 : 1, g = l > 0.965 ? 1 : 0, o = (j * n + i) * 4; for (let t = 0; t < 3; t++) D[o + t] = g ? 255 : q[t] * m; D[o + 3] = 255; }
    c.putImageData(I, 0, 0); if (b.n && b.p[2] < 0) { b.p = b.p.map((v) => -v); } if (b.n && b.p[2] > 0.55) { c.fillStyle = INKT; c.textAlign = 'center'; c.textBaseline = 'middle'; F(c, r * 0.95); c.fillText(b.n, h + b.p[0] * r, h + b.p[1] * r + r * 0.04); }
    return (b.beeld = k);
  }
  function tekenBal(c, b, x, y, s, plat) { const k = b.beeld || balBeeld(b), q = 2 * R * (s || 1) * k.width / (2 * R * U); if (!plat) { c.fillStyle = 'rgba(14,40,36,.45)'; cirk(c, x + 5, y + 7, R * (s || 1)); c.fill(); } c.drawImage(k, x - q / 2, y - q / 2, q, q); c.lineWidth = 2.6; c.strokeStyle = INKT; cirk(c, x, y, R * (s || 1)); c.stroke(); }
  /* omgegooid vaasje: kantelt, stuitert na, loopt leeg en wordt dan van tafel gepakt */
  function valGlas(c, g) {
    const a = g.t < 0.32 ? Math.pow(g.t / 0.32, 2) : 1 - 0.13 * Math.abs(Math.sin((g.t - 0.32) * 13)) * Math.exp(-(g.t - 0.32) * 6), weg = cl((g.t - 1.7) / 0.35, 0, 1);
    c.save(); c.globalAlpha = 1 - weg; c.translate(g.x, g.y - weg * 46); c.rotate(g.h * a); glas(c, { x: 0, y: 0, vol: 1 - cl((g.t - 0.2) / 0.55, 0, 1), plat: a }); c.restore();
  }
  function glas(c, g) {   // vaasje, iets schuin van boven gezien
    const s = 1 + (g.in != null && g.in < 1 ? (1 - g.in) * 0.7 : 0), w = g.tril > 0 ? Math.sin(g.tril * 70) * g.tril * 7 : 0; c.save(); c.translate(g.x, g.y); if (g.in != null && g.in < 1) c.globalAlpha = g.in; const vol = g.vol == null ? 1 : g.vol, al = c.globalAlpha; if (!g.plat) { c.fillStyle = 'rgba(14,40,36,.45)'; c.beginPath(); c.ellipse(13, 9, 27, 18, 0.35, 0, 2 * PI); c.fill(); } c.scale(s, s); c.lineWidth = 3.4; c.strokeStyle = INKT;
    c.fillStyle = '#d9ecec'; c.beginPath(); c.ellipse(0, 6, 15, 12, 0, 0, 2 * PI); c.fill(); c.stroke(); c.fillStyle = '#d9ecec'; c.beginPath(); c.moveTo(-15, 5); c.lineTo(-GR + w, -26); c.lineTo(GR + w, -26); c.lineTo(15, 5); c.quadraticCurveTo(0, 16, -15, 5); c.fill(); c.globalAlpha = al * vol; c.fillStyle = '#f0a01c'; c.fill(); c.globalAlpha = al; c.stroke(); c.fillStyle = vol > 0.5 ? '#ffc94a' : '#fff'; c.beginPath(); c.moveTo(-11, 5); c.lineTo(-15 + w, -20); c.lineTo(-7 + w, -20); c.lineTo(-5, 8); c.fill();
    c.fillStyle = '#b9d2d4'; c.beginPath(); c.ellipse(w, -28, GR, 14, 0, 0, 2 * PI); c.fill(); c.globalAlpha = al * vol; c.fillStyle = '#fffaf0'; c.fill(); c.globalAlpha = al; c.stroke(); c.globalAlpha = al * vol; c.fillStyle = '#e8dcc0'; for (const p of [[-7, -30, 3], [5, -26, 4], [1, -34, 2.4]]) { cirk(c, p[0] + w, p[1], p[2]); c.fill(); } c.restore();
  }
  function plas(c, q) { c.fillStyle = 'rgba(246,184,50,.88)'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 2 * PI, r = q.r * (1 + 0.13 * Math.sin(a * 3 + q.z) + 0.07 * Math.sin(a * 5 + q.z * 2)); c.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.8); } c.fill(); c.fillStyle = 'rgba(255,250,235,.75)'; for (let i = 0; i < 5; i++) { const a = q.z + i * 1.3; cirk(c, q.x + Math.cos(a) * q.r * 0.6, q.y + Math.sin(a) * q.r * 0.45, 2 + (i % 3) * 1.4); c.fill(); } }
  function keu(c, w, a, trek) {
    c.save(); c.translate(w.x, w.y); c.rotate(a); const x = -R - 6 - trek * 150; c.fillStyle = 'rgba(14,30,36,.3)'; c.beginPath(); c.moveTo(x, 4); c.lineTo(x - 420, 12); c.lineTo(x - 420, 22); c.lineTo(x, 9); c.fill();
    const st = (u, v, r0, r1, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(x - u, -r0); c.lineTo(x - v, -r1); c.lineTo(x - v, r1); c.lineTo(x - u, r0); c.closePath(); c.fill(); }; c.lineWidth = 4.5; c.strokeStyle = INKT; c.beginPath(); c.moveTo(x, -3); c.lineTo(x - 420, -7.5); c.lineTo(x - 420, 7.5); c.lineTo(x, 3); c.closePath(); c.stroke();
    st(0, 6, 3, 3, '#3a7bd5'); st(6, 14, 3, 3.1, '#fffaf0'); st(14, 260, 3.1, 5.7, '#e8c078'); st(260, 272, 5.7, 5.8, '#fffaf0'); st(272, 420, 5.8, 7.5, '#8a2430'); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 412, -5, 398, 2.4); c.restore();
  }
  function paneel(c, i, x) {   // portret, naam en wat er nog in moet
    const aan = G.beurt === i && G.fase !== 'uit', g = G.groep[i], y = 14, W = 330; c.lineWidth = aan ? 6 : 4; c.fillStyle = aan ? '#55407f' : '#241638'; c.strokeStyle = aan ? '#ffd23f' : '#f3ead2'; rr(c, x, y, W, 80, 8); c.fill(); c.stroke(); const port = G['port' + i] || (G['port' + i] = GT.spr.portrait(i ? GT.CAST.krijn.port : GT.playerPort())); c.imageSmoothingEnabled = false; const px = i ? x + W - 74 : x + 8; c.drawImage(port, px, y + 7, 66, 66); c.imageSmoothingEnabled = true; c.lineWidth = 3; c.strokeStyle = '#f3ead2'; c.strokeRect(px, y + 7, 66, 66);
    const tx = i ? x + 12 : x + 84; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; F(c, 27); c.fillText(i ? 'KRIJN KRIJT' : 'KETSER', tx, y + 32);
    const R0 = G.L.filter((b) => b.n && b.n !== 8 && g && half(b.n) === (g === 'halve')).sort((a, b) => a.n - b.n), L = R0.length ? R0.concat(G.L.filter((b) => b.n === 8)) : []; if (!L.length) { F(c, 21); c.fillStyle = '#cbb8ea'; c.fillText('nog geen kleur', tx, y + 62); return; }
    L.forEach((b, k) => { const bx = tx + 12 + k * 29, by = y + 56; c.lineWidth = 2.4; c.strokeStyle = INKT; if (b.uit) { c.globalAlpha = 0.28; } c.fillStyle = half(b.n) ? '#fbf6e6' : kl(b.n); cirk(c, bx, by, 11.5); c.fill(); if (half(b.n)) { c.fillStyle = kl(b.n); c.fillRect(bx - 10.6, by - 5, 21.2, 10); } c.strokeStyle = '#f3ead2'; c.stroke(); c.globalAlpha = 1; });
  }
  function regels(c, t, w) { const L = ['']; for (const q of t.split(' ')) { const n = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + q; if (c.measureText(n).width > w && L[L.length - 1]) L.push(q); else L[L.length - 1] = n; } return L; }
  function teken() {
    const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tafel, 0, 0); if (!G) return; c.setTransform(U, 0, 0, U, OX, OY); const w = G.L[0];
    for (const q of G.plas) plas(c, q);
    for (const q of G.scherm) if (q.k === 'pot') { const u = q.t / 0.28, k = 1 - u * 0.55; c.save(); c.globalAlpha = 1 - u * u; tekenBal(c, q.b, q.b.x + (q.x - q.b.x) * Math.min(1, u * 1.6), q.b.y + (q.y - q.b.y) * Math.min(1, u * 1.6), k, true); c.restore(); }
    if (G.fase === 'richt' && !w.uit) {   // hulplijn
      const s = straal(G.L, w.x, w.y, G.richt, w), jou = G.beurt === 0; if (jou || G.klaarT) {
        c.lineWidth = 3; c.strokeStyle = jou ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.35)'; c.setLineDash([11, 9]); c.lineDashOffset = -G.t * 26; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(s.x, s.y); c.stroke(); c.setLineDash([]);
        if (jou) { c.lineWidth = 2.6; cirk(c, s.x, s.y, R); c.stroke(); if (s.wat && s.wat.n != null) { const d = hyp(s.wat.x - s.x, s.wat.y - s.y) || 1, nx = (s.wat.x - s.x) / d, ny = (s.wat.y - s.y) / d, goed = mag(s.wat, 0), cs = Math.cos(G.richt) * nx + Math.sin(G.richt) * ny; c.strokeStyle = goed ? '#ffe13c' : '#ff5a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.wat.x + nx * R, s.wat.y + ny * R); c.lineTo(s.wat.x + nx * (R + 22 + 70 * cs), s.wat.y + ny * (R + 22 + 70 * cs)); c.stroke(); if (!goed) { F(c, 26); c.textAlign = 'center'; c.fillStyle = '#ff5a4a'; c.fillText('X', s.x, s.y + 8); } } } }
    }
    const L = G.L.filter((b) => !b.uit).map((b) => [b.y, b]).concat(G.glas.filter((g) => g.ok).map((g) => [g.y, g])); L.sort((a, b) => a[0] - b[0]); for (const [, b] of L) if (b.n != null) tekenBal(c, b, b.x, b.y); else glas(c, b);
    for (const q of G.vallen) valGlas(c, q);
    if (G.hand && G.beurt === 0 && G.fase === 'richt') { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; cirk(c, w.x, w.y, R + 9 + Math.sin(G.t * 6) * 3); c.stroke(); }
    if (!w.uit && (G.fase === 'richt' && (G.beurt === 0 || G.klaarT) || G.fase === 'stoot')) keu(c, w, G.richt, G.kracht);
    // kracht: keu rechts
    { const { x, y0, y1 } = SL, jou = jij(), k = G.beurt === 0 || G.fase === 'stoot' ? G.kracht : 0; c.globalAlpha = jou ? 1 : 0.45; c.fillStyle = '#241638'; c.strokeStyle = '#f3ead2'; c.lineWidth = 4; rr(c, x - 34, y0 - 10, 68, y1 - y0 + 20, 10); c.fill(); c.stroke(); c.save(); rr(c, x - 28, y0 - 4, 56, y1 - y0 + 8, 6); c.clip(); const hv = (y1 - y0 + 8) * k; c.fillStyle = k > 0.75 ? '#e8281e' : k > 0.4 ? '#f08a1a' : '#ffd23f'; c.fillRect(x - 28, y0 - 4, 56, hv); c.translate(0, 300 * k); c.lineWidth = 4; c.strokeStyle = INKT; const kv = (a, b, r, q) => { c.fillStyle = q; c.fillRect(x - r, a, 2 * r, b - a); }; c.strokeRect(x - 7, y0 + 12, 14, y1); kv(y0 + 12, y0 + 24, 7, '#3a7bd5'); kv(y0 + 24, y0 + 36, 7, '#fffaf0'); kv(y0 + 36, y0 + 260, 7, '#e8c078'); kv(y0 + 260, y1 + 20, 7, '#8a2430'); c.restore(); c.globalAlpha = 1; c.textAlign = 'center'; F(c, 24); c.fillStyle = '#fff'; c.fillText('KRACHT', x, y0 - 22); }
    paneel(c, 0, 58); paneel(c, 1, 852);
    c.fillStyle = '#fff9e8'; c.strokeStyle = INKT; c.lineWidth = 4; rr(c, 404, 14, 432, 80, 8); c.fill(); c.stroke(); c.beginPath(); c.moveTo(834, 42); c.lineTo(850, 52); c.lineTo(834, 62); c.fill(); c.stroke(); c.fillRect(830, 43, 5, 18); c.fillStyle = INKT; c.textAlign = 'center'; let px = 24; F(c, px); let T = regels(c, G.tekst, 408); while (T.length > 3 && px > 17) { F(c, --px); T = regels(c, G.tekst, 408); } T.forEach((q, i) => c.fillText(q, 620, 54 + px * 0.34 + (i - (T.length - 1) / 2) * px * 1.0));   // Krijn praat
  }

  function lus(nu) {
    if (!SN.bezig) return; raf = requestAnimationFrame(lus); const dt = Math.min(0.05, (nu - last) / 1000 || 0); last = nu; if (cv.width !== Math.round(el.clientWidth * DP) || cv.height !== Math.round(el.clientHeight * DP)) maat(); SN.tik(dt); teken();
  }
  let rst = 0;
  const SN = GT.snooker = { bezig: false,
    open() { if (!el) maak(); S.state = 'shop'; SN.bezig = true; G = null; P.id = null; el.classList.remove('hidden'); maat(); hint(); menu(true); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(lus); if (A.quiet && A.ctx) { A.setEngine(false); A.setSiren(false); } },
    tik(dt) {
      if (!G) return; G.t += dt; for (const q of G.scherm) q.t += dt; G.scherm = G.scherm.filter((q) => q.t < 0.28); for (const g of G.glas) { if (g.tril > 0) g.tril -= dt; if (g.in != null) g.in = Math.min(1, g.in + dt * 3); } for (const q of G.plas) q.r += (q.R - q.r) * Math.min(1, dt * 2.6);
      for (const q of G.vallen) { q.t += dt; if (!q.op && q.t > 0.24) { q.op = true; const m = Math.sin(q.h) * 46, n = -Math.cos(q.h) * 40; G.plas.push({ x: cl(q.x + m, X0 + 46, X1 - 46), y: cl(q.y + n, Y0 + 38, Y1 - 38), r: 5, R: 54, z: Math.random() * 9 }); } } G.vallen = G.vallen.filter((q) => q.t < 2.05);   // de plas blijft het hele potje liggen
      if (G.fase === 'richt' && G.beurt === 1) { if (!G.klaarT && G.t > 0.9) { denkt(1, VAST); G.klaarT = true; G.doel = G.kracht; G.kracht = 0; G.t = 0; } else if (G.klaarT) { G.kracht = G.doel * cl((G.t - 0.35) / 0.7, 0, 1); if (G.t > 1.25) stoot(); } }
      else if (G.fase === 'stoot') { G.kracht = G.k0 * Math.max(0, 1 - G.t / 0.07); if (G.t >= 0.07) { const w = G.L[0], v = MAXV * Math.pow(G.k0, 1.25) + 40; w.vx = Math.cos(G.richt) * v; w.vy = Math.sin(G.richt) * v; tik(900, 0.05, 0.12 + G.k0 * 0.3); G.fase = 'rol'; G.kracht = 0; rst = 0; hint(); } }
      else if (G.fase === 'rol') { rst += dt; let leeft = true; while (rst >= H && leeft) { rst -= H; leeft = stap(G.L, E); } if (!leeft && !G.scherm.length) klaar(); }
    },
    get spel() { return G; }, begin, stoot, denkt, VAST, dicht: () => dicht(), waarOp: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + (x * U + OX) / cv.width * r.width, r.top + (y * U + OY) / cv.height * r.height]; },
  };
  function dicht() { if (!SN.bezig) return; SN.bezig = false; cancelAnimationFrame(raf); el.classList.add('hidden'); G = null; S.state = 'play'; A.sfx('ok'); }
})();
