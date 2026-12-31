/* GTArge - poort bij de oude fabriek (moet kapot voordat je bij de Droomkever kunt) en de natte handdoek. Haakt in op extras.js en game.js. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, X = GT.extras, A = GT.audio;

  /* ---------- houten poort: M.poort = { x, z, w, hp, cel } (zie city_tilly.js). Slaan, schieten, rammen of opblazen; blijft open tot het spel opnieuw geladen wordt ---------- */
  const splinters = (P, n, v) => { for (let i = 0; i < n; i++) GT.puff(P.x + (Math.random() - 0.5) * P.w * 0.8, P.z - Math.random() * 12, ['#a5673a', '#c08a50', '#ff8ad8'][i % 3], 1, v, 0.7, 1.4, 1); };
  X.poortKlap = function (x, y, dmg, r) {
    const P = S.M && S.M.poort; if (!P || P.open || !(dmg > 0)) return false;
    if (Math.abs(x - P.x) > P.w / 2 + r || Math.abs(y - P.z) > 4 + r || S.time - (P.t || -9) < 0.12) return false;
    P.t = S.time; P.hp -= dmg; A.sfx('trap', { x: P.x, y: P.z }); splinters(P, 5, 40);
    if (P.hp <= 0) {
      P.open = true; P.cel.forEach((i) => { S.M.raster[i] = 0; });
      A.sfx('crash', { x: P.x, y: P.z, i: 0.8 }); splinters(P, 26, 85); S.shake = Math.max(S.shake || 0, 5);
    }
    const w = GT.r3d && GT.r3d.world; if (w && w.rebuildPoort && P.open) w.rebuildPoort(); return true;
  };

  /* ---------- natte handdoek: de tik zelf (het klappen van de punt klinkt ook als je mist) ---------- */
  X.zwiep = function (x, y, raak) {
    A.sfx('zweep', { x, y }); GT.puff(x, y, '#ffffff', 4, 45, 0.22, 1);
    if (!S.water) S.water = []; const p = S.p;
    for (let i = 0; i < 12; i++) S.water.push({ x: x + (Math.random() - 0.5) * 2, y: y + 5 + (Math.random() - 0.5) * 2, h: 7 + Math.random() * 2, vx: p.fx * 30 + (Math.random() - 0.5) * 60, vy: p.fy * 30 + (Math.random() - 0.5) * 60, vh: 15 + Math.random() * 45, s: 0.35 + Math.random() * 0.3, w: 0 });
    if (raak && Math.random() < 0.3) GT.bark(raak, GT.pick(GT.TXT.handdoek), 2.4);
  };
})();
