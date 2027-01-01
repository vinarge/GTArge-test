/* GTArge - [NIEUW] poppodium O13 in Tilly met de extra missie 'Uitverkocht' (telt, net als Smokkelvaart, niet mee voor de tien verhaalmissies).
   Het optreden is een snel gemonteerd filmpje van ruim een halve minuut: korte stukken van de nummers van Radio Arge. wisselen elkaar op de maat af, elk met eigen licht, moves en camera.
   MUZIEK: het spel zoekt per nummer zelf het hardste stuk, het tempo en de tel op. Niet het goede stuk? Zet in js/tracks.js bij het nummer  podium: [62, 118]  (seconden; het tweede getal is voor de snelle wissels).
   Nummers die nog gevonden moeten worden doen pas mee als de speler ze heeft. Zonder muziekbestanden (of los geopend, file://) gaat het optreden gewoon door. Beeld staat in r3d_o13.js. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio, IN = GT.input, hyp = Math.hypot, O = (GT.optreden = { bezig: null });
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), lin = (db) => Math.pow(10, db / 20);

  /* ---------- teksten [NIEUW] ---------- */
  GT.CAST.rinus = { name: 'Roadie Rinus' /* [NIEUW] */, look: { skin: '#d9a07c', hair: '#4a3a30', style: 'krans', shirt: '#201d26', pants: '#3a3d4a', shoes: '#16161a', acc: ['beard'], fat: 2 }, port: { skin: '#d9a07c', hair: '#4a3a30', style: 'krans', shirt: '#201d26', acc: ['beard'], fat: 1, mouth: 'grin', brows: 'raised', bg: '#5a3a7a' } };
  O.TX = { deur: 'O13 binnengaan', nog: 'Nog een keer optreden in O13', over: 'Overslaan' };
  O.MISSIE = {
    vrijNa: 'm6',   // pas te spelen na deze verhaalmissie ('Het Decor Moet Mee'); andere missie? Vul hier het id uit content.js in
    id: 'o13', zij: true, mod: O, city: 'tilly', start: 'rinus', giver: 'rinus', title: 'Uitverkocht', reward: 700,
    intro: [['rinus', 'Capuchon. Jij kan rappen, hè?'], ['ketser', 'Wie zegt dat?'], ['rinus', 'Niemand. Maar de hoofdact zit met zijn lul vast in de rookmachine en ik heb binnen achthonderd man staan die al aan de muren likken.'], ['ketser', 'Achthonderd?'], ['rinus', 'Veertig. Maar ze stinken voor achthonderd.'], ['ketser', 'En de soundcheck?'], ['rinus', 'Die was goed. Niks deed het, maar het klonk fantastisch. Hup, naar binnen. Zevenhonderd dollar en een handdoek. De handdoek moet terug.']],
    steps: [{ t: 'o13in', text: 'Ga O13 binnen en breek de tent af' }, { t: 'o13show', text: 'Breek de tent af' }],
    outro: [['rinus', 'Godverdomme. Er staat iemand te janken bij de garderobe.'], ['ketser', 'Van ontroering?'], ['rinus', 'Zijn jas is weg. Hier is $700. En nu die handdoek.'], ['ketser', 'Die heb ik gebruikt.'], ['rinus', 'Waarvoor?'], ['ketser', 'Houd hem maar.']],
  };

  /* ---------- muziek: stukjes ophalen, hardste stuk en tel zoeken ---------- */
  const DUUR = 6.4, PLEK = [0.24, 0.38, 0.52, 0.66, 0.8], M = { klaar: {}, bezig: {} }; O.muziek = M;
  const BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SRT = [44100, 48000, 32000];
  function kop(b, i) {   // mp3-framekop op plek i: lengte, bitrate en samplerate, of null
    if (i + 4 > b.length || b[i] !== 255 || (b[i + 1] & 224) !== 224) return null; const v = b[i + 1] >> 3 & 3, l = b[i + 1] >> 1 & 3, k = b[i + 2] >> 4, s = b[i + 2] >> 2 & 3; if (v === 1 || l !== 1 || !k || k === 15 || s === 3) return null;
    const een = v === 3, br = (een ? BR1 : BR2)[k], sr = SRT[s] / (een ? 1 : v === 2 ? 2 : 4); return { len: Math.floor((een ? 144000 : 72000) * br / sr) + (b[i + 2] >> 1 & 1), br, sr, n: een ? 1152 : 576 };
  }
  function eerste(b, i) { for (; i < b.length - 4; i++) { const a = kop(b, i); if (!a) continue; const c = kop(b, i + a.len), d = c && kop(b, i + a.len + c.len); if (d && c.sr === a.sr) return Object.assign(a, { i }); } return null; }
  const decodeer = (buf) => new Promise((ok, nee) => { const p = A.ctx.decodeAudioData(buf, ok, nee); if (p && p.catch) p.catch(nee); });
  /* een stuk van het bestand; geeft de server geen stukken, dan halen we het een keer helemaal op */
  function bron(url) {
    let heel = null, maat = 0; const f = { get maat() { return maat; }, stuk: async (a, b) => {
      if (!heel) { const r = await fetch(url, { headers: { Range: 'bytes=' + a + '-' + (b - 1) } }); if (!r.ok) throw new Error('muziek ' + r.status); const d = new Uint8Array(await r.arrayBuffer()); if (r.status === 206) { maat = +((r.headers.get('Content-Range') || '').split('/')[1]) || maat; if (!maat) { heel = new Uint8Array(await (await fetch(url)).arrayBuffer()); maat = heel.length; } else return d; } else { heel = d; maat = d.length; } }
      return heel.slice(a, b);
    } }; return f;
  }
  /* hardheid, tempo en eerste tel van een stukje */
  function meet(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, H = Math.round(sr / 100), n = Math.floor(d.length / H), e = new Float32Array(n), a = 1 - Math.exp(-6.283 * 160 / sr); let lp = 0, tot = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let k = i * H; k < (i + 1) * H; k++) { lp += (d[k] - lp) * a; s += lp * lp; tot += d[k] * d[k]; } e[i] = Math.sqrt(s / H); }
    const o = new Float32Array(n); for (let i = 2; i < n; i++) o[i] = Math.max(0, e[i] - e[i - 2]); const ac = (l) => { let s = 0; for (let i = 20; i + l < n; i++) s += o[i] * o[i + l]; return s / Math.max(1, n - l - 20); };
    let bl = 60, bs = -1; for (let l = 38; l <= 86; l++) { const w = Math.exp(-Math.pow(Math.log2(l / 62) / 0.9, 2)), s = (ac(l) + 0.6 * ac(l * 2) + 0.3 * ac(l * 4)) * w; if (s > bs) { bs = s; bl = l; } }
    let bf = 12, bt = -1; for (let f = 12; f < 12 + bl; f++) { let s = 0; for (let i = f; i < n; i += bl) s += o[i] + 0.5 * (o[i + 1] || 0) + 0.5 * (o[i - 1] || 0); if (s > bt) { bt = s; bf = f; } }
    return { hard: Math.sqrt(tot / d.length), T: bl / 100, van: Math.max(0.05, (bf - 1.5) / 100) };
  }
  async function laad(t) {
    const f = bron(t.file), h = await f.stuk(0, 16384); let st = 0; if (h[0] === 73 && h[1] === 68 && h[2] === 51) st = 10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9]);   // plaatjes en titels voor in het bestand overslaan
    const k = st + 4096 < h.length ? h.slice(st) : await f.stuk(st, st + 8192), q = eerste(k, 0); if (!q) throw new Error('geen mp3'); let bps = q.br * 125, x = -1; for (let i = q.i; i < q.i + 60; i++) if ((k[i] === 88 && k[i + 1] === 105 && k[i + 2] === 110 && k[i + 3] === 103) || (k[i] === 73 && k[i + 1] === 110 && k[i + 2] === 102 && k[i + 3] === 111)) x = i;
    if (x > 0 && k[x + 7] & 1) { const fr = (k[x + 8] << 24 | k[x + 9] << 16 | k[x + 10] << 8 | k[x + 11]) >>> 0; if (fr > 100) bps = (f.maat - st) / (fr * q.n / q.sr); }   // wisselende bitrate: gemiddelde uit de kop
    const dur = (f.maat - st) / bps, L = []; let waar = (t.podium || []).filter((s) => s >= 0 && s < dur - 2).map((s) => s / dur); const vast = waar.length; if (waar.length < 2) waar = waar.concat(PLEK);
    for (const w of waar) {
      const a = Math.floor(st + klem(w * dur, 0, Math.max(0, dur - DUUR - 0.5)) * bps), b = await f.stuk(a, Math.min(f.maat, a + Math.ceil(DUUR * bps))), g = eerste(b, 0); if (!g) continue;
      try { const buf = await decodeer(b.slice(g.i).buffer); if (buf.duration < 2) continue; const c = Object.assign(meet(buf), { buf }); if (L.length < vast) { c.hard += 100 - L.length; c.van = 0.05; } L.push(c); L.sort((p, r) => r.hard - p.hard); L.length = Math.min(2, L.length); } catch (e) { /* dit stukje overslaan */ }
    }
    if (!L.length) throw new Error('niet te lezen'); return { t, L };
  }
  O.nummers = () => GT.TRACKS.filter((t) => !t.unlock || !!(S.tracks && S.tracks[t.id]));
  /* los geopend spel: gewone spelers op een vaste plek in het nummer, zonder meting */
  function los(t) { return new Promise((ok, nee) => { const el = new Audio(); el.preload = 'auto'; const w = setTimeout(() => nee(new Error('traag')), 6000); el.onerror = () => { clearTimeout(w); nee(new Error('geen bestand')); }; el.onloadedmetadata = () => { clearTimeout(w); const d = el.duration || 120, p = t.podium || [], s = [p[0] != null ? p[0] : d * 0.38, p[1] != null ? p[1] : d * 0.62].map((v) => Math.min(v, Math.max(0, d - 8))); el.currentTime = s[0]; ok({ t, el, L: s.map((v) => ({ bij: v, T: 0.625 })) }); }; el.src = t.file; }); }
  O.voorbereid = function () {
    A.init(); if (!A.ctx) return; const rij = O.nummers().filter((t) => !M.klaar[t.id] && !M.bezig[t.id]), doe = async () => { for (let t; (t = rij.shift());) { M.bezig[t.id] = true; try { M.klaar[t.id] = location.protocol === 'file:' ? await los(t) : await laad(t); } catch (e) { M.klaar[t.id] = { t, L: [] }; } delete M.bezig[t.id]; } }; doe(); doe();
  };
  let speelt = null;
  function stil(f) { if (!speelt) return; const q = speelt; speelt = null; try { if (q.el) q.el.pause(); else { const n = A.ctx.currentTime, e = f || 0.03; q.g.gain.cancelScheduledValues(n); q.g.gain.setValueAtTime(q.g.gain.value, n); q.g.gain.linearRampToValueAtTime(0, n + e); q.s.stop(n + e + 0.02); } } catch (e) { /* al klaar */ } }
  function speel(sec) {
    stil(0.02); const r = sec.r, c = sec.c; if (!c || !A.ctx || A.muted) return; const v = lin(r.t.gain || 0);
    try {
      if (r.el) { r.el.volume = klem(v * Math.min(1, A.radioVol), 0, 1); if (Math.abs(r.el.currentTime - c.bij) > 0.3) r.el.currentTime = c.bij; const p = r.el.play(); if (p && p.catch) p.catch(() => {}); speelt = { el: r.el }; return; }
      const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), n = A.ctx.currentTime; s.buffer = c.buf; s.connect(g); g.connect(A.radioBus || A.music); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + 0.012); s.start(n, c.van); speelt = { s, g };
    } catch (e) { speelt = null; }
  }

  /* ---------- draaiboek: eerst elk nummer kort, dan razendsnelle wissels, dan een duik het publiek in ---------- */
  function draaiboek() {
    const R = O.nummers().map((t) => M.klaar[t.id]).filter((r) => r && r.L.length); for (let i = R.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [R[i], R[j]] = [R[j], R[i]]; }
    const X = [], n = R.length || 5, maak = (r, k, doel, stijl, extra) => { const c = r && (r.L[k] || r.L[0]), T = c ? c.T : 0.625, m = doel < 2.4 ? 2 : 4, slagen = Math.max(m, Math.round(doel / T / m) * m); let len = slagen * T; const ruim = c && c.buf ? c.buf.duration - c.van - 0.05 : 99; while (len > ruim && len > T) len -= T; X.push(Object.assign({ r, c, T, len, stijl }, extra)); };
    for (let i = 0; i < n; i++) maak(R[i], 0, klem(21 / n, 2.6, 4.4), i % 8);
    for (let i = 0; i < 5; i++) maak(R.length ? R[i % R.length] : null, 1, 1.5, [3, 5, 7, 6, 2][i], { snel: true });
    maak(R[R.length - 1], 0, 5, 8, { duik: true }); let t = 0; X.forEach((s) => { s.t0 = t; t += s.len; }); return { X, len: t, muziek: R.length };
  }

  /* ---------- het optreden zelf ---------- */
  const film = document.getElementById('film'), titel = document.createElement('div'); titel.id = 'filmT'; titel.innerHTML = '<b></b><em></em>'; film.appendChild(titel);
  O.start = function (klaar) {
    O.voorbereid(); const R = GT.r3d; if (!GT.gfx3d || !R || !R.setCam) { klaar && klaar(); return; }
    GT.ui.fade(() => {
      O.bezig = { t: 0, fase: 'in', i: -1, klaar, cam: R.camMode, puls: 0, slag: 0, b: 0, volk: O.volk() }; S.state = 'scene'; document.body.classList.add('film'); titel.className = ''; film.querySelector('span').textContent = O.TX.over + (document.body.classList.contains('touch') ? '' : ' [E]');
      if (R.camMode !== 'derde') R.setCam('derde', true); A.setEngine(false); A.setSiren(false); A.sfx('zaal', { v: 0.7 });
    });
  };
  O.volk = () => { const L = []; const rijen = GT.r3d && GT.r3d.small ? 3 : 4; for (let r = 0; r < rijen; r++) for (let i = 0; i < 11; i++) L.push({ x: (i - 5) * 13 + (r % 2 ? 6 : 0) + (Math.random() - 0.5) * 5, z: 16 + r * 15 + (Math.random() - 0.5) * 6, look: GT.randomLook(), soort: Math.random() * 4 | 0, f: (Math.random() - 0.5) * 0.18, id: 900 + r * 11 + i }); return L; };
  function einde() {
    const q = O.bezig; if (!q || q.weg) return; q.weg = true; stil(0.25); A.beat(false);
    GT.ui.fade(() => { O.bezig = null; document.body.classList.remove('film'); titel.className = ''; film.querySelector('span').textContent = GT.ufo.TX.over; GT.r3d.setCam(q.cam, true); S.state = 'play'; q.klaar && q.klaar(); });
  }
  O.tick = function (dt) {
    const q = O.bezig; if (!q) return; q.t += dt; q.puls = Math.max(0, q.puls - dt * 3.2);
    if (q.fase === 'in') {   // donker, publiek roept; intussen komt de muziek binnen
      const wacht = O.nummers().some((t) => !M.klaar[t.id]); if (q.t > 2.2 && (!wacht || q.t > 7)) { Object.assign(q, draaiboek()); q.fase = 'show'; q.t = 0; if (!q.muziek) A.beat(true, 0.625); } else return;   // door: meteen het eerste nummer
    }
    if (q.fase === 'show') {
      const k = q.X.findIndex((s) => q.t < s.t0 + s.len); if (k < 0) { q.fase = 'uit'; q.t = 0; stil(0.15); A.beat(false); titel.className = ''; A.sfx('zaal'); A.sfx('juich1', { delay: 0.2 }); S.flash = 0.25; return; }
      const s = q.X[k]; if (k !== q.i) {
        q.i = k; q.s = s; speel(s); q.puls = 1; S.shake = Math.max(S.shake, s.snel ? 3 : 4.5); S.flash = 0.1; if (s.duik) { A.sfx('zaal'); A.sfx('juich0', { delay: 0.5 }); } else if (!s.snel && k % 2) A.sfx('juich' + (k % 4), { v: 0.5, delay: 0.3 });
        if (s.r) { titel.children[0].textContent = s.r.t.title; titel.children[1].textContent = s.r.t.artist; titel.className = ''; void titel.offsetWidth; titel.className = 'aan k' + (k % 4) + (s.snel ? ' snel' : ''); }
      }
      const b = (q.t - s.t0) / s.T; if (Math.floor(b) !== q.slag) q.puls = Math.max(q.puls, 0.75); q.slag = Math.floor(b); q.b = b; return;
    }
    if (q.t > 2.6) einde();
  };
  const gu = GT.update; GT.update = function (dt) { gu(dt); O.tick(dt); };
  /* overslaan: E, Enter of Escape, of tikken op het woord rechtsonder */
  const weg = (e) => { const q = O.bezig; if (!q) return; if (e.type === 'keydown') { if (e.repeat || ['KeyE', 'Enter', 'Escape'].indexOf(e.code) < 0) return; } else { const p = e.touches ? e.touches[0] : e; if (p.clientX < innerWidth * 0.72 || p.clientY < innerHeight * 0.78) return; } e.stopImmediatePropagation(); if (q.t > 0.6 || q.fase !== 'in') einde(); };
  ['keydown', 'pointerdown', 'touchstart'].forEach((n) => window.addEventListener(n, weg, { capture: true, passive: true }));

  /* ---------- missie ---------- */
  const deur = () => S.M && S.M.pois.o13;
  O.vrij = () => S.mIdx > GT.MISSIONS.findIndex((m) => m.id === O.MISSIE.vrijNa);
  O.gever = () => { const o = S.M && S.M.pois.rinus; return o && S.city === 'tilly' && O.vrij() && !S.mission && !S.o13 && S.state !== 'over' ? { id: 'rinus', x: o.x, y: o.y } : null; };
  O.staat = () => { const o = S.M && S.M.pois.rinus; return S.mission && S.mission.m === O.MISSIE && S.city === 'tilly' ? o : O.gever(); };   // Rinus blijft bij de deur tot de klus klaar is
  O.actie = function (p, bd) {
    const g = O.gever(); if (g) { const d = hyp(p.x - g.x, p.y - g.y) - 3; if (d < bd) return { d, prompt: 'Praten met ' + GT.CAST.rinus.name + ' - missie: ' + O.MISSIE.title, act: () => { O.voorbereid(); GT.missions.start(O.MISSIE); } }; }
    const o = deur(); if (!o) return null; const d = hyp(p.x - o.x, p.y - o.y); if (d > 22 || d >= bd) return null; const ms = S.mission;
    if (ms && ms.m === O.MISSIE) return { d, prompt: O.TX.deur, act: () => { if (ms.i === 0) GT.missions.verder(); } };
    return !ms && S.o13 ? { d, prompt: O.TX.nog, act: () => O.start(null) } : null;
  };
  O.begin = function (ms, st) { if (st.t === 'o13show') O.start(() => GT.missions.verder()); };
  O.doe = function () { /* alles gaat via de deur */ };
  O.klaar = function () { S.o13 = true; };
  O.doel = function () { const o = deur(); return o ? { x: o.x, y: o.y, kind: 'goto' } : null; };
  O.tekst = (ms, st) => st.text;
  const lc = GT.loadCity; GT.loadCity = function () { const r = lc.apply(this, arguments); if (O.bezig && !O.bezig.weg) { stil(); A.beat(false); O.bezig = null; document.body.classList.remove('film'); } return r; };
})();
