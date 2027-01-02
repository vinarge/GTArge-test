/* GTArge - [NIEUW] Uitreisverklaring: niemand verlaat De Kets met openstaande klusjes. Elke verhaalmissie in De Kets levert een stempel op;
   is de kaart vol, dan stuurt de conducteur je naar Tilly (missie 'Tilly Roept') en gaan het station en de snelweg open.
   De kaart leest gewoon af hoe ver je in het verhaal bent (S.mIdx), dus er staat niets extra's in het savegame. Een save waarin Tilly al open is, blijft open. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, A = GT.audio;
  const TX = {
    kop: 'Uitreisverklaring', sub: 'Niemand verlaat De Kets met openstaande klusjes. Vier stempels, dan mag je naar Tilly.',
    voet: 'Afgegeven door de gemeente. De gemeente is op vakantie.', vol: 'Kaart vol. Meld je bij de conducteur op het station.',
    winkel: 'Naar Tilly? Eerst je Uitreisverklaring', loket: 'Zonder volle stempelkaart geen Tilly. Regels zijn regels. Ik heb ze niet gelezen.',
  };
  const KAART = [['m1', 'Gekke Ahmet', 'SAUS', '#c8402a'], ['m2', 'Gerrie', 'NIKS GEZIEN', '#2f6ad8'], ['m3', 'Mama', 'JAS MEE', '#c02a7a'], ['m3b', 'Gerrie, alweer', 'ROT OP', '#2f6ad8']];
  const U = (GT.uitreis = { TX }), nr = (id) => GT.MISSIONS.findIndex((m) => m.id === id), af = (id) => S.mIdx > nr(id);
  U.aantal = () => KAART.filter((k) => af(k[0])).length;
  U.stand = () => U.aantal() + ' van de ' + KAART.length + ' stempels';
  let el = null, tik = 0;
  U.toon = function (stad, nieuw) {
    if (S.city !== 'kets' || stad !== 'tilly' || S.unlocked.tilly) return;
    if (!el) { el = document.createElement('div'); el.id = 'uitreis'; (document.getElementById('hud') || document.body).parentNode.appendChild(el); el.addEventListener('pointerdown', () => el.classList.remove('aan')); }
    el.innerHTML = '<b>' + TX.kop + '</b><p>' + TX.sub + '</p><div>' + KAART.map((k) => '<span><i>' + GT.MISSIONS[nr(k[0])].title + '</i><em>' + k[1] + '</em>' + (af(k[0]) ? '<u class="' + (k[0] === nieuw ? 'vers' : '') + '" style="color:' + k[3] + '">' + k[2] + '</u>' : '') + '</span>').join('') + '</div><small>' + (U.aantal() === KAART.length ? TX.vol : TX.voet) + '</small>';
    el.classList.remove('aan'); void el.offsetWidth; el.classList.add('aan'); clearTimeout(tik); tik = setTimeout(() => el.classList.remove('aan'), nieuw ? 5600 : 4600);
    if (nieuw) setTimeout(() => A.sfx('klap', { v: 0.8 }), 620);
  };
  U.gedaan = (m) => { if (KAART.some((k) => k[0] === m.id)) setTimeout(() => { if (S.state !== 'title') U.toon('tilly', m.id); }, 2900); };   // na de banner 'MISSIE GESLAAGD'
})();
