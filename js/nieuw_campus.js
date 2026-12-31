/* GTArge - de campus van Eindje: wie er rondlopen (studenten en geleerden) en wat ze roepen. Alle teksten hieronder zijn [NIEUW]. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, T = 16, pick = GT.pick;
  GT.TXT.student = ['Achtste jaar. Ik begin het gebouw te vinden.', 'Mijn scriptie gaat over waarom mijn scriptie niet af is.', 'Ik heb een tien voor aanwezigheid. Ik was er niet.', 'Veertigduizend euro schuld. Maar wel een kwastje.', 'Die hoed mag pas af als ik een baan heb. Ik douche ermee.', 'Negenhonderd bladzijden. Ik gebruik hem tegen de wind.', 'Mijn laptop is leeg. Ik ook.', 'Ik studeer rechten. Voor als jij klaar bent.'];
  GT.TXT.geleerde = ['Ik heb bewezen dat de maandag bestaat. Niemand was blij.', 'Volgens mijn berekening sta jij hier niet. Rot op.', 'Veertig jaar onderzoek naar de reet van de mier. Hij is klein.', 'Ik ben professor in iets. Vraag niet door.', 'Die schotel? Daar hadden we een werkgroep voor. Die is opgestegen.', 'Mijn vrouw zei: ik of de wetenschap. Ik mis haar. Statistisch gezien.', 'Ik heb de Nobelprijs bijna gewonnen. Ik stond er vlakbij.'];

  const kwast = ['#ffce3a', '#e2261a', '#3a8ad8', '#f6f1e4', '#3ac08a', '#ff6aa8'];
  function studentLook() {
    const l = GT.randomLook(); l.acc = l.acc.filter((a) => a === 'glasses' || a === 'stache' || a === 'beard').concat('baret');
    if (l.style === 'beanie' || l.style === 'hood') l.style = 'short'; l.kwast = pick(kwast); l.vast = pick(['boeken', 'boeken', 'laptop']); if (Math.random() < 0.3) { l.acc.push('toga'); l.shirt = '#26222e'; l.long = true; } return l;
  }
  function geleerdeLook() {
    const l = GT.randomLook(), lab = Math.random() < 0.4; l.acc = ['glasses']; l.hair = pick(['#e8e6e0', '#c9c6c0', '#a8a4a0']); l.long = true; l.vast = pick(['boeken', 'boeken', 'laptop']);
    if (!l.fem) { const r = Math.random(); if (r < 0.4) l.acc.push('beard'); else if (r < 0.7) { l.acc.push('stache'); l.stype = 'walrus'; } }
    if (lab) { l.acc.push('labjas'); l.shirt = '#f2f1ec'; l.style = 'wild'; } else { l.acc.push('toga', 'bef', 'baret'); l.shirt = '#1f1c28'; l.kwast = '#ffce3a'; if (l.style === 'beanie' || l.style === 'hood') l.style = 'short'; }
    return l;
  }
  const oud = GT.fillPopulation;
  GT.fillPopulation = function (initial) {
    const M = S.M, C = M && M.campus;
    if (C) {
      const p = S.p.car || S.p, view = Math.max(GT.view.w, GT.view.h) * 0.6, L = S.peds.filter((e) => e.campus && !e.dead);
      if (Math.hypot(p.x - C.x, p.y - C.y) < 520) {
        let st = 6 - L.filter((e) => e.campus === 1).length, gl = 3 - L.filter((e) => e.campus === 2).length;
        for (let i = 0; i < 60 && (st > 0 || gl > 0); i++) {
          const x = C.x0 + Math.random() * (C.x1 - C.x0), y = C.y0 + Math.random() * (C.y1 - C.y0), d = Math.hypot(x - p.x, y - p.y);
          if (M.hit(x, y) || M.road(x, y) < 6 || d < (initial ? 30 : view + 10) || S.peds.some((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 14)) continue;
          const g = gl > 0 && (st <= 0 || Math.random() < 0.4), e = GT.spawnPed('civ', x, y, { look: g ? geleerdeLook() : studentLook() }); e.campus = g ? 2 : 1; if (g) { e.spd = 15; gl--; } else st--;
        }
      }
      for (const e of L) if (e.state === 'walk' && (e.x < C.x0 || e.x > C.x1 || e.y < C.y0 || e.y > C.y1)) { const a = Math.atan2(C.y - e.y, C.x - e.x); e.vx = Math.cos(a); e.vy = Math.sin(a); e.t = 3; }   // ze blijven op het terrein
      const q = L.filter((e) => (e.state === 'walk' || e.state === 'idle') && !e.bark && Math.hypot(e.x - p.x, e.y - p.y) < 110);
      if (q.length && !L.some((e) => e.bark) && Math.random() < 0.3) { const e = pick(q); GT.bark(e, pick(e.campus === 2 ? GT.TXT.geleerde : GT.TXT.student), 3.2); }
    }
    return oud(initial);
  };
})();
