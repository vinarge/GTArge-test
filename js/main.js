/* GTArge - opstarten en hoofdlus */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S;
  function isTouch() {
    return (window.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in window || navigator.maxTouchPoints > 0 || /[?&]touch=1/.test(location.search);
  }
  let last = performance.now();
  GT.herteken = 0; let maat = ''; const opnieuw = () => { GT.herteken = 1.2; };
  function frame(ts) {
    requestAnimationFrame(frame);
    { const m = innerWidth + 'x' + innerHeight + '@' + (window.devicePixelRatio || 1); if (m !== maat) { if (maat) { GT.resize(); GT.fitPix && GT.fitPix(); opnieuw(); } maat = m; } }   // sommige telefoons melden de juiste maat pas later, of helemaal niet
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (GT.feel && GT.feel.wacht(dt)) { GT.render(); return; }   // hitstop: beeld staat heel even stil, ingedrukte knoppen blijven bewaard
    if (GT.snooker && GT.snooker.bezig) { /* pooltafel over het hele scherm: de wereld staat stil en wordt niet getekend */ }
    else if (S.p && S.state !== 'title' && S.state !== 'paused') { GT.update(dt); if (GT.feel) GT.feel.tik(dt); GT.render(); }
    // stilstaand menu (pauze): normaal wordt er niets getekend, maar een browser gooit het beeld weg zodra het scherm van maat wisselt (volledig scherm, draaien, terug uit een andere app).
    // Dan bleef alleen de donkergroene achtergrond over. Daarom: zolang dat net gebeurd is een paar beelden opnieuw tekenen
    else if (S.p && S.state === 'paused' && GT.herteken > 0) { GT.herteken -= dt; GT.render(); }
    else if (S.p && S.state === 'title' && GT.gfx3d && document.body.classList.contains('t3d')) { GT.attract(dt); GT.r3d.renderTitle(dt); }
    GT.ui.tick(dt);
  }
  window.addEventListener('load', () => {
    if (isTouch()) document.body.classList.add('touch');
    window.addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
    GT.initRender(GT.$('game'), GT.$('mini'));
    GT.initGfx();
    GT.initTouch();
    GT.ui.init();
    // geluid op het titelscherm: de geluidsmotor wordt meteen opgebouwd; browsers laten pas geluid toe na een eerste tik/toets, dus die wordt hier opgevangen
    // (Chrome speelt het soms al zonder tik af als je de site vaker gebruikt). Zolang het geluid nog niet loopt, staat er een klein hintje.
    (function () {
      const A = GT.audio, hint = GT.$('soundHint');
      const running = () => A.ctx && A.ctx.state === 'running';
      const sync = () => { if (hint) hint.classList.toggle('hidden', running() || A.muted || S.state !== 'title'); };
      try { A.init(); } catch (e) { /* */ }
      const wake = () => { try { A.init(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); } catch (e) { /* */ } setTimeout(sync, 120); };
      ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) => window.addEventListener(ev, wake, { capture: true, passive: true }));
      if (A.ctx) A.ctx.onstatechange = sync;
      setInterval(sync, 600); sync();
    })();
    // pixel-art plaatjes (titel, logo) altijd op een heel aantal keer vergroten, zodat de pixels egaal blijven
    GT.fitPix = () => document.querySelectorAll('img.pix[data-pixw]').forEach((im) => {
      const nw = im.naturalWidth || +im.getAttribute('width'), nh = im.naturalHeight || +im.getAttribute('height');
      const dp = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(dp * Math.min(innerWidth * +im.dataset.pixw / nw, innerHeight * +im.dataset.pixh / nh))) / dp;   // heel aantal echte schermpixels, dus ook scherp op telefoons
      im.style.width = nw * k + 'px'; im.style.height = nh * k + 'px';
    });
    document.querySelectorAll('img.pix').forEach((im) => im.addEventListener('load', GT.fitPix));
    GT.fitPix();
    window.addEventListener('resize', () => { GT.resize(); GT.fitPix(); });
    window.addEventListener('orientationchange', () => setTimeout(() => { GT.resize(); GT.fitPix(); }, 200));
    ['fullscreenchange', 'visibilitychange'].forEach((n) => document.addEventListener(n, opnieuw)); ['focus', 'pageshow', 'resize', 'orientationchange'].forEach((n) => window.addEventListener(n, opnieuw));
    document.addEventListener('visibilitychange', () => { if (document.hidden && S.state === 'play') GT.input.tap('pause'); });
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    if (!window.GT_OPSLAG && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    requestAnimationFrame(frame);
    window.GTDEBUG = { S, GT };
  });
})();
