# Grand Theft Arge (aka GTArge)

Een open-wereld spel in cel-shaded 3D (harde schaduwvlakken, zwarte contouren, effen kleuren), dat zich afspeelt in **De Kets**, **Tilly** en **Eindje**. Draait volledig in de browser (WebGL via three.js, geen build-stap), op pc én smartphone.

## Direct proberen

- **Op je computer:** dubbelklik op `index.html`. Of, mooier (met offline-ondersteuning):
  ```bash
  python3 -m http.server 8000
  # open daarna http://localhost:8000
  ```
- **Op je telefoon:** open de GitHub Pages-URL (zie hieronder) en draai je telefoon liggend. "Toevoegen aan beginscherm" geeft een schermvullende app.

## Besturing

| | Pc | Telefoon |
|---|---|---|
| Lopen / sturen | `WASD` of pijltjes | sleep links op het scherm (te voet én in de auto: duw naar waar je heen wilt, de stand van de auto bepaalt vooruit of achteruit) |
| Springen / wheelie (motor en fiets) | `X` | SPRING-knop (op de motor en de fiets: WHEELIE) |
| Joint / hasj / space cake gebruiken | `U` (`I` wisselt van spul) | GEBRUIK-knop (alleen zichtbaar als je iets bij je hebt) |
| Rennen (te voet) / remmen en handrem (in de auto) | `Shift` / `Spatie` | REN-knop te voet, REM-knop in de auto |
| Slaan / schieten (zonder wapen: combo's) | `Spatie` of `J` | de actieknop, het woord volgt wat je in je hand hebt (SLAPS, SLA, SCHIET, ZWIEP, ZUIP, HIJS ...) |
| Aan het oor trekken (vasthouden, vlak bij iemand) | `G` | OOR-knop (alleen te voet) |
| Praten, winkelen, in- en uitstappen | `E` | ACTIE-knop |
| Wapen wisselen (te voet) | `Q` | WAPEN-knop (ook de klapperjonko, de bazooka en de vergeelde dürüm) |
| Vlammenwerper (alleen in de Droomkever) | `F` (of `Q`) | VUUR-knop |
| Radio Arge.: volgend nummer (alleen als je in een voertuig zit) | `R` | RADIO-knop (alleen zichtbaar in een voertuig) |
| Radio Arge.: aan/uit (alleen in een voertuig) | `T` | pauzemenu → Radio Arge. |
| Radio Arge.: harder / zachter (in een voertuig) | `+` en `−` (ook `[` en `]`) | ♪+ en ♪−  knoppen in de auto, of de volumeschuif in het Radio-paneel (pauzemenu) |
| Garagebox: auto stallen of wisselen / te voet de auto eruit halen | `E` bij de GARAGE-deur | ACTIE-knop |
| Tractor: iets aanhaken / loskoppelen | `E` (de tekst verschijnt in beeld) | ACTIE-knop |
| Claxon | `H` | TOET-knop |
| Rondkijken (schuine camera en third-person) | slepen met de muis | slepen over de rechterkant van het scherm |
| Pauze | `Esc` of `P` | II-knop |

## Wat zit erin

Dit is tegelijk de afvinklijst van de 3D-upgrade: alles hieronder zat in ronde 12 en is teruggezien in deze versie. Waar iets op verzoek anders is geworden, staat dat er cursief achter.

- [x] Drie steden met eigen kaart, verkeer, voetgangers, politie en dag/nacht-cyclus, met reizen via het station of over de snelweg.
- [x] 10 verhaalmissies (te voet, met auto's, achtervolgingen, een rap battle) en 30 verzamelbare vergeelde dürüm döners.
- [x] Wanted-systeem met 5 sterren, politie te voet en met auto's, ME-bussen op hoge niveaus.
- [x] Winkels: eettent Gekke Ahmet (vergeelde dürüm döner, teringhete saus, ondergezeken pizza, over de datum B-merk cola), kapper, sportschool, wapenwinkel, kledingwinkel, autospuiterij, casino (gokkast), het NS-station en coffeeshop **De Crackschuur** (rode schuur, in alle drie de steden). *Nu: elke winkel heeft een groot voorwerp op het dak. In Tilly en Eindje is er een tweede coffeeshop bij.*
- [x] **Springen** (`X` / SPRING): handig tegen de politie. In de lucht kunnen agenten je niet pakken en vliegen kogels onder je door.
- [x] **De Crackschuur**: koop een wiet-joint, hasj of space cake en gebruik ze met `U`. Het hoofdpersonage steekt op of eet, en het scherm krijgt een tijdelijke 'Fear and Loathing'-trip (kleurverschuiving, echo, golvende beelden). Space cake werkt pas na ongeveer 12 seconden.
- [x] **Klapperjonko** (alleen te koop in De Crackschuur, duurder dan joint, hasj en cake): blaast een rookwolk. Wie hem inademt wordt chill en valt in slaap, agenten ook. Een chille agent arresteert, schiet en achtervolgt niet. Navullen kan bij Menno.
- [x] **De Droomkever**: één zeldzame roze auto, geparkeerd in Tilly bij de oude fabriek. Alleen als je erin rijdt draait de onuitgebrachte track *Droomland*, op geen enkele andere zender. *Nu: hij staat op een ommuurde binnenplaats bij de oude fabriek; de houten poort moet eerst kapot.*
- [x] **Alle voertuigen hebben een grappige naam**, die even in beeld komt als je instapt: de Duffe Bak (hatchback), de Besjefte Wagon (sedan), de Verschrikkelijke Begaaibak (bestelbus), de Groene Heer (de hovercraft met de wietplant), de Afgetrapte 180 cc (een rood-zwarte Gilera Runner), de Uit de baarmoeder getrokken kutbus, de Veel te dure en standaard te late zwarte taxi, de Flinke Klapperbak, de Zwetende Blauwe Zweefmobiel, de Vurige Droomkever en nog meer.
- [x] **De Vurige Droomkever heeft vlammenwerpers** (`F`, of `Q` / VUUR op de telefoon). Het vuur kost brandstof: de balk onderin loopt leeg zolang je vuurt en vult zich langzaam weer aan zodra je stopt. Is hij leeg, dan blijft het wapen even op slot. Voetgangers vatten vlam, auto's gaan branden.
- [x] **Berookte Edwin** is de baas van de hangjongeren in missie 1 (*Dürüm Speciaal*). Hij houdt afstand, blaast rook (jij krijgt een trip) en je moet hem ook KO slaan voordat de missie verder gaat. Hij laat zijn klapperjonko vallen.
- [x] **Wheelies op de Afgetrapte 180 cc** (`X` / WHEELIE): voorwiel omhoog en harder, maar je stuurt slechter en te lang volhouden mag niet (hij koelt dan even af). *Nu: kan ook op de fiets.*
- [x] **Wapens laten vallen**: een agent of bewaker die je KO slaat, laat zijn pistool vallen (ME'ers hun uzi). Pak het op, met munitie.
- [x] **De bazooka** ligt ergens verstopt in Tilly (zoek achter de oude fabriek). Eén raket maakt een auto kapot. Auto's in de buurt gaan meestal ook in brand en ontploffen, dus je krijgt kettingreacties. Heb je de bazooka eenmaal gevonden, dan verkoopt Ammu-Piet er raketten voor.
- [x] **Overrijden in plaats van duwen**: rij je met snelheid op voetgangers en agenten af, dan gaan ze eronder in plaats van dat je ze voor je uit duwt. Voetgangers en agenten lopen niet meer door elkaar of door jou heen en lopen na ongeveer drie seconden om een obstakel heen.
- [x] **Echte aanrijdingen**: auto's botsen op hun werkelijke vorm (neus, flank, achterkant) in plaats van op een cirkel, dus ze rijden niet meer 'in' elkaar. Bij een half overlappende aanrijding glijden ze langs elkaar. Verkeer wordt opzij geschoven en veert terug.
- [x] **Verkeer loopt niet meer vast**: tegenliggers blokkeren elkaar niet meer en een file lost vanzelf op (een voetganger stapt opzij, auto's die elkaar blokkeren rijden na een paar seconden door). Staat jouw auto te lang in de weg, dan zet de bestuurder zijn auto een stukje achteruit.
- [x] **De Neef van Gekke Ahmet** heet de eettent in Tilly (zelfde menu, ander gezicht). In Eindje is het **De Oom van Gekke Ahmet**.
- [x] **Telefoonbediening per situatie**: te voet zie je alleen knoppen voor lopen, praten, slaan, wapen en springen. In een auto zie je remmen, radio en claxon, in de motor ook de wheelie en in de Droomkever ook VUUR.
- [x] **Radio alleen in voertuigen**: te voet kun je de radio niet meer bedienen.
- [x] **Randen (contourlijnen) staan permanent uit**: de optie is uit het pauzemenu gehaald; dat is een ontwerpkeuze van de ontwikkelaar. De code ondersteunt het nog (`R.outline` in `js/r3d.js`), maar het staat altijd uit, ook als er nog een oude voorkeur in de browser staat. *Nu: andersom. De zwarte contour is de stijl geworden en staat altijd aan (`js/r3d_toon.js`).*
- [x] **Ronde poppetjes in Family-Guy-stijl**: iets groter (maar niet zo groot als eerst), met een groot hoofd, kin, grote witte ogen met pupillen, een peervormig lijf en korte stevige benen. De armen zitten nu echt aan de schouders vast. De held draagt weer een **hoodie met dikke capuchon** (capuchon op of af, buikzak, trekkoordjes, boorden). Boze burgers, agenten en boeven zien er ook echt boos uit: rood hoofd, schuine wenkbrauwen en open mond. Bange burgers hebben een O-mond en grotere ogen. Kapsels en uiterlijk verschillen nu ook tussen mannen en vrouwen.
- [x] **Schoppen onder de kont**: de trap (stoot, stoot, trap) is nu een echte trap onder de kont: het slachtoffer krijgt een zetje, buigt voorover met zwaaiende armen, hupst weg en kijkt bang. De **Boston crab** is opnieuw gemaakt (slachtoffer met zijn gezicht naar beneden, benen omgevouwen, jij staat gespreid boven hem en trekt aan zijn enkels).
- [x] **Burgers en agenten slaan zichtbaar terug**: stoot of trap, precies op het moment dat jij schade krijgt (dus niet meer alleen een witte flits).
- [x] **Geluid van klappen en pijn**: het oude 'oink'-geluid is eruit. In plaats daarvan klinken een **slag** (vuist), een **klap** (open hand), een trap, een schot, overrijden en verbranden allemaal anders, met drie of meer varianten per soort die elkaar afwisselen. Mannen en vrouwen (burgers, agenten) schreeuwen met een mannen- of vrouwenstem, en de held met een mannenstem. Sinds ronde 10 klinken schoten en doden realistischer: een kogel in het lijf is een dof, nat inslaggeluid; wie geraakt wordt kreunt kort en geperst (geen blije 'oink' meer); wie wordt aangereden schrikt met een korte gil die door de klap wordt afgekapt, gevolgd door een zware dreun en een lichaam dat neerkomt; wie brandt krijst ruw en hees; wie doodgaat zucht een laatste kreun en valt dof op de grond (ook als de held zelf neergaat).
- [x] **Nieuwe lettertypen**: een pixel-lettertype in de stijl van de oude GTA-games: *Jersey 15* (tekst, menu's en knoppen) en *Jersey 10* (grote titels, het geldbedrag, KO/AANGEHOUDEN). Alleen het titelplaatje op het startscherm is ongewijzigd (SIL Open Font License, bestanden en licentie in `fonts/`, werkt ook offline). De spraakbellen en de letters op borden in de wereld hebben hun eigen pixelletters en zijn niet veranderd.
- [x] **Radiovolume**: harder en zachter met `+` en `−` (in de auto), met knopjes naast de radionaam, met ♪+ en ♪− op de telefoon en met een schuif in het Radio-paneel. De stand wordt onthouden. Het volume geldt voor de radio; de losse geluiden blijven hetzelfde.
- [x] **Garagebox in elke stad** (De Kets bij je huis, Tilly en Eindje naast het station): rij met een auto naar de garagedeur en druk op ACTIE om hem te stallen (stond er al een auto, dan wissel je). Te voet haal je hem er weer uit, gratis gerepareerd. In elke garage past één voertuig, ook zeldzame zoals de Droomkever en de verrookte hovercraft (die staan dan niet nog eens buiten). Alles wordt bewaard in je savegame. De garage wordt uitgelegd in missie 2 (*Gordijnen Dicht*): je steelt de sportwagen van de buurman en zet hem in je garagebox. Op de minimap staat de garagebox altijd als blauw vierkantje met een G, en de eerste keer dat je in een stad in de buurt komt verschijnt een korte tip. *Nu: de actieknop heet STAL of WISSEL.*
- [x] **Tractor en slepen**: met de Ouwe Mesttrekker kun je een stilstaand voertuig aanhaken (achteruit tegen de trekhaak, dan ACTIE). Er verschijnt een tekst in beeld ('Druk op E om aan te koppelen: …', op de telefoon staat er de naam van de knop: KOPPEL) en ook een poppetje kun je meeslepen (dat vindt hij niet leuk). Het blijft via een trekstang vastzitten en volgt het spoor van de tractor zoals een echte aanhanger (de wielen volgen, het scheef staan trekt recht), ook achteruit, tot je met ACTIE weer loskoppelt. Daar hoort een nieuwe missie bij: **Sleep Het Weg** (Gerrie Gordijn, tussen *IJsco-Run* en *Tilly Roept*). Oudere savegames worden daarvoor automatisch bijgewerkt.
- [x] **Foutje met de sterren verholpen**: de eerste ster van je wanted-niveau stond altijd (spook)geel; dat klopt nu.
- [x] **Vechten zonder wapen**: sla je snel achter elkaar raak, dan wordt het een combo: stoot, stoot, trap, stoot, hoge trap, en bij een nog langere reeks pak je degene die vlakbij staat in een **Boston crab** (benen omhoog, hij tikt af). Alleen de eerste klap telt vol, de rest van de combo maakt het slachtoffer niet af; na de crab houdt hij een restje leven over, strompelt weg en wil niets meer van je weten. Mist een klap, dan begint de combo opnieuw. Houd je de slaan-knop ingedrukt, dan loopt de combo vanzelf door.
- [x] **Aan de oren trekken**: houd `G` (of de OOR-knop) ingedrukt vlak bij iemand en je grijpt hem bij het oor. Zolang je vasthoudt blijft hij staan waar je hem hebt, en als je loopt sleep je hem mee (je loopt dan iets langzamer). Laat je los, dan roept hij 'Au, vuile kutlul!' en gaat er meestal vandoor; soms komt hij terug om te vechten. Politie en andere mensen die het zien, vinden dat uiteraard geen mooi gezicht.
- [x] **Sterren blijven staan** als het erop aankomt: met 2 sterren of meer haal je ze niet kwijt door met de trein te reizen of thuis te slapen (bij 1 ster wel). Rij je weg of verstop je.
- [x] **Voertuigen kunnen niet meer in elkaar rijden**: alle voertuigen zijn massief voor elkaar, ook de motor, bussen en politieauto's. Bij kruispunten gaat er steeds één richting tegelijk, voertuigen worden niet meer op de weg of op elkaar geplaatst als ze verschijnen of er een auto wordt gezet, en een auto die toch klem raakt, rijdt weg of verdwijnt buiten beeld.
- [x] **Ronde poppetjes**: de poppetjes zijn opnieuw opgebouwd uit ronde vormen in plaats van blokken: ovaal hoofd met neus en oren, getailleerd lijf, armen met schouder, elleboog en hand, benen met knie en schoen. Wapens (pistool, uzi, shotgun, bazooka, klapperjonko) zijn losse voorwerpen die in de hand worden gehouden, in plaats van één vorm met de arm. Haar en hoofddeksels volgen de ronde vorm van het hoofd. De poppetjes zijn bovendien weer kleiner ten opzichte van auto's en huizen (ongeveer 14% kleiner dan in de vorige versie). In drukke straten schakelt het spel automatisch naar een zuinigere detailstand per persoon. Gekke Ahmet heeft kort zwart haar en geen muts. Ga je KO, dan blijft je held op de grond liggen tijdens het KO-scherm.
- [x] **Ronde wielen en zachtere voertuigen**: alle voertuigen hebben nu ronde banden met velgen en naaf (ook de scooter), en de carrosserie van auto's, bestelwagens, bus, trekker en hovercrafts heeft afgeronde hoeken en een afgeschuinde bovenrand. Afmetingen en botsingen zijn gelijk gebleven.
- [x] **Derde-persoonscamera tegen een muur**: staat je held met de rug tegen een muur of voorwerp (bijvoorbeeld na een respawn), dan schuift de camera omhoog en dichterbij in plaats van in je held of in de muur te belanden. Je ziet hem dan van bovenaf, op normale grootte.
- [x] **Kleinigheden**: de missie heet nu **Tilly Roept**, de held zegt 'Ik pak je bij je oor' als hij iemand bij het oor grijpt, een kogel die iemand raakt klinkt nu als een doffe dreun in plaats van een flitsend geluid, stenen voetstappen zijn zachter en klinken als echte stappen (hak-tik, teen-tik), en gras is nog iets zachter.
- [x] **Het pauzemenu** heeft een vaste breedte (ook met 'third-person') en past op een telefoon in landschap zonder scrollen. De menuknop op de telefoon werkt nu ook als je het menu eerder hebt gesloten of even naar een andere app bent geweest. De volledig-scherm-knop zit nu in het pauzemenu in plaats van naast de pauzeknop. De melding 'sleep vanaf de bovenkant...' die daarna even verschijnt, komt van Chrome zelf: een website kan die niet verbergen of inkorten.
- [x] **Geluid**: vogels en krekels zijn veel zachter en minder schel, grasstappen en het roken van junks zijn veel zachter, en in een voertuig zijn alle losse geluiden ongeveer de helft zachter ten opzichte van de radio en de motor.
- [x] **Camera**: standaard kijk je recht van boven-achter (dat speelt het prettigst). In het pauzemenu wissel je met de knop **Camera** tussen *recht*, *schuin* en **third-person**; de keuze wordt onthouden. *Nu: je kunt ook zelf rondkijken door te slepen, en de schuine camera staat dichterbij en vlakker.*
  - **Third-person** zet de camera laag achter je personage of voertuig. De camera draait mee: in een auto volgt hij de neus (met een beetje vertraging, dus je ziet hem driften), te voet draait hij mee in de richting waarin je loopt (achteruit lopen draait de camera niet). De besturing is relatief aan de camera. Op de telefoon werkt de joystick in een voertuig dan als stuur en gas (omhoog = gas, omlaag = rem/achteruit, links/rechts = sturen). De camera schuift niet door gebouwen en bomen heen, er is een lucht met mist, en de minikaart draait mee zodat 'omhoog' altijd vooruit is.
- [x] **Gekke Ahmet** begroet iedereen met 'Hey vuile kutjonge' en noemt nooit iemand bij naam, in zijn missie en in de eettent.
- [x] **Een organischere wereld**: naast het wegenraster liggen kronkelwegen door de open stukken (zand, parkeerterreinen, parken) en bochtige paden in de parken. Bochtwegen zijn alleen voor jou en de hovercraft: het verkeer blijft op het raster. *Nu: alle drie de steden hebben een vloeiend wegennet; het verkeer, de politie en de missies rijden er zelf ook over.*
- [x] **Junks**: sjofele types die door de stad schuifelen en je om geld vragen, of met een crackpijp op de grond zitten. Eén van hen, Impresario Ivo, zit in missie 6 bij het decor-busje en weet meer dan hij wil.
- [x] **Wegwijzers en plaatsnaamborden**: bij de stadsingangen en hier en daar langs de weg staan borden voor Tilly, De Kets en Eindje.
- [x] **De verrookte hovercraft**: een groene hovercraft met een wietplant op het dak en rook uit de ramen. Hij zweeft ook over water (te vinden in Tilly, aan de gracht achter Snip en Snap). Bij 5 sterren komen er politie-hovercrafts achter je aan, ook over het water.
- [x] **Claxons**: auto's toeteren alleen nog als het ertoe doet: als jij in de weg staat, bij een bijna-aanrijding of af en toe bij een file in je buurt. Nooit meer een koor van toeters.
- [x] **Auto's zijn massief**: te voet loop je niet meer door auto's heen. Je kunt op het dak springen, er op staan, eroverheen lopen en meerijden (voor lange auto's kun je ook bij de neus of staart instappen).
- [x] **Slippen**: remmen + sturen (Spatie of Shift) laat de auto uitbreken (handremslip), bij vol gas een scherpe bocht in glijdt hij ook. Je krijgt bandensporen op het wegdek, bandenrook en gekrijs. De politie drijft zelf ook door de bochten.
- [x] **Slimmere politie**: politieauto's, politie-hovercrafts en agenten te voet zoeken de weg om gebouwen en andere obstakels heen (kostenveld + zichtlijn) en blijven niet meer tegen een muur bonken als jij stilstaat. Zit er een auto toch vast, dan zet hij achteruit en probeert het opnieuw.
- [x] **Rook van een beschadigde auto** is nu grijs: lichtgrijs bij lichte schade, steeds donkerder bij zware schade (3-cijferige kleurcodes werden in de 3D-weergave verkeerd gelezen en kleurden blauw, dat is overal opgelost).
- [x] **Eettent Gekke Ahmet** (voorheen De Vette Hap) met de verhaallijn rond de vergeelde dürüm döners (missie 1: *Dürüm Speciaal*).
- [x] **Radio Arge.**: staat standaard aan in elke auto. Met `R` wissel je niet van zender maar van nummer. Een mix van oude tracks (Vin Arge), nieuwe tracks (Arge.) en onuitgebrachte tracks die je alleen hoort als je het verborgen cassettebandje in de stad vindt (easter eggs voor echte fans). Het pauzemenu heeft een Radio Arge.-scherm met de tracklijst.
- [x] Geluidsmotor (`js/audio.js`): motoren, sirenes en omgeving worden procedureel gegenereerd en vooraf gerenderd (zonder compressor die ruis oppompt); impactgeluiden komen sinds ronde 11 uit een pakket echte CC0-opnames. Er is een doorlopend geluidsbeeld: motoren per autotype, voetstappen per ondergrond, wind, verkeer, vogels, honden, kerkklokken en verre sirenes, en een dempend filter tijdens een trip.
- [x] Schuine camera (38°) met donkere contourlijnen om gebouwen, bomen, auto's en personages. Het titelscherm toont een laagvliegende vogelcamera door een straat van De Kets. *Nu: het titelscherm vliegt bij zonsondergang door De Kets.*
- [x] De wereld wordt in 3D getekend, maar op ongeveer 640×360 pixels gerenderd en pixelig opgeschaald (dat is de pixel-look). De oude 'Retro 2D'-weergave is uit het spel gehaald: er is geen Beeld-knop of `?gfx=2d` meer. *Nu: op volle scherpte. Alleen spraakwolkjes, borden, lettertypen en portretten zijn nog pixelart. De scherpte past zich aan het apparaat aan.*
- [x] Pixel-art titelscherm, wordmerk en Arge.-logo (`assets/*.png`); de originele SVG staat er nog bij. *Nu: het titellogo is nieuw (`assets/title-gtarge-nieuw.svg`); het vorige staat er nog bij.*
- [x] Automatisch opslaan in de browser (`localStorage`), ook bij slapen thuis.

Alle personages zijn verzonnen. Overeenkomsten met bestaande personen berusten op toeval.

- [x] **Besturing-scherm opgeruimd**: drie tabbladen (*Te voet*, *In het voertuig*, *Op je telefoon*) met duidelijke toetsplaatjes links en de uitleg rechts. Je opent het met de Besturing-knop; op een telefoon begint het bij het tabblad voor de telefoon.
- [x] **KO- en AANGEHOUDEN-scherm** hebben meer ruimte tussen titel en tekst.
- [x] **Plaatsnaamborden** bij de stadsingangen hangen hoger (auto's rijden eronder door, het bord mag over de weg hangen) en hebben één paal, op het trottoir. Er staat geen paal meer op de weg.
- [x] **Kogels** zijn kleine echte kogeltjes met een vlammetje erachter in plaats van gele bolletjes.
- [x] **Kap van de held** bestaat nu uit één doorlopend stuk. **Monden en kinnen** zijn duidelijker (lach, grijns met tanden, 'o', platte mond, grijns, volle lippen) en sommige mannen hebben een snor (dun, dik, walrus of manchet).
- [x] **Klapperjonko** ziet eruit als een kegelvormige joint met gloeiend uiteinde en rook, tussen de vingers schuin omhoog (held en personages).
- [x] **Wanted-sterren**: eenvoudige sterren (donkergrijs of glanzend geel) met een simpele zwarte rand.
- [x] **Derde-persoonscamera boven water** (hovercraft) blijft op normale hoogte in plaats van bovenaf te kijken.
- [x] **Vergeelde Dürüm Döner (wapen)**: wie alle 10 dürüm döners van één stad heeft gevonden krijgt naast de $1000 ook dit melee-wapen: een bewaard, keihard geworden exemplaar waarmee je als met een knuppel zwaait (bereik en klap zijn groter dan met je vuisten). Het is nergens te koop, blijft ook na een arrestatie in je bezit en staat in de wapenwissel (`Q`). Spelers die de bonus al hadden, krijgen het wapen automatisch.
- [x] **Ouwe Mesttrekker**: de trekker heet overal zo (eerder Scheve Mesttrekker). *Nu: je past nu onder het dak.*

### Ronde 11

- [x] **Favicon** (tabblad, startscherm-icoon op telefoon): hetzelfde zonsondergang-plaatje als eerst, maar met het Arge.-logo in plaats van "GT" (`icons/`).
- [x] **Echte geluiden**: kogeltreffers, vuistslagen, trappen, doodsgeluiden, pijn- en kreetgeluiden (man/vrouw), explosies, autobotsingen, geweren, brandkranen, waterspetters, voetstappen, deuren, geld en menugeluiden komen nu uit een pakket echte (vrije, CC0) opnames dat per geluid een paar varianten heeft (`assets/sfx/pack.bin` + `pack.json`, ongeveer 5,8 MB, mono 32 kHz). Explosies klinken weer als gewoon een goede knal. Motoren en sirenes zijn ongewijzigd. Lukt het laden van het pakket niet, dan valt het spel terug op de oude gegenereerde geluiden. Zie `assets/sfx/CREDITS.txt` voor de bronnen.
- [x] **Geluid op het startscherm en na verversen**: het spel bouwt het geluid meteen bij het laden van de pagina op. Browsers mogen pas geluid afspelen na een tik of toetsdruk; tot die tijd staat er onderin een knipperend hintje ("Tik of druk op een toets voor geluid"). Na de eerste tik hoor je de straatgeluiden van het titelscherm direct.
- [x] **Brandkranen** gaan stuk als je er hard tegenaan rijdt (of er een explosie bij is). Er spuit ongeveer een minuut lang een fontein water omhoog, met geluid, spetters en nevel. Een afgebroken kraan blijft als rode stomp staan.
- [x] **Gebouwen en personen**: voertuigen en personen komen niet meer half in een gebouw terecht en een held die toch in een muur terechtkomt (door een explosie, een klap of een aanrijding) wordt automatisch naar de dichtstbijzijnde vrije plek geduwd. Oorzaak van het verkeer dat door gebouwen reed: het pand van De Crackschuur stond met een paar tegels te ver de weg op; dat is verplaatst. Botsingen met muren gebruiken nu meer meetpunten rond het voertuig en de persoon.
- [x] **Kleding**: de standaard-outfit is nu helemaal zwart (hoodie en broek), zoals op de gesprekportretten. Het **gesprekportret van de held volgt voortaan wat hij echt aanheeft** (kleur, kap, kapsel, logo, dikte). Bij **Spuit en zo** verandert het overspuiten van je jas echt de kleur: de *Politie-ontsnapper* geeft je jas een andere kleur, en daarnaast kun je jas en broek zelf in 10 kleuren spuiten (of terug naar de originele kleur). Nieuwe kleren bij Kledingkees of Arge. halen de verf er weer af. In de winkels zie je rechtsboven een portret van hoe je er nu uitziet. *Nu: ook een haarkleur donkerblond bij de kapper en een gouden ketting bij Kleding Kees.*
- [x] **Arge.-winkel in De Kets** (rechts van Spuit en zo): verlicht Arge.-logobord op het dak in plaats van een gewoon naambord, een vrouwelijke winkelier (Modelle Marloes) en zeven T-shirts met het zwarte Arge.-logo op de borst: Natural Raw, Off White, Heather Grey, Lavender, Blue Soul, Aloe en Bubble Pink (kleuren gemeten uit de screenshots van shop.arge.nu). Prijs 23 (in het spel getoond als €23, afgerekend 1 op 1 in dollars). In het winkelmenu staat een link naar **https://shop.arge.nu** die in een nieuw tabblad opent. *Nu: een andere verkoopster, en het echte logo zit in de stof van de shirts.*
- [x] **Radio Arge.-menu**: knoppen naar Spotify (`open.spotify.com/intl-nl/artist/1ryiJClXTcjvrYrkbNtzhJ`) en YouTube (`youtube.com/@arge.`), beide in een nieuw tabblad. (Sinds ronde 12 staan daar jouw eigen logo's op, zie hieronder.)
- [x] **Uitreisverklaring**: Tilly gaat pas open als alle verhaalmissies in De Kets af zijn. Elke missie geeft een stempel op een kaart (te zien bij de afzetting, op het station en na elke missie). Is de kaart vol, dan opent de conducteur de weg met *Tilly Roept*. Saves waarin Tilly al open was, blijven open. Zie `js/nieuw_uitreis.js`.
- [x] **Toegang tot Eindje**: de missie *Eindje Roept* begon in een stad die pas na afloop van die missie openging, waardoor je er niet kon komen. De stad gaat nu open zodra je de missie aanneemt (en dat geldt voor elke missie die naar een nog afgesloten stad leidt). Afgesloten snelwegen hebben nu een **zichtbare afzetting** (rood-witte hekken met knipperlampen, kegels en een verboden-toegang-bord) waar je niet doorheen kunt; zodra de stad ontgrendeld is zwaaien de hekken open (zodra je ze in beeld hebt) en verdwijnen ze. De missiepijl wijst nu ook naar de uitgang als de bestemming in een andere stad ligt.

### Ronde 12

- [x] **Bekende gezichten**: in elke stad rijdt of loopt nu iemand rond die je kent, als *eigen personage* met het gedrag en de voertuigen uit je beschrijving. **Hennie** (De Kets) rijdt op een blauwe scootmobiel met aanhanger, een grijpstok in de hand, zwaait naar iedereen die hij tegenkomt en zegt niks. **Jan** (Tilly) loopt te voet met een hand vooruit en roept af en toe 'Halven euro'. **Arnol** (Eindje) rijdt op een rode scootmobiel met een Albert Heijn-achtige tas en preekt christelijke preken. **Kees** (Eindje) scheurt op een oranje scooter rond en roept kreten. Ze verdwijnen niet als je ver weg gaat (ze komen vanzelf weer in de buurt) en komen terug als je ze omver rijdt of hun scooter steelt. Alle teksten staan in `js/content.js` onder `GT.TXT` (`arnolPreek`, `janBeg`, `keesShout`), de uiterlijken en voertuigkleuren in `js/extras.js` (`STARS`). **Let op:** de gezichten, kapsels en baarden zijn bewust *niet* nagemaakt naar de foto's (het zijn echte personen), en de Kees-teksten in het spel zijn eigen, milde kreten in plaats van de echte uitspraken. Wil je zelf andere regels, zet ze in `GT.TXT.keesShout`. *Nu: Kees roept de negen zinnen die Arge. zelf aanleverde. In elke stad loopt ook de tokkie rond.*
- [x] **Scootmobielen**: nieuw voertuigtype ('Zoemende Zorgkar' en 'Zoemende Zorgkar met Aanhanger'): traag, met stoel, stuur, tassen en aanhanger. De bestuurder zit er zichtbaar op. Je kunt ze ook zelf jatten en besturen.
- [x] **Smartphone-actieknop**: het label volgt wat je doet: **SLA**, **TRAP** (tweede klap van de combo), **KLEM** (Boston crab als er iemand omver ligt), **SCHIET** (pistool, uzi, jachtgeweer), **BLAAS** (klapperjonko), **RAKET** (bazooka), **ZWAAI** (dürüm döner). In het voertuig blijft het REM. *Nu: op verzoek SLAPS voor vuisten, en ZUIP, POF, HIJS, KLAPPERPOF en KANEN als je iets in je hand hebt.*
- [x] **Spotify en YouTube**: de logo's uit jouw bestanden (de kleurversies, met groene en rode rand) staan nu in het Radiomenu (`assets/logo-spotify.png`, `assets/logo-youtube.png`).
- [x] **Daken en muren sluiten aan**: dakvlakken zijn nu dubbelzijdig met een donkere onderkant, en ook de zaagtanddaken en glaspartijen, zodat je vanaf de zijkant (zeker in third-person) niet meer door een kier naar de lucht kijkt.
- [x] **Café Smitje** (De Kets, naast het ziekenhuis): eigenaar Smitje, menu met *Vaasje*, *Straaljager* (het lange smalle glas) en *Tegen de bar aan zeiken*. Bier maakt je licht dronken (zacht trip-effect, na een tijdje 'je bent weer nuchter'). Voor de deur vechten **altijd twee mannen** elkaar de hersens in; slaat de speler ze, dan gaan ze lopen of terugslaan en komt er na een tijdje een nieuw paar. De eigenaar is een eigen ontwerp (de foto Smitje.jpg ontbrak in de bijlagen).
- [x] **Bioscoop** (naast Smitje): *Film van een jaar oud* (2 uur kijken, de klok loopt door) en *Muffe popcorn*. Kassa-medewerker Loket-Lotte.
- [x] **Droge fontein**: tegenover Smitje, aan de overkant van de weg, een getrapte stenen fontein in een ronde bak op een stenen plein. Hij doet het niet: lege bak, dood blad, een blikje en een bordje *BUITEN WERKING*.

## Nieuw in de 3D-versie

- [x] **Cel-shaded 3D**: harde schaduwvlakken in twee of drie trappen, zwarte contouren met een vaste dikte op het scherm, één warme zon, dag, avond en nacht.
- [x] **Drie steden met een eigen stratenplan**: slingerende straten, ronde stoephoeken en zebrapaden. Tilly met ringweg en gracht, Eindje met stadion, universiteit en een riviertje, De Kets met lintbebouwing en een naamloos pretpark in de verte.
- [x] **Game feel**: het beeld staat heel kort stil bij een rake klap, squash en stretch, stofwolkjes, vonken, snelheidslijnen en een camera die meebeweegt. Wie op zijn apparaat "minder beweging" aan heeft staan, krijgt een rustige camera.
- [x] **Fietsen**: uit elk rek te jatten, met bel en wheelie, en er rijden fietsers mee in het verkeer. Mensen op wielen kun je er ook afslaan.
- [x] **Het Kotseind** in Eindje: drie kroegen, en altijd twee paren die vechten. Daaronder **Het Gordijnplein** met drie dames, elk met een eigen menu.
- [x] **Coffeeshops** in Tilly (Het Natte Filter) en Eindje (De Rookmelder).
- [x] **Natte handdoek** als wapen (gym), en in de missie *Het Gemeentehuis* sleep je de wethouder aan zijn oor door Eindje.
- [x] **Campus** met studenten en geleerden.
- [x] **Landkaart** in dezelfde tekenstijl als de wereld.

Alle nieuwe teksten zijn in de code gemarkeerd met `[NIEUW]`. Ze staan vooral in `js/nieuw_*.js`.

## Online zetten

### 1. GitHub

1. Maak op github.com een nieuwe, lege repository (bijvoorbeeld `gtarge`).
2. In deze map:
   ```bash
   git init
   git add .
   git commit -m "GTArge"
   git branch -M main
   git remote add origin https://github.com/JOUW-NAAM/gtarge.git
   git push -u origin main
   ```
   Of sleep alle bestanden in de GitHub-webinterface via **Add file → Upload files**.

### 2. GitHub Pages

Repository → *Settings → Pages* → *Deploy from a branch* → `main` / `/ (root)`. Na een paar minuten staat het spel op `https://JOUW-NAAM.github.io/gtarge/`. Het bestand `.nojekyll` staat er al in.

Na de eindversie erbij gekomen: Het Snooker in De Kets met een speelbare pooltafel (`js/nieuw_snooker.js`, eigen 2D-scherm, de 3D-wereld staat dan stil), Jan Smit staat altijd buiten naast de deur van Café Smitje, voetbalclub Berndijk met veld en kantine in De Kets (`js/nieuw_voetbal.js`, `js/r3d_voetbal.js`), een nieuwe combo (slag, slag met de andere arm, kopstoot, twee trappen, Boston crab), de grijpstok van Hennie in de Zoemende Zorgkar (aanvalstoets = slaan, remmen met Shift of achteruit), twee raketjes achterop diezelfde kar (F, Q of de knop TURBO: vijf seconden keihard, zes seconden bijkomen; `X.turbo` in `js/nieuw_fietsen.js`) en geen radio meer op de fiets.

Stadsrand: `js/r3d_rand.js` bouwt de zichtbare muur op de botsgrens van elke stad (De Kets, Tilly en Eindje elk een eigen stijl, met poorten bij de uitvalswegen). Dezelfde muur staat op de minimap (`roads.js`) en schuin raken laat een auto erlangs schuren (`langsRand` in `game.js`). Per stad wisselt de muur af met kippengaas met prikkeldraad, bouwhekken en houten weidehekken; welk stuk waar staat pas je aan in `GT.RANDPLAN` in `roads.js`.

Varen: `js/nieuw_vaart.js` bevat de schuiten in Tilly (varen, aanleggen, uitstappen op de kant) en de extra missie Smokkelvaart van Natte Nico; alle teksten staan bij `V.TX` en `V.MISSIE`. De brug over het kanaal is opgehoogd (`hoog` in `city_tilly.js`, `M.bult` in `roads.js`).

Dansmodus: `js/nieuw_dans.js`, op de Groene Heer met F, Q of de knop DANS. Hij zoekt het tempo zelf op in de bas van Radio Arge. Zonder muziek houdt hij 96 tellen per minuut aan.

Een nieuwe versie plaatsen: bestanden vervangen, en in `sw.js` het nummer in `gtarge-v49` met één ophogen.

## Aanpassen

| Wat | Waar |
|---|---|
| Missies, dialogen, grappen, namen van personages | `js/content.js` |
| Winkels en hun producten | `js/ui.js` (functie `items`) |
| Stratenplannen, gebouwen, waar winkels staan | `js/city_kets.js`, `js/city_tilly.js`, `js/city_eindje.js` (de bouwer zelf: `js/roads.js`) |
| Auto's (snelheid, grip) | `js/sprites.js` (`GT.CARS`) |
| Politie, wanted-niveaus, wapens | `js/game.js` |
| Radio Arge.: tracks toevoegen of verplaatsen, cassettes verstoppen | `js/tracks.js` (en de bandjes zelf: `js/radio.js`) |
| Geluidseffecten, motor, sirene, rap-beat, ambiance | `js/audio.js` |
| Springen, Crackschuur-spullen, trip, klapperjonko, droomauto | `js/extras.js` |
| 3D-weergave | `js/r3d_toon.js` (stijl, licht, contouren), `js/r3d_world.js` en `js/r3d_stad.js` (gebouwen), `js/r3d_people.js`, `js/r3d_cars.js` |
| Fietsen, handdoek en poort, campus, uitgaan (winkels en teksten) | `js/nieuw_fietsen.js`, `js/nieuw_acties.js`, `js/nieuw_campus.js`, `js/nieuw_uitgaan.js` |
| Hitstop, stof, snelheidslijnen, schudden | `js/feel.js` |
| Kleuren en HUD | `style.css` |
| Titellogo | `assets/title-gtarge-nieuw.svg`; het vorige terugzetten staat uitgelegd in `index.html` (zoek op "oude titellogo terug?") |
| Logo van de ontwikkelaar | `assets/arge-logo.svg` (origineel bestand, ongewijzigd) |

De naam van de hoofdpersoon staat als tekst in `js/content.js` en `js/ui.js` en is met zoeken-en-vervangen aan te passen.

## Technisch

Puur statisch: `index.html`, `style.css`, `manifest.webmanifest`, `sw.js` (offline), en de scripts in `js/`. Geen build en geen server nodig voor het spel zelf (de muziek speelt wel alleen via http(s), dus gebruik `python3 -m http.server` of GitHub Pages; direct vanuit `file://` zwijgt de radio-overgang soms).

- **three.js** (r159, MIT-licentie) staat meegeleverd in `js/vendor/` (`three.min.js`, licentie in `three.LICENSE.txt`). Alle gebouwen, auto's en personages worden in code opgebouwd uit simpele vormen (afgeronde blokken, cilinders en bollen); er zijn geen 3D-modellen of afbeeldingen nodig (alleen de logo's, het lettertype en de muziek).
- Zonder WebGL (of als de grafische context verloren gaat) valt het spel stilletjes terug op een eenvoudige vlakke noodweergave (de landkaart van bovenaf), zodat het niet vastloopt. Komt het 3D-beeld terug, dan gaat het spel daar vanzelf mee verder. Daar is geen keuze meer voor.
- **Muziek** staat in `assets/music/` (7 mp3-bestanden, samen ongeveer 18 MB). Let op: alles wat in de map staat is voor iedereen te downloaden die de site opent. 'Onuitgebracht' is dus alleen een spelmechanisme (een slot in het spel), geen beveiliging. Wil je een nummer echt geheimhouden, zet het dan niet online.
- De onuitgebrachte nummers zijn teruggebracht naar 128 kbps mp3; de overige tracks zijn ongewijzigd (alleen omslag/metadata verwijderd). Het volume van alle tracks is bijgesteld naar dezelfde luidheid (zie `gain` in `js/tracks.js`).
- Getest in Chrome (desktop en mobiele emulatie met aanraakbediening); gebruikt alleen standaard webtechniek (WebGL, Web Audio, pointer events), dus andere moderne browsers horen ook te werken. Op oudere telefoons kan de 3D-weergave zwaar zijn; het spel verlaagt dan zelf de scherpte. Helpt dat niet genoeg, kies dan de camera *recht*.

## Nieuw nummer aan Radio Arge. toevoegen

1. Zet het mp3-bestand in `assets/music/`.
2. Voeg in `js/tracks.js` een regel toe met `id`, `file`, `title`, `artist` en `cat` (`'oud'`, `'nieuw'` of `'onuitgebracht'`). Met `gain` (in dB) stel je het volume bij.
3. Een onuitgebracht nummer krijgt daarnaast `unlock: { city, anchor:[tegelx, tegely], hint }`: op die plek in die stad (de dichtstbijzijnde grasstrook of strand) ligt het bandje.
4. Voeg het bestand toe aan de lijst in `sw.js` alleen als je het wilt laten cachen (standaard niet).

## Savegames

Savegames uit oudere versies laden gewoon. Geld, missies, wapens, kleren, döners, garage en ontgrendelde steden blijven staan. Je begint altijd bij het vaste beginpunt van de stad waar je was.

- Voetbal bij Berndijk: bij de bal wordt de actieknop Dribble (E of de knop vasthouden), tijdens het dribbelen Schiet (loslaten). Het schot gaat op hoofdhoogte, ook op straat; wie hem tegen zijn hoofd krijgt valt om. Twee keepers, juichende spelers en wissels. Raakt de bal kwijt, dan ligt hij vanzelf weer op de middenstip.
- Tilly: de splitsing van de grachten is open water; kademuren staan alleen nog langs de oever.
- Dansmodus rustiger: alleen de neus van de Groene Heer gaat op en neer op de maat, de achterkant blijft liggen. Bij snelle nummers eens per twee tellen.
- Ouwe Mesttrekker: in elke stad staat er nu altijd een (De Kets bij het park, Tilly en Eindje op de parkeerplaats). Wat achter je staat krijgt een gele ring, groen als je kunt koppelen; de camera gaat omhoog zodat je het ziet, en mensen blijven staan. Nieuwe tekst bij het instappen: Rij achteruit tegen een voertuig of een persoon en haak hem aan.
- Reclamebord bij Gekke Ahmet: Van dürüm word je niet döner.
- Richtcirkel bij het dribbelen: in de goal links of rechts (waar je naartoe kijkt), hoog van ver en laag van dichtbij; bij mensen voor het hoofd. Geel = in de buurt, groen = vast, dan gaat de bal daarheen.
- In de goal zwabbert de richtcirkel: groen gaat erin, rood gaat naast of over. Van ver zwabbert hij meer. De keepers houden er heel af en toe per ongeluk een tegen.
- IJsbaan Tilly Trappers [NIEUW, werknaam] naast de weg van Tilly naar Eindje: twee ploegen, altijd twee spelers in gevecht met vuist of stick. Sla een speler neer en pak zijn IJshockeystick: een gewoon wapen dat overal werkt (js/nieuw_ijshockey.js, js/r3d_ijs.js).
- Vliegende schotel [NIEUW]: na het uitspelen blijkt het gebouw op de campus van Eindje een vliegende schotel. Instappen onder de schijf (E/ACTIE), vrij vliegen boven de stad, laser met spatie (F en Q werken ook) of de knop LASER, landen in de groene ringen of terug op de poten (js/nieuw_schotel.js). Werkt ook in savegames waarin het spel al uitgespeeld is.
- Schotelscène en lichtbundel [NIEUW]: na het uitspelen, zodra je in Eindje loopt, wordt de schotel in een kort filmpje wakker (tik of toets = overslaan). Daarna staat er een lichtbundel boven die in heel Eindje te zien is zolang de schotel op zijn poten staat.
- Poppodium O13 in Tilly en de extra missie 'Uitverkocht' [NIEUW]: komt vrij na 'Het Decor Moet Mee'. Praat met Roadie Rinus voor de deur, ga naar binnen en kijk hoe je optreedt (ruim een halve minuut, tik rechtsonder of druk op E = overslaan). Daarna kun je er zo vaak optreden als je wilt. Het spel kiest per nummer zelf het hardste stuk, ook als je een mp3 later vervangt. Zelf kiezen: zet in js/tracks.js bij het nummer podium: [62, 118] (seconden; het tweede getal is voor de snelle wissels).
