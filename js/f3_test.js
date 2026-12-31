/* GTArge - testpaneeltje voor F3 (alleen in de testversie, gaat er bij de eindversie uit): camera, tijd, politie, plekken en meting. Het spel zelf draait gewoon. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, R = GT.r3d;
  window.addEventListener('load', () => setTimeout(() => {
    const TXT = { kop: 'F4C-TEST', cam: 'Camera', tijd: 'Tijd', plek: 'Ga naar', stad: 'Stad', info: 'Meting' };   // [NIEUW, alleen in de testversie]
    const el = document.createElement('div'); el.id = 'f1'; el.innerHTML = '<b>' + TXT.kop + '</b><button data-k="cam"></button><button data-k="tijd"></button><button data-k="plek"></button><button data-k="stad"></button><button data-k="info"></button><span></span>'; document.getElementById('stage').appendChild(el);
    const CAM = [['recht', 'recht'], ['schuin', 'schuin'], ['derde', 'derde persoon']], TD = [[14, 'middag'], [18.6, 'avond'], [23, 'nacht'], [null, 'loopt']], bt = (k) => el.querySelector('[data-k=' + k + ']'), out = el.querySelector('span'); let ti = 3, inf = false, pi = -1;
    const PL = ['home', 'frietkot', 'smitje', 'bios', 'station', 'casino', 'arge', 'gym', 'police', 'park', 'zand', 'crackschuur', 'kleren', 'gerrie', 'theater', 'plein', 'kade', 'hover', 'kapper', 'fabriek', 'hospital', 'wapens', 'spray', 'garagebox', 'stadion', 'gemeentehuis', 'club', 'campus', 'coffeeshop', 'overgeefluik', 'stoeptegel', 'nattebroek', 'raam1', 'raam2', 'raam3'], STEDEN = ['kets', 'tilly', 'eindje'];
    const lab = () => { el.style.display = S.state === 'title' ? 'none' : ''; bt('cam').textContent = TXT.cam + ': ' + CAM.find((c) => c[0] === R.camMode)[1]; bt('tijd').textContent = TXT.tijd + ': ' + TD[ti][1]; bt('plek').textContent = TXT.plek + ' \u203a'; bt('stad').textContent = TXT.stad + ': ' + ((GT.CITIES[S.city] || {}).name || ''); bt('info').textContent = TXT.info; out.style.display = inf ? '' : 'none'; };
    el.addEventListener('click', (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; e.target.blur(); if (k === 'cam') { const i = CAM.findIndex((c) => c[0] === R.camMode); R.setCam(CAM[(i + 1) % 3][0]); } if (k === 'tijd') { ti = (ti + 1) % 4; if (TD[ti][0] != null) S.t = TD[ti][0]; } if (k === 'info') inf = !inf;
      if (k === 'stad' && S.p && !S.p.car && S.state === 'play' && !S.mission) { S.unlocked.tilly = S.unlocked.eindje = true; pi = -1; GT.travel(STEDEN[(STEDEN.indexOf(S.city) + 1) % STEDEN.length], 'train'); }   // alleen in de testversie: zonder missies naar Tilly
      if (k === 'plek' && S.p && !S.p.car && S.state === 'play') { const L = PL.filter((q) => S.M.pois[q]); pi = (pi + 1) % L.length; const q = S.M.pois[L[pi]]; S.p.x = q.x; S.p.y = q.y + 5; S.cam.x = q.x - GT.view.w / 2; S.cam.y = q.y - GT.view.h / 2; GT.fillPopulation(true); } lab(); });
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyC') bt('cam').click(); if (e.code === 'KeyN') bt('tijd').click(); });
    setInterval(() => { if (TD[ti][0] != null) S.t = TD[ti][0]; lab(); if (inf) { const q = R.stats(), i = R.renderer().info.render; out.textContent = Math.round(q.fps) + ' fps | ' + i.calls + ' draw calls | ' + Math.round(i.triangles / 1000) + 'k driehoeken | ' + q.px + ' (' + q.scherp + '%) | afgeschaald: ' + q.stap + (q.traag ? ' | spaarstand' : '') + ' | ' + q.kaart; } }, 500); lab();
  }, 0));
})();
