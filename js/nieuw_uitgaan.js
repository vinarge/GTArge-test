/* GTArge - uitgaan in Eindje en de coffeeshops: Het Kotseind (kroegenstraat), het Gordijnplein (ramen) en wie daar rondlopen. Alle teksten en namen hieronder zijn [NIEUW]. */
(function () {
  'use strict';
  const GT = window.GT, S = GT.S, X = GT.extras, T = 16, pick = GT.pick, C = GT.CAST;

  /* ---------- wie er achter de bar en achter het raam staan (allemaal volwassen, allemaal aangekleed) ---------- */
  const zet = (id, name, look, port) => { C[id] = { name, look, port: Object.assign({}, look, { mouth: 'grin', bg: '#d8c0a0' }, port || {}) }; };
  zet('sjef', 'Shotjes-Sjef', { skin: '#e0ac82', hair: '#2a1c14', style: 'comb', shirt: '#1f2430', pants: '#1a1a20', acc: ['stache', 'apron'], stype: 'pencil', long: true }, { bg: '#7a5ad0' });
  zet('toos', 'Tegel-Toos', { fem: true, skin: '#f0d0b8', hair: '#a8a8a8', style: 'bun', shirt: '#8a3a2a', pants: '#2a2a34', acc: ['glasses', 'apron'], fat: 2, long: true }, { bg: '#e0a030' });
  zet('dj', 'DJ Dovemansoren', { skin: '#a8703e', hair: '#111', style: 'bald', shirt: '#2aa8b8', pants: '#222', acc: ['shades', 'chain'], fat: 1, long: false }, { bg: '#ff6aa8' });
  zet('wim', 'Wazige Wim', { skin: '#e8c4a0', hair: '#8a7a5a', style: 'long', shirt: '#5a7a4a', pants: '#6a5a3a', acc: ['beard', 'glasses'], thin: true, long: true }, { mouth: 'smile', bg: '#9dcf8a' });
  zet('ria', 'Rooie Ria', { fem: true, skin: '#f0d0b8', hair: '#c8402a', style: 'bun', shirt: '#8a1a4a', pants: '#f0d0b8', shoes: '#8a1a2a', acc: ['jurk', 'boa'], kwast: '#ff8cbc', fat: 1, long: true }, { bg: '#e05a6a' });
  zet('nel', 'Nuchtere Nel', { fem: true, skin: '#e8c4a0', hair: '#c9c6c0', style: 'short', shirt: '#3a6a8a', pants: '#e8c4a0', shoes: '#333', acc: ['glasses', 'jurk'], long: true }, { mouth: 'flat', bg: '#e05a6a' });
  zet('dorien', 'Dure Dorien', { fem: true, skin: '#c68a5a', hair: '#1a1410', style: 'long', shirt: '#d9a520', pants: '#c68a5a', shoes: '#d9a520', acc: ['jurk', 'chain', 'boa'], kwast: '#f6f1e4', long: true }, { mouth: 'smile', bg: '#e05a6a' });

  Object.assign(GT.SHOPS, {
    overgeefluik: { title: '\'T OVERGEEFLUIK', who: 'sjef', hello: 'Welkom bij \'t Overgeefluik. Wat er bij ons in gaat, komt er bij de buren weer uit. Daar hebben we afspraken over.' },
    stoeptegel: { title: 'DE STOEPTEGEL', who: 'toos', hello: 'Welkom bij De Stoeptegel. Zo heten we omdat iedereen er uiteindelijk op ligt. Met zijn gezicht. Wat mag het zijn?' },
    nattebroek: { title: 'DE NATTE BROEK', who: 'dj', hello: 'WAT? O. JA. NEE. IK DRAAI ALLES. BEHALVE WAT JIJ LEUK VINDT.' },
    coffeeshop: { title: 'COFFEESHOP DE ROOKMELDER', who: 'wim', hello: 'Welkom. Of had ik dat al gezegd? Welkom. Hij gaat hier de hele dag af, die melder. Wij noemen dat muziek.' },
    raam1: { title: 'ROOIE RIA', who: 'ria', hello: 'Dertig jaar in het vak, jongen. Ik heb alles al gezien. En het viel elke keer tegen. Kom binnen, het tocht.' },
    raam2: { title: 'NUCHTERE NEL', who: 'nel', hello: 'Schoenen uit, ik heb net gedweild. De prijzen staan op de muur. Mijn verwachtingen ook. Die hangen lager.' },
    raam3: { title: 'DURE DORIEN', who: 'dorien', hello: 'Ik ben duur omdat ik luister. Naar de radio. Jij mag er gewoon doorheen praten.' },
  });
  const TILLY_SHOP = { title: 'COFFEESHOP HET NATTE FILTER', hello: 'Welkom. Mijn broer heeft er ook een, in Eindje. Of ben ik dat. Een van ons twee staat hier in elk geval.' };
  GT.shopKop = (id) => (id === 'coffeeshop' && S.city === 'tilly' ? TILLY_SHOP : null);

  GT.TXT.kotser = ['Ik ben niet dronken. De straat is scheef.', 'Waar is mijn schoen? Waar is mijn voet?', 'Nog eentje. Dan ga ik naar huis. Welk huis?', 'Dat is mijn ex. Dat is ook mijn ex. Dat is een paal.', 'Ik heb een meter bier op. Ik ben nu twee meter tien.', 'Morgen begin ik een nieuw leven. Na de frikandel.', 'Ik hou van jou, man. Wie ben jij?', 'Ze zeiden dat ik genoeg had. Dat zei mijn vrouw ook. Van mij.'];
  GT.TXT.dame = ['Zoek je gezelligheid? Ik ook. Al jaren.', 'Pinnen kan ook, schat.', 'Ik heb pauze. Die kost hetzelfde.', 'Loop door of betaal. Treuzelen is ook een tarief.', 'Je ziet er moe uit. Dat wordt vijf dollar extra.', 'Ik ben zevenenveertig en mijn knieën zijn zestig. Keuze genoeg.', 'Ik hield vroeger van mensen. Toen ging ik met ze werken.'];
  GT.TXT.raam = ['TIK TIK TIK.', 'Niet op het glas ademen!', 'Kijken is gratis. Nog wel.', 'Doe die deur dicht, het tocht!', 'Heb jij niks te doen?'];
  GT.TXT.gordijn = ['BEZET', 'NIET KLOPPEN', 'EVEN GEDULD', 'DE BUREN HEBBEN AL GEKLOPT'];

  /* ---------- wat er te koop is; ui.js roept dit aan ---------- */
  GT.uitgaanItems = function (id, add, heal, fat) {
    const dr = X.drunk, W = (n, L) => n + ': "' + pick(L) + '"';
    if (id === 'overgeefluik') {
      const N = 'Shotjes-Sjef';
      add('Shotje', 'Klein glas, groot probleem', 3, () => { dr(0.12, 35); heal(3); return W(N, ['Dat blauwe? Dat is blauw. Meer weet ik ook niet.', 'Niet proeven. Doorslikken. Proeven is voor mensen met een toekomst.', 'Hij zit in een vingerhoed. Dan telt hij niet. Dat is wetenschap.']); });
      add('Zes shotjes op een plankje', 'Voor zes personen. Of voor jou', 15, () => { dr(0.36, 80); heal(10); return pick(['De eerste drie herinner je je nog. De rest hoor je morgen van de politie.', 'Zes op een rij. Je zegt bij elke een naam. Bij de zesde huil je.', 'Shotjes-Sjef: "Alleen? Alle zes? Ik zal de familie bellen."']); });
      add('Brandend shotje', 'Eerst uitblazen. Eerst UITBLAZEN', 8, () => { dr(0.2, 50); if (Math.random() < 0.35) { S.p.hp = Math.max(1, S.p.hp - 6); return 'Je hebt hem niet uitgeblazen. Shotjes-Sjef blaast jou uit.'; } heal(6); return 'Je hebt hem uitgeblazen. Iemand zingt lang zal hij leven. Niemand lacht.'; });
      add('Glas water', 'Het duurste wat we hebben. Je wordt er nuchterder van', 9, () => { dr(-0.15, 0); heal(5); return W(N, ['Water? Daar gaan de glazen van stuk.', 'Hier. Zeg tegen niemand waar je het vandaan hebt.']); });
    } else if (id === 'stoeptegel') {
      const N = 'Tegel-Toos';
      add('Meter bier', 'Elf glazen op een plank. De plank moet terug. Jij niet', 22, () => { dr(0.42, 120); heal(25); fat(3); return pick(['Elf glazen. Je hebt er twaalf op. Niemand weet hoe.', 'Tegel-Toos: "Een meter. Er zijn mannen die daar hun hele leven over liegen."', 'Je drinkt van links naar rechts. Halverwege is er geen links meer.']); });
      add('Halve meter bier', 'Voor als je morgen moet rijden', 12, () => { dr(0.26, 70); heal(14); fat(2); return W(N, ['Een halve? Ben je ziek? Of ben je met je moeder?', 'De andere helft gooi ik weg. Dat wil ik dat je weet.']); });
      add('Pilsje', 'Eentje. Zeg je', 4, () => { dr(0.14, 40); heal(4); return W(N, ['Eentje, zegt hij. Ik zet er alvast tien klaar.', 'Proost. Op wie? Er is niemand.']); });
      add('Gehaktbal uit de vitrine', '+25 HP, +2 vet. Hij ligt er al sinds de verbouwing', 6, () => { heal(25); fat(2); return pick(['Tegel-Toos: "Die lag daar voor de sfeer. Jij bent de eerste."', 'Hij is koud vanbuiten en warm vanbinnen. Dat hoort niet.']); });
    } else if (id === 'nattebroek') {
      add('Mixje uit een emmer', 'Vier rietjes. Je bent alleen', 14, () => { dr(0.32, 85); heal(8); return pick(['Er zit een pleister in. Hij is niet van jou.', 'Je drinkt een hele emmer leeg. De schoonmaker zoekt zijn emmer.', 'DJ Dovemansoren: "WAT? EMMER? NEE, IK HEET DENNIS."']); });
      add('Dansen', '-3 vet. Niemand kijkt. Iedereen filmt', 10, () => { fat(-3); return pick(['Je danst alsof er iemand kijkt. Er kijkt iemand. Hij belt een dokter.', 'Je doet een draai. Je knie doet er twee.', 'Je hebt de vloer voor jezelf. Dat was geen compliment.']); });
      add('Verzoeknummer', 'Hij luistert niet. Dat is de service', 5, () => pick(['DJ Dovemansoren: "WAT? NEE, DIE HEB IK NET GEHAD. ZEVEN KEER."', 'Hij knikt. Hij knikt al de hele avond. Het is een aandoening.', 'Hij draait het. Achterstevoren. Je hoort je vader.']));
    } else if (id === 'coffeeshop') {
      const IT = X.ITEMS, Z = { wiet: 'Voorgedraaid. Door wie weet ik niet meer. Hij was er lang mee bezig.', hasj: 'Deze is sterk. Een klant zit sinds dinsdag op het toilet. Hij zegt dat het een trein is.', edible: 'Er zit cake in. En nog iets. Dat merk je op de fiets.' };
      X.KEYS.forEach((k) => add(IT[k].n + ' (1x)', IT[k].d + ' - je hebt er ' + ((S.inv && S.inv[k]) || 0), IT[k].price, () => { S.inv = S.inv || {}; S.inv[k] = (S.inv[k] || 0) + 1; if (!(S.inv[S.item] > 0)) S.item = k; return 'Wazige Wim: "' + Z[k] + '" (Gebruiken: U of de GEBRUIK-knop.)'; }));
      add('Kop koffie', '+10 HP. Er zit echt koffie in. We schamen ons ervoor', 3, () => { heal(10); X.drunk(-0.1, 0); return pick(['Wazige Wim: "Koffie? In een coffeeshop? Wacht. Even de baas bellen. O. Dat ben ik."', 'Hij is sterk. Het lepeltje blijft staan. Het lepeltje is ook onder invloed.']); });
      add('Tosti', '+25 HP, +1 vet. Hij is begonnen als broodje', 6, () => { heal(25); fat(1); return pick(['Wazige Wim: "Ik heb hem aangezet. Weet je wat, ik zet hem nog een keer aan."', 'De kaas loopt weg. Wim loopt erachteraan. Hij komt niet terug.']); });
    } else if (/^raam[123]$/.test(id)) {
      const L = {
        raam1: [['Even buurten', 'Tien minuten. De jas mag aan blijven', 25, 30, ['Negen minuten heb je je schoenen gezocht. De tiende ook.', 'Gezellig. Voor een van ons twee.']], ['De grote beurt', 'Met olie verversen. De APK zit er niet bij in', 60, 65, ['Alles nagekeken. Je uitlaat hangt los. Verder kun je de weg op.', 'Hij sloeg twee keer af. Dat heb je met die oude diesels.']], ['Het volle pond', 'Drie kwartier, met koffie en een eerlijk oordeel', 120, 100, ['Een zes min. De koffie was voor mij.', 'Je riep mama. Ik heb ja gezegd, dan zijn we er sneller vanaf.']]],
        raam2: [['De vluggerd', 'Het afrekenen duurt langer', 20, 25, ['Was dat het? Ik had de eierwekker nog in mijn hand.', 'Je bent al klaar. Ik zat nog in het voorwoord.']], ['Handwerk', 'Nel heeft er een diploma voor. Het hangt in de gang', 45, 50, ['Alsjeblieft. Een sjaal. Hij jeukt.', 'Rechts, averechts, klaar. Volgende keer doen we een muts.']], ['Franse les', 'Dertig minuten. Eigen schrift meenemen', 80, 85, ['Je kent nu drie woorden. Eén daarvan is pardon.', 'Je uitspraak is slecht. Je inzet was ontroerend.']]],
        raam3: [['Kijken en zuchten', 'Kijken is gratis. Zuchten niet', 10, 12, ['Dat waren vier zuchten. En een boer. Die was van de zaak.']], ['Met het licht uit', 'Dat is voor haar. Niet voor jou', 90, 75, ['Ik heb ondertussen de boodschappen gedaan. Je vond het heerlijk.', 'Ik was even weg. Ik hoorde dat je klaar was.']], ['Alleen praten', 'Het duurste van de kaart. Dat is geen drukfout', 150, 100, ['Je hebt een uur over je vader gepraat. Doe de volgende keer alsjeblieft gewoon normaal.', 'Ik heb veel meegemaakt in deze kamer. Maar dit was vies.']]],
      }[id];
      L.forEach((q) => add(q[0], q[1] + '. +' + q[3] + ' HP', q[2], () => { heal(q[3]); return C[GT.SHOPS[id].who].name + ': "' + pick(q[4]) + '"'; }, null, { gordijn: true }));
    }
  };

  /* ---------- wie er buiten rondlopen ---------- */
  const DJ = ['#c8285a', '#7a3aa8', '#1f6a7a', '#d9762a', '#2a2430', '#b02a3a'];
  function dameLook() { const l = GT.randomLook(); l.fem = true; l.style = pick(['long', 'bun', 'long', 'short']); l.hair = pick(['#c8402a', '#1a1410', '#e0c070', '#c9c6c0', '#7a4a2a', '#d03080']); l.acc = pick([[], ['glasses'], ['shades'], ['chain']]).concat('jurk', Math.random() < 0.5 ? 'boa' : []); l.shirt = pick(DJ); l.shoes = '#2a1a20'; l.stype = undefined; l.long = true; l.pants = l.skin; l.kwast = pick(['#ff6aa8', '#f6f1e4', '#8ae8ff', '#ffce3a']); return l; }
  function kotsLook() { const l = GT.randomLook(); l.acc = l.acc.filter((a) => a !== 'strawhat'); return l; }
  function vechtLook() { let l, k = 0; do l = kotsLook(); while (l.fem && k++ < 20); l.fem = false; if (l.style === 'long' || l.style === 'bun') l.style = 'short'; return l; }
  const oud = GT.fillPopulation;
  GT.fillPopulation = function (initial) {
    const M = S.M, U = M && M.uitgaan;
    if (U) {
      const p = S.p.car || S.p, view = Math.max(GT.view.w, GT.view.h) * 0.6;
      U.forEach((Z) => {
        const L = S.peds.filter((e) => e.uit === Z.k && !e.dead), mx = (Z.x0 + Z.x1) / 2, my = (Z.y0 + Z.y1) / 2, D = Math.hypot(p.x - mx, p.y - my);
        if (D > 620) { L.forEach((e) => { e.brawl = null; }); return; }
        const ver = (x, y) => Math.hypot(x - p.x, y - p.y) >= (initial ? 26 : view + 10);
        if (D < 520) {
          /* vaste vechtpartijen: elk paar heeft zijn eigen plek op straat */
          (Z.vecht || []).forEach((v, i) => {
            const nu = L.filter((e) => e.brawl && e.plek === i); if (nu.length >= 2) return; if (!ver(v[0], v[1])) return; nu.forEach((e) => { e.brawl = null; });
            const a = GT.spawnPed('civ', v[0] - 11, v[1], { look: vechtLook() }), b = GT.spawnPed('civ', v[0] + 11, v[1], { look: vechtLook() }); [a, b].forEach((e, j) => { e.brawl = j ? a : b; e.bx = e.x; e.by = e.y; e.spd = 0; e.bT = Math.random(); e.uit = Z.k; e.plek = i; });
          });
          let n = Z.n - L.filter((e) => !e.brawl).length;
          for (let i = 0; i < 50 && n > 0; i++) { const x = Z.x0 + Math.random() * (Z.x1 - Z.x0), y = Z.y0 + Math.random() * (Z.y1 - Z.y0); if (M.hit(x, y) || M.hit(x + 5, y) || M.hit(x - 5, y) || M.road(x, y) < 6 || !ver(x, y) || S.peds.some((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 14)) continue; const e = GT.spawnPed('civ', x, y, { look: Z.k === 'kots' ? kotsLook() : dameLook() }); e.uit = Z.k; if (Z.k !== 'kots') e.spd = 14; n--; }
        }
        for (const e of L) if (!e.brawl && e.state === 'walk' && (e.x < Z.x0 || e.x > Z.x1 || e.y < Z.y0 || e.y > Z.y1)) { const a = Math.atan2(my - e.y, mx - e.x); e.vx = Math.cos(a); e.vy = Math.sin(a); e.t = 3; }
        const q = L.filter((e) => !e.brawl && (e.state === 'walk' || e.state === 'idle') && !e.bark && Math.hypot(e.x - p.x, e.y - p.y) < 110);
        if (q.length && !L.some((e) => e.bark) && Math.random() < 0.3) GT.bark(pick(q), pick(Z.k === 'kots' ? GT.TXT.kotser : GT.TXT.dame), 3.2);
      });
    }
    return oud(initial);
  };
  /* de dames achter het glas: vaste poppen, geen voetgangers. Ze staan veilig achter het raam en tikken als je dichtbij komt. */
  let tik = 0; const upd = X.update;
  X.update = function (dt) {
    const R = S.M && S.M.ramen; if (R) {
      tik -= dt; let nab = null, nd = 62;
      for (const e of R) { if (e.bark && (e.bark.t -= dt) <= 0) e.bark = null; const d = Math.hypot(e.x - S.p.x, e.y - S.p.y); e.zwaai = d < 90 ? Math.min(1, (e.zwaai || 0) + dt * 3) : Math.max(0, (e.zwaai || 0) - dt * 3); if (d < nd) { nd = d; nab = e; } }
      if (nab && tik <= 0 && !S.p.car) { tik = 7 + Math.random() * 6; nab.bark = { text: pick(GT.TXT.raam), t: 2.4 }; }
    }
    return upd.apply(this, arguments);
  };

  /* ---------- plattegrond in Eindje: gebouwen en spullen (aangeroepen door city_eindje.js) ---------- */
  const PI = Math.PI;
  GT.zetUitgaan = function (B) {
    const M = B.M, zf = 61 * T, fout = [];
    const pui = (id, x, z, w, d, k) => { const o = { x: x * T, z, a: 0, w, d, id, soort: 'winkel', key: Object.assign({ id, kind: 'shop' }, k), uit: 60, deur: 0 }; if (!B.past(o, 2, true)) fout.push(id); B.zet(o); M.pois[id] = { x: o.x, y: z + 9, door: true, a: 0 }; B.houVrij(o.x, z + 14, 18); };
    pui('coffeeshop', 15.3, zf, 64, 54, { sign: 'DE ROOKMELDER', signCol: '#b8ff8a', awning: '#3f8a4a', wall: '#d8c49a', roof: '#4a5a42' });
    pui('overgeefluik', 19.5, zf + 4, 66, 58, { sign: '\'T OVERGEEFLUIK', signCol: '#8ae8ff', awning: '#5a3ab0', wall: '#8f4a3c', roof: '#33303c' });
    pui('stoeptegel', 23.75, zf, 66, 56, { sign: 'DE STOEPTEGEL', signCol: '#ffd23f', awning: '#a8342a', wall: '#d9c08a', roof: '#5a3a2a' });
    pui('nattebroek', 27.9, zf + 4, 62, 58, { sign: 'DE NATTE BROEK', signCol: '#ff8af0', awning: '#1f8aa8', wall: '#33304a', roof: '#1f1a2c' });
    /* lage achterkanten aan de zuidkant: daar kijk je overheen */
    const laag = (x, w, wall, roof, acc, v) => { const o = { x: x * T, z: 67.5 * T, a: PI, w, d: 42, soort: 'pand', laag: true, uit: 43, key: { flat: true, v: 2, wall, roof, accent: acc, u: [0, 1, 2, 3, 4, 5].map((i) => ({ wall, roof, deur: acc, v: v + i, t: i % 4 })) } }; if (!B.past(o, 2, true)) fout.push('laag' + x); B.zet(o); };
    laag(21.2, 96, '#a9583f', '#4c5160', '#ffce3a', 1); laag(28.2, 96, '#c9ced6', '#5a5f6e', '#ff4a8a', 5);
    /* ramen op het Gordijnplein */
    M.ramen = []; const dames = [['raam1', 23.6, 'ria', '#a8483a'], ['raam2', 29.5, 'nel', '#8f6a4a'], ['raam3', 37.2, 'dorien', '#7a4458']];
    const vast = [['#5a2a6a', '#e0c070', 'long'], ['#1f6a7a', '#7a4a2a', 'bun'], ['#b02a3a', '#1a1410', 'short']];
    const huid = ['#e0ac82', '#f0d0b8', '#e8c4a0']; dames.forEach((q, i) => {
      const o = { x: q[1] * T, z: 75.6 * T, a: 0, w: 92, d: 46, id: q[0], soort: 'ramen', key: { wall: q[3], roof: '#4a3038', nr: i + 1 }, uit: 60, deur: 0 }; if (!B.past(o, 2, true)) fout.push(q[0]); B.zet(o); M.pois[q[0]] = { x: o.x, y: o.z + 9, door: true, a: 0 }; B.houVrij(o.x, o.z + 12, 40);
      M.ramen.push({ id: 900 + i, x: o.x - 27, y: o.z - 5, dir: 'd', anim: 0, look: C[q[2]].look, raam: 1 }, { id: 910 + i, x: o.x + 27, y: o.z - 5, dir: 'd', anim: 0, raam: 2 + i % 2, look: { fem: true, skin: huid[i], hair: vast[i][1], style: vast[i][2], shirt: vast[i][0], pants: huid[i], shoes: '#2a1a20', acc: i === 1 ? ['jurk', 'glasses'] : ['jurk'], long: true, fat: i, vast: i % 2 ? undefined : 'boeken' } });
    });
    M.uitgaan = [
      { k: 'kots', n: 5, x0: 14.4 * T, x1: 34 * T, y0: 61.9 * T, y1: 66.6 * T, vecht: [[17.4 * T, 64.9 * T], [26 * T, 65.2 * T]] },
      { k: 'gordijn', n: 4, x0: 22 * T, x1: 40.6 * T, y0: 76.7 * T, y1: 80.4 * T },
    ];
    M.uitgaanFout = fout; B.houVrij(24 * T, 64 * T, 0);
  };
  GT.uitgaanSpul = function (B, P) {
    const M = B.M;
    P('poort', 31.7, 63.9, PI / 2, 0, { t: 'HET KOTSEIND', b: 41 }); P('poort', 33.4, 71, 0, 0, { t: 'GORDIJNPLEIN', b: 13 });
    for (const k of [-41, 41]) B.rond(31.7 * T, 63.9 * T + k, 2.4, 2); for (const k of [-13, 13]) B.rond(33.4 * T + k, 71 * T, 2.4, 2);
    for (const x of [17.4, 21.6, 25.9]) P('slinger', x, 64.2, 0, 0, { b: 48 });
    for (const q of [[21.7, 64], [23.3, 65.9], [29.6, 65.6], [14.9, 63.6]]) P('statafel', q[0], q[1], 0, 5);
    for (const q of [[17.5, 61.9, 0.1], [30.4, 62.2, -0.2], [25.9, 61.8, 0.3]]) P('kratten', q[0], q[1], q[2], 5);
    for (const q of [[20.6, 65.8, 1], [27.7, 63.6, 0.8], [16.2, 66.4, 0.7]]) B.prop('kots', q[0] * T, q[1] * T, q[2], 0, { s: q[2] });
    P('bin', 19.4, 66.7, 0, 3.4); P('bin', 34, 65.8, 0, 3.4); P('fietsen', 35.4, 66.5, 0, 6);
    for (const x of [20.9, 26.6, 32.6, 40.3]) P('rodelamp', x, 76.5, 0, 2.6); P('bench', 25.4, 80.2, PI, 7); P('bench', 36.6, 81, PI, 7); P('bin', 30.6, 80.8, 0, 3.4);
    void M;
  };
})();
