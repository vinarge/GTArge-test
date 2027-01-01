/* GTArge - renderer */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, T = 16, NF = 32;
  let cv, ctx, mini, mctx, miniT = 0, nEl = null;

  GT.initRender = function (canvas, miniCanvas) {
    cv = canvas; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    mini = miniCanvas; mctx = mini.getContext('2d'); mctx.imageSmoothingEnabled = false;
    GT.resize();
  };
  GT.resize = function () {
    if (GT.gfx3d && GT.r3d && GT.r3d.active()) { GT.r3d.resize(); return; }
    const iw = window.innerWidth, ih = window.innerHeight;
    const h = iw < 700 && iw > ih ? 190 : 216;
    const w = Math.round(GT.clamp(h * (iw / ih), 288, 480));
    GT.view.w = cv.width = w; GT.view.h = cv.height = h;
    ctx.imageSmoothingEnabled = false;
    const sc = Math.min(iw / w, ih / h);
    const vw = GT.$('view');
    vw.style.width = Math.floor(w * sc) + 'px'; vw.style.height = Math.floor(h * sc) + 'px';
  };
  /* De wereld wordt altijd in 3D getekend. De oude vlakke weergave bestaat alleen nog als stille noodoplossing
     voor een apparaat zonder WebGL (of als de grafische kaart halverwege wegvalt); er is geen keuze of knop meer voor. */
  GT.setGfx = function (mode) {
    const want3d = mode === '3d' && GT.r3d && GT.r3d.active && GT.r3d.active();
    GT.gfx3d = !!want3d;
    GT.$('view').classList.toggle('g3', GT.gfx3d);
    GT.resize();
    if (GT.S.p) { const P = GT.ppos(); GT.S.cam.x = P.x - GT.view.w / 2; GT.S.cam.y = P.y - GT.view.h / 2; }
  };
  GT.initGfx = function () {
    let ok = false;
    try { ok = !!(window.THREE && GT.r3d && GT.r3d.init && GT.r3d.supported() && GT.r3d.init(GT.$('game3d'), GT.$('ov3d'))); } catch (e) { ok = false; if (window.console) console.warn('3D niet beschikbaar:', e); }
    GT.setGfx(ok ? '3d' : '2d');
  };

  /* dag/nacht */
  const KEYS = [[0, [52, 62, 130]], [5, [60, 70, 140]], [6.5, [255, 206, 170]], [8, [255, 255, 255]], [16.5, [255, 255, 255]], [18, [255, 190, 130]], [19.5, [200, 130, 150]], [21, [70, 76, 150]], [24, [52, 62, 130]]];
  function tint(t) {
    for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) {
      const a = KEYS[i - 1], b = KEYS[i], k = (t - a[0]) / (b[0] - a[0]);
      return [a[1][0] + (b[1][0] - a[1][0]) * k, a[1][1] + (b[1][1] - a[1][1]) * k, a[1][2] + (b[1][2] - a[1][2]) * k];
    }
    return [255, 255, 255];
  }
  GT.dayTint = tint;
  GT.nightFactor = () => { const c = tint(S.t); return GT.clamp(1 - (c[0] + c[1] + c[2]) / 600, 0, 1); };
  GT.clockText = () => { const h = Math.floor(S.t), m = Math.floor((S.t - h) * 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };

  const gcache = {};
  function pl(look) { return GT.spr.person(look, 'd', 0); }
  let plKey = '', plLook = null;
  function playerLook() {
    const f = S.stats.fat, k = S.outfit + '|' + S.hood + '|' + S.hairStyle + '|' + (S.ketting === 2) + '|' + S.hairCol + '|' + (f < 35 ? 0 : f < 65 ? 1 : 2) + '|' + (S.sprayTop || '') + '|' + (S.sprayPants || '');
    if (k !== plKey) { plKey = k; plLook = GT.playerLook(); }
    return plLook;
  }
  const text = (x, str, px, py, col, sc) => { GT.font.draw(x, str, px + 1, py + 1, '#1c1424', sc); GT.font.draw(x, str, px, py, col, sc); };

  function drawPerson(e, look, cx, cy, isP) {
    const frame = e.anim > 0 ? 1 + (Math.floor(e.anim) % 2) : 0;
    const img = GT.spr.person(look, e.dir, frame);
    const x = Math.round(e.x - cx), y = Math.round(e.y - cy);
    ctx.fillStyle = 'rgba(30,18,60,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y, 6, 2.4, 0, 0, 7); ctx.fill();
    if (e.dead || e.sleeping) {
      ctx.save(); ctx.globalAlpha = e.dead && e.t > 8 ? Math.max(0, 1 - (e.t - 8) / 4) : 1; ctx.translate(x, y - 3); ctx.rotate(Math.PI / 2); ctx.drawImage(img, -8, -20); ctx.restore(); return;
    }
    if (e.hitT > 0 && Math.floor(e.hitT * 40) % 2) ctx.globalAlpha = 0.5;
    const zj = Math.round(e.z || 0);
    if (e.state === 'sit') { ctx.drawImage(img, 0, 0, 16, 15, x - 8, y - 15, 16, 15); ctx.fillStyle = '#d8eef0'; ctx.fillRect(x + 5, y - 9, 4, 1); if (e.smk > 0.4 && e.smk < 1.4) { ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x + 9, y - 10, 2, 2); } ctx.globalAlpha = 1; return; }
    ctx.drawImage(img, x - 8, y - 21 - zj - (frame ? (Math.floor(e.anim * 2) % 2) : 0));
    ctx.globalAlpha = 1;
    // wapen / vuist
    if (isP && e.useT > 0) {   // hand bij de mond
      const k = e.useK; ctx.fillStyle = '#e8b890'; ctx.fillRect(x + Math.round(e.fx * 3) - 1, y - 14, 3, 3);
      ctx.fillStyle = k === 'edible' ? '#6b3e22' : '#f4eedc'; ctx.fillRect(x + Math.round(e.fx * 5), y - 14, 3, 2);
      if (k !== 'edible') { ctx.fillStyle = Math.floor(S.time * 8) % 2 ? '#ff7a2a' : '#ffd23a'; ctx.fillRect(x + Math.round(e.fx * 5) + 3, y - 14, 1, 2); }
    } else if (isP) {
      if (S.cur !== 'fist') {
        ctx.fillStyle = S.cur === 'klapper' ? '#efe6c8' : '#23232c';
        const ln = S.cur === 'rpg' ? 12 : S.cur === 'shotgun' ? 10 : S.cur === 'uzi' ? 7 : 6;
        for (let i = 3; i < ln; i += 2) ctx.fillRect(x + Math.round(e.fx * i) - 1, y - 9 + Math.round(e.fy * i) - 1, 2, 2);
        if (S.cur === 'klapper') { ctx.fillStyle = Math.floor(S.time * 8) % 2 ? '#ff7a2a' : '#ffd23a'; ctx.fillRect(x + Math.round(e.fx * 8) - 1, y - 9 + Math.round(e.fy * 8) - 1, 2, 2); }
      }
      if (e.atkT > 0 && S.cur === 'fist') {
        ctx.fillStyle = '#e8b890'; ctx.fillRect(x + Math.round(e.fx * 11) - 2, y - 10 + Math.round(e.fy * 8) - 2, 4, 4);
        ctx.fillStyle = '#ffe060'; ctx.fillRect(x + Math.round(e.fx * 14), y - 12 + Math.round(e.fy * 9), 2, 2);
      }
    } else if (e.weapon === 'pistol' || e.kind === 'cop' || e.kind === 'me') {
      ctx.fillStyle = '#23232c'; const ddx = e.dir === 'r' ? 1 : e.dir === 'l' ? -1 : 0, ddy = e.dir === 'd' ? 1 : e.dir === 'u' ? -1 : 0;
      if (e.state === 'chase' || e.state === 'fight') for (let i = 3; i < 7; i += 2) ctx.fillRect(x + ddx * i - 1, y - 9 + ddy * i - 1, 2, 2);
    }
    if (e.bark) {
      const t = e.bark.text, w = GT.font.width(t) + 6, bx = x - Math.floor(w / 2), by = y - 36;
      ctx.fillStyle = '#1c1424'; ctx.fillRect(bx - 1, by - 1, w + 2, 11); ctx.fillStyle = '#fffbe8'; ctx.fillRect(bx, by, w, 9); ctx.fillRect(x - 1, by + 9, 3, 2);
      GT.font.draw(ctx, t, bx + 3, by + 2, '#1c1424', 1);
    }
  }
  function drawCar(c, cx, cy, night) {
    const f = GT.spr.car(c.type, c.col), i = Math.round(((c.ang % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * NF) % NF, fr = f.frames[i];
    const x = Math.round(c.x - cx), y = Math.round(c.y - cy), h = f.size / 2;
    ctx.drawImage(fr.sh, x - h + 4, y - h + 1);
    ctx.drawImage(fr.sil, x - h, y - h + 1);
    if (c.hitT > 0 && Math.floor(c.hitT * 40) % 2) ctx.globalAlpha = 0.7;
    ctx.drawImage(fr.img, x - h, y - h - 2);
    ctx.globalAlpha = 1;
    if (c.siren && !c.wreck) {
      const on = Math.floor(S.time * 7) % 2, px = -Math.sin(c.ang) * 3, py = Math.cos(c.ang) * 3;
      ctx.fillStyle = on ? '#ff2a2a' : '#2a6aff'; ctx.fillRect(Math.round(x + px) - 1, Math.round(y - 5 + py) - 1, 2, 2);
      ctx.fillStyle = on ? '#2a6aff' : '#ff2a2a'; ctx.fillRect(Math.round(x - px) - 1, Math.round(y - 5 - py) - 1, 2, 2);
    }
    if (c.wreck) { ctx.fillStyle = 'rgba(255,120,30,' + (0.4 + 0.3 * Math.sin(S.time * 14)) + ')'; ctx.fillRect(x - 2, y - 7, 4, 3); }
  }

  GT.render2d = function () {
    const M = S.M; if (!M) return;
    const W = GT.view.w, H = GT.view.h;
    const sh = S.shake;
    const cx = Math.round(S.cam.x + (sh ? (Math.random() - 0.5) * sh : 0)), cy = Math.round(S.cam.y + (sh ? (Math.random() - 0.5) * sh : 0));
    ctx.fillStyle = '#1c2a1a'; ctx.fillRect(0, 0, W, H);
    if (!M.ground) M.ground = GT.miniKaart(M, GT.T || 16);   // noodweergave (geen WebGL): de getekende landkaart dient als grond
    ctx.drawImage(M.ground, cx, cy, W, H, 0, 0, W, H);
    const night = GT.nightFactor();

    // markers op de grond
    const tg = GT.missions.target();
    const bob = Math.sin(S.time * 4) * 2;
    function ring(x, y, col, r) {
      ctx.strokeStyle = col; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(Math.round(x - cx), Math.round(y - cy), r + Math.sin(S.time * 4) * 1.5, (r + Math.sin(S.time * 4) * 1.5) * 0.55, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = col.replace('1)', '0.22)'); ctx.fill();
    }
    for (const k in GT.SHOPS) { const o = M.pois[k]; if (o && o.door && Math.abs(o.x - cx - W / 2) < W && Math.abs(o.y - cy - H / 2) < H) ring(o.x, o.y, 'rgba(255,140,200,1)', 9); }
    if (S.city === 'kets' && M.pois[M.C.home]) { const o = M.pois[M.C.home]; ring(o.x, o.y, 'rgba(140,220,255,1)', 9); }
    if (tg) ring(tg.x, tg.y, 'rgba(255,225,60,1)', tg.kind === 'goto' ? 22 : 12);
    // bandensporen
    if (S.skids && S.skids.length) {
      ctx.lineWidth = 1; ctx.lineCap = 'butt';
      for (const k of S.skids) {
        const age = S.time - k.t; if (age > 24) continue;
        if (k.x1 < cx - 8 || k.x1 > cx + W + 8 || k.y1 < cy - 8 || k.y1 > cy + H + 8) continue;
        ctx.strokeStyle = 'rgba(18,16,22,' + (0.5 * k.a * Math.min(1, (24 - age) / 8)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(Math.round(k.x1 - cx) + 0.5, Math.round(k.y1 - cy) + 0.5); ctx.lineTo(Math.round(k.x2 - cx) + 0.5, Math.round(k.y2 - cy) + 0.5); ctx.stroke();
      }
    }

    // lijst met objecten
    const list = [], glows = [], paal = [];
    const vx0 = cx - 60, vx1 = cx + W + 60, vy0 = cy - 20, vy1 = cy + H + 130;
    for (const s of M.statics) {
      if (s.y < vy0 || s.y > vy1 + 40) continue;
      if (s.broken) continue;
      if (!s.spr) { if (s.k !== 'b' && s.k !== 't' && s.x > vx0 && s.x < vx1) paal.push([Math.round(s.x - cx), Math.round(s.y - cy), /light|lamp/.test(s.kind || '')]); if (night > 0.25 && /light|lamp/.test(s.kind || '') && s.x > vx0 && s.x < vx1) glows.push([s.x, s.y - 14]); continue; }   // nieuwe steden: alleen een paaltje
      if (s.k === 'b') { if (s.fx + s.fw < cx - 4 || s.fx > cx + W + 4) continue; }
      else if (s.x < vx0 || s.x > vx1) continue;
      list.push({ y: s.y, s, t: 's' });
      if (night > 0.25 && (s.kind === 'lamp' || s.kind === 'light')) glows.push([s.x + (s.kind === 'lamp' ? 6 : 0), s.y - 30]);
    }
    for (const c of S.cars) if (c.x > vx0 && c.x < vx1 && c.y > vy0 && c.y < vy1) list.push({ y: c.y + 5, c, t: 'c' });
    for (const e of S.peds) if (e.x > vx0 && e.x < vx1 && e.y > vy0 && e.y < vy1) list.push({ y: e.y, e, t: 'e' });
    for (const k of S.pickups) if (k.x > vx0 && k.x < vx1 && k.y > vy0 && k.y < vy1) list.push({ y: k.y, k, t: 'k' });
    if (S.p && !S.p.car) list.push({ y: S.p.y, e: S.p, t: 'p' });
    const gv = GT.missions.giver();
    if (gv) list.push({ y: gv.y, g: gv, t: 'g' });
    list.sort((a, b) => a.y - b.y);
    for (const q of paal) { ctx.fillStyle = '#1c1424'; ctx.fillRect(q[0] - 2, q[1] - 2, 5, 5); ctx.fillStyle = q[2] ? '#ffe9a8' : '#8d8798'; ctx.fillRect(q[0] - 1, q[1] - 1, 3, 3); }

    for (const it of list) {
      if (it.t === 's') {
        const s = it.s;
        if (s.k === 'b') ctx.drawImage(s.spr.img, Math.round(s.fx - cx), Math.round(s.fy - cy));
        else ctx.drawImage(s.spr.img, Math.round(s.x - s.spr.ox - cx), Math.round(s.y - s.spr.oy - cy));
      } else if (it.t === 'c') drawCar(it.c, cx, cy, night);
      else if (it.t === 'e') drawPerson(it.e, it.e.look, cx, cy, false);
      else if (it.t === 'p') {
        const p = it.e;
        if (p.hurtT > 0 && Math.floor(p.hurtT * 30) % 2) ctx.globalAlpha = 0.5;
        drawPerson(p, playerLook(), cx, cy, true); ctx.globalAlpha = 1;
      } else if (it.t === 'g') {
        const g = it.g, look = GT.CAST[g.id].look, x = Math.round(g.x - cx), y = Math.round(g.y - cy);
        ctx.fillStyle = 'rgba(30,18,60,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y, 6, 2.4, 0, 0, 7); ctx.fill();
        ctx.drawImage(GT.spr.person(look, 'd', 0), x - 8, y - 21);
        const by = y - 30 + Math.round(bob);
        ctx.fillStyle = '#1c1424'; ctx.fillRect(x - 2, by - 1, 5, 9); ctx.fillStyle = '#ffe13c'; ctx.fillRect(x - 1, by, 3, 5); ctx.fillRect(x - 1, by + 6, 3, 1);
      } else if (it.t === 'k') {
        const k = it.k, x = Math.round(k.x - cx), y = Math.round(k.y - cy), sp = GT.spr.pickup(k.kind);
        const b = Math.round(Math.sin((k.t || 0) * 4) * 1.5);
        ctx.fillStyle = 'rgba(30,18,60,0.3)'; ctx.fillRect(x - 4, y, 8, 2);
        if (k.kind === 'gold') { ctx.fillStyle = 'rgba(255,230,120,' + (0.25 + 0.15 * Math.sin((k.t || 0) * 6)) + ')'; ctx.beginPath(); ctx.arc(x, y - 6 + b, 8, 0, 7); ctx.fill(); }
        ctx.drawImage(sp.img, x - sp.ox, y - sp.oy - 2 + b);
        if (k.kind === 'hoed') { ctx.fillStyle = 'rgba(255,225,60,' + (0.3 + 0.2 * Math.sin((k.t || 0) * 6)) + ')'; ctx.beginPath(); ctx.arc(x, y - 6 + b, 9, 0, 7); ctx.fill(); }
      }
    }

    // stroomdraden
    ctx.strokeStyle = '#231c2c'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const l of M.lines) {
      if ((l[0] < cx - 20 && l[2] < cx - 20) || (l[0] > cx + W + 20 && l[2] > cx + W + 20) || (l[1] > cy + H + 20 && l[3] > cy + H + 20) || (l[1] < cy - 80 && l[3] < cy - 80)) continue;
      const sag = Math.abs(l[0] - l[2]) > Math.abs(l[1] - l[3]) ? 5 : 3;
      ctx.moveTo(l[0] - cx, l[1] - cy);
      ctx.quadraticCurveTo((l[0] + l[2]) / 2 - cx, Math.max(l[1], l[3]) + sag - cy, l[2] - cx, l[3] - cy);
    }
    ctx.stroke();

    // kogels en deeltjes
    ctx.fillStyle = '#fff6b0';
    for (const b of S.bullets) { ctx.fillRect(Math.round(b.x - cx) - 1, Math.round(b.y - cy) - 1, 2, 2); ctx.fillStyle = 'rgba(255,230,120,0.5)'; ctx.fillRect(Math.round(b.x - b.vx * 0.02 - cx), Math.round(b.y - b.vy * 0.02 - cy), 2, 2); ctx.fillStyle = '#fff6b0'; }
    for (const q of S.parts) {
      ctx.globalAlpha = GT.clamp(q.life / q.max, 0, 1); ctx.fillStyle = q.col;
      const s = Math.max(1, Math.round(q.size * (q.g ? 1 + (1 - q.life / q.max) * 2 : 1)));
      ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), s, s);
    }
    ctx.globalAlpha = 1;
    for (const f of S.floats) { ctx.globalAlpha = GT.clamp(1.4 - f.t, 0, 1); text(ctx, f.text, Math.round(f.x - cx - GT.font.width(f.text) / 2), Math.round(f.y - (f.h || 0) - cy), f.col, 1); }
    ctx.globalAlpha = 1;

    // dag/nacht
    const c = tint(S.t);
    if (c[0] + c[1] + c[2] < 760) {
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    }
    if (night > 0.15) {
      ctx.globalCompositeOperation = 'lighter';
      glows.forEach((g) => { const gr = ctx.createRadialGradient(g[0] - cx, g[1] - cy, 1, g[0] - cx, g[1] - cy + 14, 36); gr.addColorStop(0, 'rgba(255,220,130,' + 0.4 * night + ')'); gr.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = gr; ctx.fillRect(g[0] - cx - 40, g[1] - cy - 40, 80, 90); });
      for (const cr of S.cars) {
        if (cr.wreck || cr.x < cx - 40 || cr.x > cx + W + 40 || cr.y < cy - 40 || cr.y > cy + H + 40) continue;
        if (!(cr.driver === 'player' || cr.driver === 'ai' || cr.driver === 'cop')) continue;
        const fx = cr.x + Math.cos(cr.ang) * 28 - cx, fy = cr.y + Math.sin(cr.ang) * 28 - cy;
        const gr = ctx.createRadialGradient(fx, fy, 1, fx, fy, 30); gr.addColorStop(0, 'rgba(255,240,170,' + 0.45 * night + ')'); gr.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gr; ctx.fillRect(fx - 32, fy - 32, 64, 64);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (S.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + Math.min(0.5, S.flash * 2) + ')'; ctx.fillRect(0, 0, W, H); }
    drawMini();
  };

  GT.drawMini = drawMini;
  GT.render = function () {
    if (GT.gfx3d) { GT.r3d.render(); drawMini(); } else GT.render2d();
  };

  /* landkaart linksonder: vectortekening in een vak van 64 eenheden, op de echte schermresolutie */
  const INKT = '#1c1424';
  function drawMini() {
    const M = S.M, P = GT.ppos(); if (!M || !P || !M.mini) return;
    if (!(miniT-- > 0)) { miniT = 60; const b = mini.clientWidth || 144, d = Math.max(128, Math.min(420, Math.round(b * Math.min(2, window.devicePixelRatio || 1)))); if (mini.width !== d) { mini.width = mini.height = d; } }
    const R = 16, tx = P.x / T, ty = P.y / T, sc = 64 / (R * 2), Z = mini.width / 64;
    const phi = GT.camYaw || 0, cph = Math.cos(phi), sph = Math.sin(phi), k = (phi || (GT.gfx3d && GT.r3d && GT.r3d.camMode === 'derde')) ? 1.5 : 1;   // gedraaid beeld: kaart meedraaien zodat 'omhoog' = schermboven
    const g = mctx, knip = Math.floor(S.time * 6) % 2; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.lineJoin = g.lineCap = 'round';
    g.fillStyle = '#4c7f3a'; g.fillRect(0, 0, 64, 64);
    g.save(); g.translate(32, 32); g.rotate(phi);
    const F = M.mini.schaal || 1; g.drawImage(M.mini, (tx - R * k) * F, (ty - R * k) * F, R * 2 * k * F, R * 2 * k * F, -32 * k, -32 * k, 64 * k, 64 * k);
    g.restore();
    // positie op de kaart (gedraaid)
    const mp = (x, y) => { const dx = (x / T - tx) * sc, dy = (y / T - ty) * sc; return [32 + dx * cph - dy * sph, 32 + dx * sph + dy * cph]; };
    const stip = (x, y, col, r) => { const q = mp(x, y); if (q[0] < 0 || q[1] < 0 || q[0] > 64 || q[1] > 64) return; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 0.9; g.strokeStyle = INKT; g.stroke(); };
    for (const e of S.peds) { if (e.dead) continue; if (e.kind === 'cop' || e.kind === 'me') stip(e.x, e.y, knip ? '#ff4040' : '#4080ff', 1.8); else if (e.hostile && e.mission) stip(e.x, e.y, '#ff4040', 1.5); }
    for (const k2 of S.pickups) if (k2.kind === 'tape') stip(k2.x, k2.y, Math.floor(S.time * 3) % 2 ? '#ff5aa8' : '#ffe13c', 1.7);
    for (const c of S.cars) if (c.ai && c.ai.mode === 'chase') stip(c.x, c.y, knip ? '#ff4040' : '#4080ff', 2.3);
    { if (S.mission && S.mission.pak && S.city === 'tilly') S.mission.pak.forEach((k) => { if (!k.op) stip(k.x, k.y, '#ffb23e', 1.8); }); }   // [NIEUW] drijvende pakketten
    { const q = GT.ufo.landkaart(); if (q) { if (q.in) q.L.forEach((k) => stip(k.x, k.y, '#4dff7a', 2.2)); else if (!q.u.bijHuis) stip(q.u.x, q.u.y, Math.floor(S.time * 2) % 2 ? '#5ff0ff' : '#ffffff', 2.2); } }   // [NIEUW] vliegende schotel en zijn landingsplekken
    const thuis = S.city === 'kets' && S.M.pois[S.M.C.home], bezet = [];   // [NIEUW] eigen huis: warm gekleurd huisje met een bed; wordt getekend zodra garage en opdracht hun plek hebben
    const gbx = S.M.pois.garagebox;   // vast garage-teken (blauw huisje met G), zodat je hem altijd terugvindt
    if (gbx) {
      const q = mp(gbx.x, gbx.y), y = GT.clamp(q[1], 5.5, 58.5); let x = GT.clamp(q[0], 5.5, 58.5); const t0 = GT.missions.target();
      if (t0) { const h = mp(t0.x, t0.y), hx = GT.clamp(h[0], 5, 59), hy = GT.clamp(h[1], 5, 59); if (Math.hypot(hx - x, hy - y) < 9) x = hx + (hx < 32 ? 9.5 : -9.5); }   // niet onder het opdrachtteken
      bezet.push([x, y]); g.beginPath(); g.moveTo(x - 3.6, y + 3.4); g.lineTo(x - 3.6, y - 1.6); g.lineTo(x, y - 4.4); g.lineTo(x + 3.6, y - 1.6); g.lineTo(x + 3.6, y + 3.4); g.closePath(); g.lineWidth = 1.9; g.strokeStyle = INKT; g.stroke(); g.fillStyle = '#7fb4ff'; g.fill();
      g.beginPath(); g.arc(x, y + 0.5, 1.6, -0.75, 0.1, true); g.lineTo(x + 0.2, y + 0.6); g.lineWidth = 0.95; g.stroke();
    }
    const tg = GT.missions.target();
    if (thuis) {
      if (tg) { const h = mp(tg.x, tg.y); bezet.push([GT.clamp(h[0], 5, 59), GT.clamp(h[1], 5, 59)]); }
      const q = mp(thuis.x, thuis.y), x0 = GT.clamp(q[0], 6, 58), y0 = GT.clamp(q[1], 6.5, 58); let x = x0, y = y0, bd = 1e9;   // dichtstbijzijnde vrije plek: nooit over de garage of de opdracht heen
      for (const o of [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10], [20, 0], [-20, 0], [0, 20], [0, -20], [10, 10], [-10, 10], [10, -10], [-10, -10]]) { const a = x0 + o[0], b = y0 + o[1], d = Math.hypot(o[0], o[1]); if (a < 6 || a > 58 || b < 6.5 || b > 58 || d >= bd || bezet.some((k3) => Math.hypot(k3[0] - a, k3[1] - b) < 9.4)) continue; bd = d; x = a; y = b; }
      const vorm = (P, col, rand) => { g.beginPath(); P.forEach((p) => g.lineTo(x + p[0], y + p[1])); g.closePath(); if (rand) { g.lineWidth = rand; g.strokeStyle = INKT; g.stroke(); } g.fillStyle = col; g.fill(); }, dak = [[-5.2, -0.6], [0, -5], [5.2, -0.6]], muur = [[-4, -0.8], [4, -0.8], [4, 4.2], [-4, 4.2]];
      vorm(muur, '#fff0c9', 1.9); vorm(dak, '#ff6a3a', 1.9);
      vorm([[-2.9, 0.2], [-2.1, 0.2], [-2.1, 3.6], [-2.9, 3.6]], INKT); vorm([[2.1, 1.7], [2.9, 1.7], [2.9, 3.6], [2.1, 3.6]], INKT); vorm([[-2.1, 1.7], [2.1, 1.7], [2.1, 2.9], [-2.1, 2.9]], '#ff6a3a'); vorm([[-2.1, 0.9], [-0.5, 0.9], [-0.5, 1.8], [-2.1, 1.8]], INKT);   // bed
    }
    for (const q0 of [GT.optreden.gever(), GT.vaart.gever()]) if (q0) {   // [NIEUW] losse klussen in Tilly: rond teken met microfoon (Roadie Rinus) of anker (Natte Nico); blijft aan de rand staan tot de klus gedaan is
      if (tg && !bezet.tg) { const h = mp(tg.x, tg.y); bezet.push([GT.clamp(h[0], 5, 59), GT.clamp(h[1], 5, 59)]); bezet.tg = 1; }
      const q = mp(q0.x, q0.y), x0 = GT.clamp(q[0], 6, 58), y0 = GT.clamp(q[1], 6, 58); let x = x0, y = y0, bd = 1e9;
      for (const o of [[0, 0], [10.5, 0], [-10.5, 0], [0, 10.5], [0, -10.5], [21, 0], [-21, 0], [0, 21], [0, -21]]) { const a = x0 + o[0], b = y0 + o[1], d = Math.hypot(o[0], o[1]); if (a < 6 || a > 58 || b < 6 || b > 58 || d >= bd || bezet.some((k3) => Math.hypot(k3[0] - a, k3[1] - b) < 9.8)) continue; bd = d; x = a; y = b; }
      const mic = q0.id === 'rinus', wit = '#ffffff'; bezet.push([x, y]); g.beginPath(); g.arc(x, y, 4.8, 0, 7); g.lineWidth = 1.9; g.strokeStyle = INKT; g.stroke(); g.fillStyle = mic ? '#ff3f9a' : '#0f9fc4'; g.fill(); g.strokeStyle = g.fillStyle = wit; g.lineWidth = 1.3;
      if (mic) { g.beginPath(); g.moveTo(x + 0.6, y - 0.4); g.lineTo(x - 2.5, y + 2.9); g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(x + 1.3, y - 1.3, 1.95, 0, 7); g.fill(); }
      else { g.beginPath(); g.arc(x, y - 2.5, 0.85, 0, 7); g.lineWidth = 0.8; g.stroke(); g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y - 1.6); g.lineTo(x, y + 3); g.moveTo(x - 1.6, y - 0.5); g.lineTo(x + 1.6, y - 0.5); g.stroke(); g.beginPath(); g.arc(x, y + 0.2, 2.8, 0.25, Math.PI - 0.25); g.stroke(); }
    }
    if (tg) {   // opdracht: ster met inktrand; buiten beeld een pijlpunt aan de rand
      const q = mp(tg.x, tg.y), x = GT.clamp(q[0], 5, 59), y = GT.clamp(q[1], 5, 59), uit = x !== q[0] || y !== q[1], r = 4.2 + 0.5 * Math.sin(S.time * 5), a0 = uit ? Math.atan2(q[1] - y, q[0] - x) : -Math.PI / 2;
      g.beginPath(); if (uit) { for (const p of [[0, 4.6], [2.4, 3.6], [-2.4, 3.6]]) g.lineTo(x + Math.cos(a0 + p[0]) * p[1], y + Math.sin(a0 + p[0]) * p[1]); } else for (let i = 0; i < 10; i++) { const a = a0 + i * Math.PI / 5, d = i % 2 ? r * 0.48 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      g.closePath(); g.lineWidth = 2; g.strokeStyle = INKT; g.stroke(); g.fillStyle = tg.kind === 'enemy' ? '#ff4040' : '#ffe13c'; g.fill();
    }
    // speler als pijl
    g.save(); g.translate(32, 32); g.rotate((S.p.car ? S.p.car.ang : Math.atan2(S.p.fy, S.p.fx)) + phi);
    g.beginPath(); g.moveTo(5, 0); g.lineTo(-3.4, -3.5); g.lineTo(-1.6, 0); g.lineTo(-3.4, 3.5); g.closePath(); g.lineWidth = 2.2; g.strokeStyle = INKT; g.stroke(); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.moveTo(5, 0); g.lineTo(-1.6, 0); g.lineTo(-3.4, 3.5); g.closePath(); g.fillStyle = '#c9c2dc'; g.fill(); g.restore();
    // noorden op de rand, meedraaiend
    const nl = nEl || (nEl = document.getElementById('nlabel')); if (nl) { nl.style.left = (50 + 43 * sph) + '%'; nl.style.top = (50 - 43 * cph) + '%'; }
  }
})();
