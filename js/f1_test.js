/* GTArge - testscène voor F1 en F2 (alle voertuigen, personages en wapens via het paneel): rondweg met bochten, eettent Gekke Ahmet, jouw huis, de Duffe Bak. Alleen voor de look-test; gaat er in F3 weer uit.
   Het echte spel (lopen, slaan, rijden, driften) draait gewoon door; verkeer, voorbijgangers en missies staan hier uit. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, T = 16, TL = GT.TL, R = GT.r3d, W = 64, H = 48, C4 = 4;
  const kets = GT.CITIES.kets, spec = (id) => kets.pois.find((p) => p.id === id);
  GT.CITIES.f1 = { name: 'De Kets', w: W, h: H, seed: 77, vr: [], hr: [], fill: [], exits: [], arrive: {}, pois: [], free: {}, signs: [], home: 'home' };

  function bouw() {
    const M = { id: 'f1', name: 'De Kets', w: W, h: H, pw: W * T, ph: H * T, C: GT.CITIES.f1, tiles: new Uint8Array(W * H), solid: new Uint8Array(W * H), roadC: new Uint8Array(W * H), cv: new Uint8Array(W * H), under: new Uint8Array(W * H), lanes: [], statics: [], pois: {}, blds: [], exits: [], parked: [], lines: [], collect: [], roadList: [], gebouwen: [] };
    const line = R.spline([[190, 214], [330, 158], [470, 196], [610, 150], [780, 168], [884, 282], [850, 420], [742, 492], [640, 556], [500, 584], [362, 548], [250, 590], [140, 520], [128, 350]], true, 6);
    const rd = { line, w: 46, walk: 13, zebra: [] }; M.roads = [rd];
    // afstand tot het hart van de weg op een raster van 4 px, met vloeiende tussenwaarden
    const gw = W * T / C4 + 1, gh = H * T / C4 + 1, df = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let b = 1e9; const X = x * C4, Y = y * C4; for (const p of line) { const d = (p[0] - X) * (p[0] - X) + (p[1] - Y) * (p[1] - Y); if (d < b) b = d; } df[y * gw + x] = Math.sqrt(b); }
    M.road = (x, z) => { const X = GT.clamp(x / C4, 0, gw - 1.001), Y = GT.clamp(z / C4, 0, gh - 1.001), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * gw + i; return (df[k] * (1 - u) + df[k + 1] * u) * (1 - v) + (df[k + gw] * (1 - u) + df[k + gw + 1] * u) * v - 36; };   // < 0 = op weg of stoep
    M.gh = (x, z) => { const d = M.road(x, z) + 36; return d < 22.4 ? 0 : d < 23.6 ? (d - 22.4) / 1.2 : d < 35.4 ? 1 : d < 36.6 ? (36.6 - d) / 1.2 : 0; };
    // botsraster van 4 px: 1 = laag (paal, bank), 2 = hoog (gebouw, boom)
    const hw = W * T / C4, hh = H * T / C4, hit = new Uint8Array(hw * hh);
    M.hit = (x, z, hoog) => { if (x < 6 || z < 6 || x > W * T - 6 || z > H * T - 6) return true; const v = hit[((z / C4) | 0) * hw + ((x / C4) | 0)]; return hoog ? v >= 2 : v === 1 || v === 2; };
    const stamp = (f, x, z, r, v) => { for (let j = Math.max(0, ((z - r) / C4) | 0); j <= Math.min(hh - 1, ((z + r) / C4) | 0); j++) for (let i = Math.max(0, ((x - r) / C4) | 0); i <= Math.min(hw - 1, ((x + r) / C4) | 0); i++) if (f(i * C4 + 2, j * C4 + 2) && !(v === 3 && hit[j * hw + i])) hit[j * hw + i] = hit[j * hw + i] === 3 ? v : Math.max(v, hit[j * hw + i]); /* 3 = alleen voor de camera (luifel) */ };
    const rond = (x, z, r, v) => stamp((a, b) => Math.hypot(a - x, b - z) <= r, x, z, r + 4, v);
    const blok = (x, z, a, x0, z0, x1, z1, v) => { const c = Math.cos(a), s = Math.sin(a), R0 = Math.hypot(Math.max(Math.abs(x0), Math.abs(x1)), Math.max(Math.abs(z0), Math.abs(z1))); stamp((p, q) => { const dx = p - x, dz = q - z, u = dx * c + dz * s, w = -dx * s + dz * c; return u >= x0 && u <= x1 && w >= z0 && w <= z1; }, x, z, R0, v); };

    /* gevel evenwijdig aan de weg zetten: op plek i van de kromme, 'uit' eenheden vanaf het hart, aan kant s */
    const langs = (i, uit) => { const p = line[(i + line.length) % line.length]; let a = Math.atan2(p[3], p[2]) + (uit > 0 ? 0 : PI) - PI / 2; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return { x: p[0] + p[2] * uit, z: p[1] + p[3] * uit, a: a + PI, p }; };
    const PI = Math.PI, near = (x, z) => { let b = 0, bd = 1e9; line.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
    const zuid = (x, z, uit) => { const i = near(x, z), p = line[i], s = p[3] < 0 ? 1 : -1, nx = p[2] * s, nz = p[3] * s; return { i, x: p[0] + nx * uit, z: p[1] + nz * uit, a: Math.atan2(nx, -nz) }; };   // gebouw aan de noordkant van de weg, gevel naar de weg

    const zet = (o) => { M.gebouwen.push(o); blok(o.x, o.z, o.a, -o.w / 2 - 1, -o.d - 1, o.w / 2 + 1, 1, 2); };
    const deur = (o, dx, uit) => ({ x: o.x + Math.cos(o.a) * dx - Math.sin(o.a) * uit, y: o.z + Math.sin(o.a) * dx + Math.cos(o.a) * uit });
    { const q = zuid(560, 580, 66), o = { soort: 'eettent', x: q.x, z: q.z, a: q.a, w: 82, d: 60, key: spec('frietkot') }; zet(o); const p = deur(o, 16, 9); M.pois.frietkot = { x: p.x, y: p.y, door: true }; rd.zebra.push((q.i + 14) % line.length); blok(o.x, o.z, o.a, 41, -30, 50, 2, 1); blok(o.x, o.z, o.a, -44, 0, 44, 18, 3); M.shop = o; }
    const hs = [['home', 330, 550, 62, 78, 50], ['gerrie', 690, 160, 64, 84, 50]];
    hs.forEach((h) => { const q = zuid(h[1], h[2], h[3]), k = spec(h[0]), o = { soort: 'huis', x: q.x, z: q.z, a: q.a, w: h[4], d: h[5], key: k, dx: 0 }; zet(o); const p = deur(o, 0, 9); M.pois[h[0]] = { x: p.x, y: p.y, door: h[0] === 'home' }; });
    { const q = zuid(410, 180, 62); zet({ soort: 'huis', x: q.x, z: q.z, a: q.a, w: 70, d: 46, key: { wall: '#d9a58c', roof: '#5a5f6a', doorCol: '#2f7a5a', shutters: '#3a5f7a' } }); }
    { const q = zuid(545, 170, 64); zet({ soort: 'huis', x: q.x, z: q.z, a: q.a, w: 66, d: 46, key: { wall: '#cfe0d2', roof: '#a8553d', doorCol: '#e0a030', shutters: '#7a4a5a' } }); }

    const prop = (kind, x, z, a, r, o) => { M.statics.push(Object.assign({ k: 'p', kind, x, y: z, a: a || 0 }, o || {})); if (r) rond(x, z, r, 1); };
    // lantaarns om en om langs de stoep, arm naar de weg toe
    for (let i = 4, s = 1; i < line.length - 6; i += 34, s = -s) { const p = line[i], x = p[0] + p[2] * 32 * s, z = p[1] + p[3] * 32 * s; if (M.gebouwen.some((b) => Math.hypot(b.x - x, b.z - z) < (b.soort === 'eettent' ? 78 : 40))) continue; prop('light', x, z, Math.atan2(p[2] * s, -p[3] * s), 2.2); }
    { const o = M.shop, L = (dx, dz) => { const p = deur(o, dx, dz); return [p.x, p.y]; }; let p = L(-27, 17); prop('picnic', p[0], p[1], o.a, 9); p = L(33, 12); prop('bin', p[0], p[1], o.a, 3.4); p = L(-46, 20); prop('hydrant', p[0], p[1], o.a, 3); }
    { const o = M.gebouwen[1]; for (const s of [-1, 1]) { const p = deur(o, s * 27, 20); prop('fence', p.x, p.y, o.a, 0, { n: 6 }); blok(p.x, p.y, o.a, -12, -2, 12, 2, 1); } const p = deur(o, 11, 22); prop('mailbox', p.x, p.y, o.a, 2.4); }
    { const o = M.gebouwen[2]; let p = deur(o, -22, 13); prop('gnome', p.x, p.y, o.a - 0.3, 2); p = deur(o, 30, 11); prop('bush', p.x, p.y, 0, 4); p = deur(o, -33, 10); prop('bush', p.x, p.y, 0, 4); }
    prop('bench', 470, 262, 0.1, 8); prop('bin', 484, 264, 0, 3.4); prop('hydrant', 838, 470, 0, 3); prop('bench', 700, 420, -0.7, 8);
    const rnd = GT.seeded(5), bz = [];
    const boom = (x, z, s, c) => { if (M.road(x, z) < 9 || bz.some((b) => Math.hypot(b[0] - x, b[1] - z) < 30) || M.gebouwen.some((b) => { const dx = x - b.x, dz = z - b.z, u = dx * Math.cos(b.a) + dz * Math.sin(b.a), w = -dx * Math.sin(b.a) + dz * Math.cos(b.a); return Math.abs(u) < b.w / 2 + 14 && w > -b.d - 12 && w < 30; })) return false; bz.push([x, z]); M.statics.push({ k: 't', x, y: z, s, c }); rond(x, z, 4.2, 2); return true; };
    [[300, 330, 1.25, 0], [350, 300, 1, 1], [700, 330, 1.2, 2], [640, 290, 1, 0], [600, 400, 1.1, 1], [400, 420, 1.05, 2], [760, 270, 1, 1], [230, 440, 1, 0], [470, 330, 0.95, 0], [720, 600, 1.15, 0], [440, 660, 1.2, 1], [560, 670, 1, 0], [900, 560, 1.2, 0], [80, 640, 1.1, 0], [70, 250, 1.2, 1], [950, 180, 1.1, 0], [240, 90, 1.1, 0], [520, 90, 1.1, 1], [860, 90, 1.1, 2]].forEach((b) => boom(...b));
    for (let i = 0; i < 60 && bz.length < 34; i++) boom(30 + rnd() * (W * T - 60), 30 + rnd() * (H * T - 60), 0.85 + rnd() * 0.4, rnd() > 0.85 ? 2 : rnd() > 0.5 ? 1 : 0);
    for (let i = 0; i < 26; i++) { const x = 40 + rnd() * (W * T - 80), z = 40 + rnd() * (H * T - 80); if (M.road(x, z) < 10 || M.hit(x, z)) continue; prop('bush', x, z, 0, 4.2, { s: 0.8 + rnd() * 0.5 }); }

    // tegels voor de bestaande logica (stoep/weg/gras) en voor het kaartje
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = M.road(x * T + 8, y * T + 8) + 36, i = y * W + x; M.tiles[i] = d < 23 ? TL.ROAD : d < 37 ? TL.WALK : TL.GRASS; M.solid[i] = M.hit(x * T + 8, y * T + 8) ? 1 : 0; }
    M.gebouwen.forEach((b) => M.blds.push({ bx: Math.round((b.x - b.w / 2) / T), by: Math.round((b.z - b.d) / T), bw: Math.round(b.w / T), bh: Math.round(b.d / T), poi: b.soort === 'eettent' ? 'frietkot' : null }));
    // de Duffe Bak: aan de stoeprand vlak bij de eettent
    { const q = line[(near(M.shop.x + 74, M.shop.z + 60)) % line.length], s = q[3] < 0 ? 1 : -1; M.parked.push({ type: 'hatch', color: '#3a7bd5', x: q[0] + q[2] * s * 14.5, y: q[1] + q[3] * s * 14.5, ang: Math.atan2(q[2] * s, -q[3] * s) }); }
    return M;
  }
  const bm = GT.buildMap, sa = GT.solidAt;
  GT.buildMap = (id) => (id === 'f1' ? bouw() : bm(id));
  GT.solidAt = (M, x, y) => (M.hit ? M.hit(x, y) : sa(M, x, y));

  /* ---------- opstarten zonder titelscherm ---------- */
  const TXT = { kop: 'F2-TEST', cam: 'Camera', tijd: 'Tijd', info: 'Meting', auto: 'Voertuig', volk: 'Volk', wapen: 'Wapen' };   // [NIEUW, alleen in de testversie]
  GT.startF1 = function () {
    GT._demo = true; const lc = GT.loadCity; GT.loadCity = (id, how, k) => lc(id === 'kets' ? 'f1' : id, how, k); GT.fillPopulation = () => {}; GT.crime = () => {}; GT.missions.giver = () => null; GT.missions.target = () => null; GT.missions.objective = () => ''; if (GT.extras) { { const X = GT.extras; X.celebTick = (dt) => S.peds.concat(S.cars).forEach((e) => { if (!e.star || e.dead) return; if (e.type && e.bark) { e.bark.t -= dt; if (e.bark.t <= 0) e.bark = null; } if (e.star === 'hennie') { e.waveT = Math.hypot(e.x - S.p.x, e.y - S.p.y) < 62 ? 1 : 0; return; } const L = { arnol: GT.TXT.arnolPreek, kees: GT.TXT.keesShout, jan: GT.TXT.janBeg, denkte: GT.TXT.denkte }[e.star]; e.celT = (e.celT == null ? 1 + Math.random() * 3 : e.celT) - dt; if (L && e.celT <= 0 && !e.bark) { GT.bark(e, GT.pick(L), 2.6); e.celT = 4 + Math.random() * 5; } }); } GT.extras.junkPopulate = null; }
    GT.newGame(); S.state = 'play'; S.t = 14; S.inv = { wiet: 3, hasj: 3, edible: 3 }; S.item = 'wiet';
    const sh = S.M.shop, a = sh.a; S.p.x = sh.x + Math.cos(a) * 4 - Math.sin(a) * 34; S.p.y = sh.z + Math.sin(a) * 4 + Math.cos(a) * 34; S.p.fx = -0.6; S.p.fy = 0.8; S.p.dir = 'd'; S.cam.x = S.p.x - GT.view.w / 2; S.cam.y = S.p.y - GT.view.h / 2;
    GT.$('title').classList.add('hidden'); GT.$('hud').classList.remove('hidden'); document.body.classList.remove('t3d'); document.body.classList.add('ingame');
    paneel();
  };
  /* F2: voertuig neerzetten of omwisselen, groepen personages oproepen, wapens wisselen */
  const plek = (x, y, r0) => { for (let r = r0; r < 150; r += 6) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; let vrij = true; for (let j = 0; j < 8; j++) if (S.M.hit(X + Math.cos(j * 0.785) * 15, Y + Math.sin(j * 0.785) * 15)) vrij = false; if (vrij && !S.cars.some((c) => Math.hypot(c.x - X, c.y - Y) < 34) && !S.peds.some((e) => Math.hypot(e.x - X, e.y - Y) < 15)) return [X, Y]; } return [x + r0, y]; };
  function zetAuto(type) {
    const p = S.p, oud = p.car || S.cars.find((c) => c.f2) || S.cars[0], D = GT.CARS[type], rijdt = p.car === oud && !!oud; let x, y, a = 0;
    if (oud && Math.hypot(oud.x - p.x, oud.y - p.y) < 90) { x = oud.x; y = oud.y; a = oud.ang; } else { const q = plek(p.x, p.y, 30); x = q[0]; y = q[1]; }
    S.cars = S.cars.filter((c) => c !== oud); const c = GT.spawnCar(type, D.cols[0], x, y, a, { parked: !rijdt, free: true }); c.f2 = c.keep = true; if (type === 'cop' || type === 'me' || type === 'copHover') c.siren = true;
    if (rijdt) { c.driver = 'player'; p.car = c; c.parked = false; } GT.floatText(x, y - 26, D.n, '#ffe13c');
  }
  function zetVolk(i) {
    S.peds.length = 0; S.cars = S.cars.filter((c) => !c.volk || c === S.p.car); if (i < 0) return; const p = S.p, C = GT.CAST, X = GT.extras; let L = [];
    if (i === 0) { for (let k = 0; k < 10; k++) L.push(['civ', GT.randomLook()]); L.push(['civ', X.junkLook()], ['civ', X.junkLook()]); }
    if (i === 1) L = Object.keys(C).filter((k) => k !== 'ketser' && C[k].look).map((k) => ['civ', C[k].look]);
    if (i === 2) L = [['civ', X.STARS.tilly[0].look, 'jan'], ['civ', X.STARS.tilly[1].look, 'denkte'], ['civ', C.smitje.look], ['civ', C.kfedwin.look]];
    if (i === 3) L = [['cop'], ['cop'], ['me'], ['me'], ['security'], ['thug']];
    L.forEach((l, k) => { const q = plek(p.x, p.y, 26 + (k % 5) * 12), e = GT.spawnPed(l[0], q[0] + (k % 3) * 5, q[1], { look: l[1] }); e.keep = true; if (l[2]) { e.star = l[2]; e.spd = 14; } });
    if (i === 2) [X.STARS.kets[0], X.STARS.eindje[0], X.STARS.eindje[1]].forEach((s) => { const q = plek(p.x, p.y, 40), c = GT.spawnCar(s.veh, s.col, q[0], q[1], 0.6, {}); c.driver = 'ai'; c.ai = null; c.star = s.id; c.rider = s.look || null; c.keep = c.volk = true; c.sp = 0; });
  }
  function paneel() {
    const el = document.createElement('div'); el.id = 'f1'; el.innerHTML = '<b>' + TXT.kop + '</b><button data-k="cam"></button><button data-k="tijd"></button><button data-k="auto"></button><button data-k="volk"></button><button data-k="wapen"></button><button data-k="info"></button><span></span>'; document.getElementById('stage').appendChild(el);
    const CAM = [['recht', 'recht'], ['schuin', 'schuin'], ['derde', 'derde persoon']], TD = [[14, 'middag'], [18.6, 'avond'], [23, 'nacht']], bt = (k) => el.querySelector('[data-k=' + k + ']'), out = el.querySelector('span'); let ti = 0, inf = false, ai = 0, vi = -1; const AT = Object.keys(GT.CARS), WP = ['fist', 'durum', 'pistol', 'uzi', 'shotgun', 'klapper', 'rpg'], VK = ['voorbijgangers', 'winkeliers', 'vaste figuren', 'politie'];
    const lab = () => { bt('cam').textContent = TXT.cam + ': ' + CAM.find((c) => c[0] === R.camMode)[1]; bt('tijd').textContent = TXT.tijd + ': ' + TD[ti][1]; bt('info').textContent = TXT.info; bt('auto').textContent = TXT.auto + ' ' + (ai + 1) + '/16'; bt('volk').textContent = TXT.volk + ': ' + (vi < 0 ? 'uit' : VK[vi]); bt('wapen').textContent = TXT.wapen; out.style.display = inf ? '' : 'none'; };
    el.addEventListener('click', (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; e.target.blur(); if (k === 'cam') { const i = CAM.findIndex((c) => c[0] === R.camMode); R.setCam(CAM[(i + 1) % 3][0]); } if (k === 'auto') { ai = (ai + 1) % AT.length; zetAuto(AT[ai]); } if (k === 'volk') { vi = vi >= VK.length - 1 ? -1 : vi + 1; zetVolk(vi); } if (k === 'wapen') { const n = WP[(WP.indexOf(S.cur) + 1) % WP.length]; S.wep[n] = 1; if (GT.WEAPONS[n].max) S.ammo[n] = GT.WEAPONS[n].max; S.cur = n; GT.floatText(S.p.x, S.p.y - 26, GT.WEAPONS[n].n, '#ffe13c'); } if (k === 'tijd') { ti = (ti + 1) % 3; S.t = TD[ti][0]; } if (k === 'info') inf = !inf; lab(); });
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyC') bt('cam').click(); if (e.code === 'KeyN') bt('tijd').click(); });
    setInterval(() => { S.t = TD[ti][0]; lab(); if (inf) { const q = R.stats(), i = R.renderer().info.render; out.textContent = Math.round(q.fps) + ' fps | ' + i.calls + ' draw calls | ' + Math.round(i.triangles / 1000) + 'k driehoeken | ' + q.px + ' (' + q.scherp + '%) | afgeschaald: ' + q.stap; } }, 500); lab();
  }
  window.addEventListener('load', () => setTimeout(() => GT.startF1(), 0));
})();
