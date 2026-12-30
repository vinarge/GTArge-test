/* GTArge - de Arge.-winkel: shirts met het echte logo, en Modelle Marloes in cel-shaded tekenfilmstijl (alles op canvas, geen losse plaatjes). */
(function () {
  'use strict';
  const GT = window.GT, INK = '#17111f', PI = Math.PI;
  const kl = (h, k) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
  let logoC = null;
  function logo() { if (logoC) return logoC; const L = GT.ARGE_LOGO, c = document.createElement('canvas'); c.width = L.w * 4; c.height = L.h * 4; const g = c.getContext('2d'); g.fillStyle = '#0c0c10'; GT.argeMask(L.w, L.h, 0.38).forEach((r, y) => { for (let x = 0; x < L.w; x++) if (r[x] === '#') g.fillRect(x * 4, y * 4, 4, 4); }); return (logoC = c); }
  const doek = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* shirt in een vak van 200 x 200: P = omtrek, daarna schaduwvlakken binnen dezelfde vorm, dan het logo als opdruk */
  function omtrek(g) {
    g.beginPath(); g.moveTo(70, 26); g.quadraticCurveTo(100, 46, 130, 26); g.lineTo(152, 34); g.quadraticCurveTo(162, 38, 167, 48); g.lineTo(188, 86); g.lineTo(160, 101); g.lineTo(149, 82);
    g.quadraticCurveTo(147, 130, 152, 182); g.quadraticCurveTo(100, 192, 48, 182); g.quadraticCurveTo(53, 130, 51, 82); g.lineTo(40, 101); g.lineTo(12, 86); g.lineTo(33, 48); g.quadraticCurveTo(38, 38, 48, 34); g.closePath();
  }
  function shirt(g, col, lijn) {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; omtrek(g); g.fillStyle = col; g.fill(); g.save(); omtrek(g); g.clip();
    g.fillStyle = kl(col, 0.8); g.beginPath(); g.moveTo(152, 82); g.quadraticCurveTo(126, 130, 140, 196); g.lineTo(200, 196); g.lineTo(200, 60); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(40, 176); g.quadraticCurveTo(100, 172, 160, 168); g.lineTo(160, 200); g.lineTo(40, 200); g.fill(); g.beginPath(); g.moveTo(12, 86); g.lineTo(40, 101); g.lineTo(51, 82); g.lineTo(46, 74); g.lineTo(36, 88); g.lineTo(16, 78); g.fill();
    g.fillStyle = kl(col, 1.45); g.beginPath(); g.moveTo(44, 44); g.quadraticCurveTo(58, 34, 66, 36); g.quadraticCurveTo(52, 46, 46, 62); g.fill();
    g.strokeStyle = kl(col, 0.68); g.lineWidth = 2.4; [[[60, 120], [66, 148], [62, 170]], [[136, 118], [128, 142], [131, 166]], [[52, 82], [58, 90], [60, 100]]].forEach((q) => { g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke(); });
    g.setLineDash([4, 3]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(46, 175); g.quadraticCurveTo(100, 185, 154, 175); g.stroke(); g.setLineDash([]); g.restore();
    const L = logo(), w = 76, h = w * L.height / L.width; g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high'; g.save(); g.globalAlpha = 0.93; g.drawImage(L, 101 - w / 2, 68, w, h); g.restore();
    g.fillStyle = kl(col, 0.55); g.beginPath(); g.moveTo(70, 26); g.quadraticCurveTo(100, 46, 130, 26); g.quadraticCurveTo(100, 34, 70, 26); g.fill();
    g.strokeStyle = INK; g.lineWidth = lijn || 5; omtrek(g); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(63, 30); g.quadraticCurveTo(100, 55, 137, 30); g.stroke(); g.beginPath(); g.moveTo(51, 82); g.lineTo(47, 62); g.moveTo(149, 82); g.lineTo(153, 62); g.stroke(); g.restore();
  }

  /* Marloes in een vak van 240 x 240: gebakken in de zonnebank, haar tot het plafond, luipaardjas over haar Arge.-shirt, peuk erbij */
  function marloes(g) {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const vul = (c, fn, lw) => { g.beginPath(); fn(); g.fillStyle = c; g.fill(); if (lw !== 0) { g.strokeStyle = INK; g.lineWidth = lw || 4; g.stroke(); } };
    const ov = (x, y, a, b, r) => g.ellipse(x, y, a, b, r || 0, 0, 2 * PI), lijn = (c, w, fn) => { g.beginPath(); fn(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    const huid = '#e08a4a', hs = '#bf6a34', haar = '#4a2c1c', hh = '#7a4c2c';
    g.fillStyle = '#ff7ab8'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#ff94c8'; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; g.beginPath(); g.moveTo(120, 110); g.arc(120, 110, 230, a, a + PI / 14); g.fill(); }
    // haar: suikerspin met papillotten
    vul(haar, () => { g.moveTo(58, 150); g.bezierCurveTo(18, 120, 34, 78, 52, 62); g.bezierCurveTo(48, 20, 92, -8, 128, 8); g.bezierCurveTo(176, -2, 200, 34, 188, 64); g.bezierCurveTo(212, 88, 210, 130, 180, 152); g.closePath(); }, 5);
    lijn(hh, 5, () => { g.moveTo(62, 66); g.bezierCurveTo(70, 34, 100, 22, 118, 22); g.moveTo(50, 104); g.bezierCurveTo(48, 90, 56, 80, 62, 76); g.moveTo(140, 20); g.bezierCurveTo(168, 24, 176, 44, 174, 58); g.moveTo(190, 92); g.bezierCurveTo(196, 108, 190, 126, 182, 134); });
    [[80, 38, -0.5, '#5fd0c0'], [120, 24, 0, '#ffd23f'], [160, 38, 0.5, '#5fd0c0']].forEach((q) => { g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); vul(q[3], () => g.roundRect ? g.roundRect(-17, -9, 34, 18, 7) : g.rect(-17, -9, 34, 18), 3.4); lijn(INK, 2, () => { for (let x = -9; x <= 9; x += 6) { g.moveTo(x, -8); g.lineTo(x, 8); } }); g.restore(); });
    // nek, shirt, jas
    vul(hs, () => { g.moveTo(98, 150); g.lineTo(96, 196); g.lineTo(146, 196); g.lineTo(144, 150); }, 4);
    vul('#f4f2ef', () => { g.moveTo(62, 244); g.lineTo(70, 194); g.quadraticCurveTo(92, 184, 98, 184); g.quadraticCurveTo(121, 206, 144, 184); g.quadraticCurveTo(160, 186, 174, 194); g.lineTo(182, 244); }, 4); { const L = logo(); g.drawImage(L, 88, 203, 66, 66 * L.height / L.width); }
    vul('#c8342a', () => { ov(150, 232, 6, 4, 0.4); }, 0); vul('#e8b830', () => { ov(94, 234, 4, 5.5, 0.2); }, 0);
    for (const s of [-1, 1]) { const X = (x) => 120 + s * x; vul('#e8a83c', () => { g.moveTo(X(38), 184); g.quadraticCurveTo(X(66), 172, X(88), 190); g.quadraticCurveTo(X(108), 206, X(112), 246); g.lineTo(X(46), 246); g.quadraticCurveTo(X(52), 212, X(38), 184); }, 4.4); g.fillStyle = '#4a2a18'; [[62, 196], [82, 204], [70, 216], [92, 222], [60, 232], [80, 238], [98, 240]].forEach((p, i) => { g.beginPath(); ov(X(p[0]), p[1], 5.4, 3.8, i); g.fill(); g.fillStyle = '#e8a83c'; g.beginPath(); ov(X(p[0] + 1), p[1], 2, 1.4, i); g.fill(); g.fillStyle = '#4a2a18'; }); vul('#f3e3c0', () => { g.moveTo(X(36), 180); g.quadraticCurveTo(X(54), 176, X(60), 188); g.quadraticCurveTo(X(60), 214, X(52), 244); g.quadraticCurveTo(X(38), 236, X(42), 214); g.quadraticCurveTo(X(34), 200, X(36), 180); }, 3.6); }
    // gezicht
    vul(huid, () => { g.moveTo(74, 92); g.bezierCurveTo(74, 52, 168, 52, 168, 92); g.bezierCurveTo(172, 128, 158, 174, 121, 178); g.bezierCurveTo(82, 174, 70, 128, 74, 92); }, 5);
    g.fillStyle = hs; g.beginPath(); g.moveTo(152, 76); g.bezierCurveTo(152, 120, 150, 152, 118, 175); g.bezierCurveTo(156, 172, 170, 128, 166, 92); g.fill();
    vul('#f7d2b0', () => ov(97, 106, 25, 17, -0.05), 0); vul('#f7d2b0', () => ov(146, 106, 25, 17, 0.05), 0);   // witte randen van het zonnebankbrilletje
    g.fillStyle = '#e2447c'; g.globalAlpha = 0.65; g.beginPath(); ov(86, 136, 11, 7); g.fill(); g.beginPath(); ov(156, 136, 11, 7); g.fill(); g.globalAlpha = 1;
    // ogen: half dicht, elk een andere kant op, veel te veel blauw
    [[98, 106, -4, 1], [145, 105, 5, 3]].forEach((e, i) => { vul('#fffdf4', () => ov(e[0], e[1], 17, 13), 3.6); g.fillStyle = INK; g.beginPath(); ov(e[0] + e[2], e[1] + e[3], 4.4, 5); g.fill(); vul('#4fb8e8', () => { g.ellipse(e[0], e[1], 17, 13, 0, PI + 0.05, -0.05); g.quadraticCurveTo(e[0], e[1] + (i ? 4 : 0), e[0] - 17, e[1] - 1); }, 3.6); lijn(INK, 3.4, () => { for (let k = 0; k < 4; k++) { const a = PI + 0.25 + k * (PI - 0.5) / 3; g.moveTo(e[0] + Math.cos(a) * 17, e[1] + Math.sin(a) * 13); g.lineTo(e[0] + Math.cos(a) * 26, e[1] + Math.sin(a) * 23 - 2); } }); });
    lijn('#2a160e', 5, () => { g.moveTo(80, 76); g.quadraticCurveTo(96, 62, 112, 74); g.moveTo(132, 70); g.quadraticCurveTo(148, 56, 162, 74); });
    // neus, snorretje, mond met lippenstift die nooit een spiegel zag
    vul(huid, () => { g.moveTo(114, 104); g.quadraticCurveTo(104, 132, 110, 136); g.quadraticCurveTo(122, 146, 134, 135); g.quadraticCurveTo(136, 126, 128, 106); }, 0); lijn(INK, 3.6, () => { g.moveTo(112, 112); g.quadraticCurveTo(102, 134, 111, 137); g.quadraticCurveTo(122, 145, 133, 136); });
    lijn('#5a3420', 1.8, () => { for (let k = -4; k <= 4; k++) { if (!k) continue; g.moveTo(121 + k * 4.4, 142 + Math.abs(k) * 0.4); g.lineTo(121 + k * 5.2, 146 + Math.abs(k) * 0.5); } });
    vul('#e8245a', () => { g.moveTo(92, 152); g.quadraticCurveTo(108, 142, 121, 149); g.quadraticCurveTo(136, 141, 156, 149); g.quadraticCurveTo(146, 172, 122, 172); g.quadraticCurveTo(100, 171, 92, 152); }, 3.8); vul('#5a1022', () => { g.moveTo(100, 154); g.quadraticCurveTo(122, 150, 147, 153); g.quadraticCurveTo(138, 165, 122, 165); g.quadraticCurveTo(107, 164, 100, 154); }, 2.4);
    g.fillStyle = '#fff6d8'; g.fillRect(106, 153, 8, 5.4); g.fillRect(116, 152.4, 8, 6); g.fillRect(134, 152.6, 6, 4.6); g.fillStyle = '#ffc928'; g.fillRect(125.4, 152.4, 7.4, 6);
    g.fillStyle = '#e8245a'; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(152, 150); g.lineTo(166, 142); g.lineTo(156, 157); g.fill(); g.globalAlpha = 1;
    vul('#3a1c14', () => ov(160, 126, 2.6, 2.6), 0); lijn('#3a1c14', 1.3, () => { g.moveTo(161, 125); g.quadraticCurveTo(165, 118, 169, 120); });   // moedervlek met haar
    // peuk en rook
    g.save(); g.translate(144, 160); g.rotate(0.28); vul('#fffaf0', () => g.rect(0, -3, 30, 6), 2.6); vul('#e8a040', () => g.rect(0, -3, 9, 6), 2.2); vul('#ff5a2a', () => g.rect(30, -3, 5, 6), 2.2); g.restore(); lijn('rgba(255,255,255,.75)', 4, () => { g.moveTo(180, 164); g.bezierCurveTo(196, 150, 178, 138, 194, 124); g.bezierCurveTo(206, 112, 194, 104, 202, 92); });
    // creolen
    for (const x of [70, 172]) { lijn(INK, 8, () => ov(x, 156, 11, 15)); lijn('#ffce3a', 4.4, () => ov(x, 156, 11, 15)); }
    g.restore();
  }

  let et = null, nu = null, marl = null;
  const W = (GT.argeWinkel = {
    shirt, marloes,
    /* Marloes op de plek van het portret */
    balie(c) { if (!marl) { marl = doek(480, 480); const g = marl.getContext('2d'); g.scale(2, 2); marloes(g); } c.width = c.height = 480; c.getContext('2d').drawImage(marl, 0, 0); },
    /* het grote voorbeeld naast de lijst */
    etalage() { if (!et) { et = document.createElement('div'); et.id = 'argeEtalage'; et.appendChild(doek(480, 440)); } return et; },
    toon(o) {
      if (!et || !o) return; nu = o; const g = et.firstChild.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 480, 440);
      g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [[INK, 15], ['#d9b27a', 8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(240, 62); g.lineTo(240, 46); g.arc(228, 40, 13, 0.4, -PI * 0.9, true); g.stroke(); g.beginPath(); g.moveTo(240, 62); g.lineTo(166, 92); g.lineTo(314, 92); g.closePath(); g.stroke(); }
      g.translate(40, 36); g.scale(2, 2); shirt(g, o.shirt, 4.4);
    },
    /* elk knopje krijgt zijn eigen shirtje; aanwijzen of aantippen zet het in het grote voorbeeld */
    kaartje(b, it) { const o = GT.OUTFITS.find((q) => q.shop === 'arge' && q.shirt === it.sw), c = doek(120, 120), g = c.getContext('2d'); g.scale(0.6, 0.6); shirt(g, it.sw, 6); b.classList.add('shirt'); b.insertBefore(c, b.firstChild); const f = () => { if (nu !== o) W.toon(o); }; b.addEventListener('pointerenter', f); b.addEventListener('focus', f); b.addEventListener('pointerdown', f); },
  });
})();
