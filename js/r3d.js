/* GTArge - 3D-renderer: tekent de spelwereld op volle schermscherpte (cel-shaded, met contouren).
   Spraakwolkjes, borden en andere tekst blijven pixelart: die staan op een apart doek van ongeveer 640 x 360 dat erboven ligt.
   RW/RH zijn de maten van dat doek (daar rekent ook de camera mee), PW/PH de echte pixels van het 3D-beeld.
   Het spel zelf (botsingen, missies, AI) blijft 2D; hier wordt alleen de weergave anders. */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE, T = 16, S = GT.S;
  const R = (GT.r3d = GT.r3d || {});

  const PITCH = 52 * Math.PI / 180, FOV = 26, UPP = 0.5; // UPP = wereld-eenheden per renderpixel (midden van het scherm)
  const SIN = Math.sin(PITCH), COS = Math.cos(PITCH);
  let YAW = 0, SY = 0, CY = 1; // camerahoek: 0 = recht van achteren, 38 = schuin; de wereld is YAW graden gedraaid t.o.v. het scherm
  const SKEW = 38 * Math.PI / 180;
  const DICHT = 0.56, SPIT = 34 * Math.PI / 180, SC = { x: 0, z: 0, init: true };   // schuine camera: dichterbij en iets lager dan 'recht' (tussen recht en derde persoon in); SC = eigen kijkpunt
  R.camMode = 'recht';   // 'recht' | 'schuin' | 'derde' (third-person: achter het personage/voertuig, draait mee met de kijkrichting)
  const CAMKEY = (window.GT_OPSLAG || 'gtarge') + '.cam';
  const FOV_TP = 62, TP = { h: -Math.PI / 2, init: true, d: -1, sky: null, bg0: null, off: 0, pit: 0, vrij: 0 };
  const applyLens = () => { if (!camera) return; const tp = R.camMode === 'derde'; camera.fov = tp ? FOV_TP : FOV; camera.near = tp ? 5 : 40; camera.far = tp ? 2600 : 1600; camera.updateProjectionMatrix(); };
  R.setCam = function (mode, tijdelijk) {   // tijdelijk: de vliegende schotel vliegt altijd in third-person en zet daarna je eigen stand terug
    if (!tijdelijk && GT.ufo && GT.ufo.inLucht()) return;
    R.camMode = mode === 'schuin' ? 'schuin' : mode === 'derde' ? 'derde' : 'recht';
    if (R.camMode === 'derde') TP.init = true;
    else { YAW = R.camMode === 'schuin' ? SKEW : 0; SY = Math.sin(YAW); CY = Math.cos(YAW); SC.init = true; }
    applyLens();
    if (!tijdelijk) try { localStorage.setItem(CAMKEY, R.camMode); } catch (e) { /* geen opslag: dan blijft het bij deze sessie */ }
    if (R.updView) R.updView();
  };
  let SHR = 210;   // halve breedte van het schaduwgebied rond het kijkpunt (derde persoon: kleiner, want daar sta je er bovenop)
  const Q = { dpr: 2, shadow: 3072, step: 0 };
  let renderer = null, scene, camera, sun, amb, cv3 = null, ov = null, octx = null, wrap = null;
  let world = null, worldKey = null, RW = 640, RH = 360, PW = 1280, PH = 720, CW = 1280, CH = 720, ok = false, qual = 1;
  const tgt = new THREE.Vector3(), tmp = new THREE.Vector3(), eye = new THREE.Vector3(), look = new THREE.Vector3();
  try { const m = localStorage.getItem(CAMKEY); if (m === 'schuin' || m === 'derde') R.setCam(m); } catch (e) { /* idem */ }
  R.size = () => ({ w: RW, h: RH });
  /* scherm <-> wereld: scherm-vector (rechts, omlaag) -> wereld-vector; identiteit in 2D */
  Object.defineProperty(GT, 'camYaw', { get: () => (GT.gfx3d && ok ? YAW : 0), configurable: true });
  Object.defineProperty(GT, 'camTP', { get: () => !!(GT.gfx3d && ok && R.camMode === 'derde'), configurable: true });
  GT.scr2world = (sx, sy) => (GT.gfx3d && ok ? { x: sx * CY + sy * SY, y: -sx * SY + sy * CY } : { x: sx, y: sy });
  GT.world2scr = (x, y) => (GT.gfx3d && ok ? { x: x * CY - y * SY, y: x * SY + y * CY } : { x, y });

  R.supported = function () {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  };

  R.init = function (canvas3d, overlay) {
    cv3 = canvas3d; ov = overlay; octx = ov.getContext('2d'); octx.imageSmoothingEnabled = false;
    wrap = cv3.parentNode;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
    } catch (e) { renderer = null; return false; }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(1);
    const small = Math.min(screen.width, screen.height) < 700 || /Android|iPhone|iPad/i.test(navigator.userAgent);
    qual = small ? 0 : 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;   // de eigen filter uit r3d_toon.js maakt er een strakke, gladde rand van
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1c2a1a);
    camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 40, 1600);
    applyLens();
    amb = new THREE.AmbientLight(0xffffff, Math.PI);   // effen omgevingslicht: een verloop zou de harde lichttrappen verzachten
    scene.add(amb);
    sun = new THREE.DirectionalLight(0xfff0d0, 1.0);
    sun.castShadow = true;
    R.small = small; Q.dpr = small ? 1.5 : 2; Q.max = small ? 3 : 2; Q.shadow = small ? 2048 : 3072;
    sun.shadow.mapSize.set(Q.shadow, Q.shadow);
    const sc = sun.shadow.camera; sc.left = -SHR; sc.right = SHR; sc.top = SHR; sc.bottom = -SHR; sc.near = 20; sc.far = 1200;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.3;
    scene.add(sun); scene.add(sun.target);
    R.shadowTexel = 2 * SHR / Q.shadow;
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ok = false; }, false);   // even niets tekenen; de browser geeft het beeld vanzelf terug
    renderer.domElement.addEventListener('webglcontextrestored', () => { ok = true; GT.setGfx && GT.setGfx('3d'); GT.herteken = 1.2; }, false);   // de videokaart geeft het beeld terug: gewoon weer verder in 3D
    ok = true;
    R.resize();
    return true;
  };

  R.resize = function () {
    if (!ok) return;
    const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
    // het tekstdoek: hele vergrotingsfactor, dus egale pixels
    const pw = iw * dpr, ph = ih * dpr;
    let k = Math.max(1, Math.round(ph / 350));
    while (ph / k > 420 && k < 12) k++;
    while (ph / k < 280 && k > 1) k--;
    let rw = Math.floor(pw / k), rh = Math.floor(ph / k);
    // beeldverhouding begrenzen (zwarte balken bij heel brede schermen)
    rw = Math.min(rw, Math.round(rh * 3.4));   // ook een liggende telefoon met adresbalk (circa 2,75 : 1) wordt helemaal gevuld
    RW = rw; RH = rh; ov.width = RW; ov.height = RH;
    CW = RW * k / dpr; CH = RH * k / dpr;
    wrap.style.width = CW + 'px'; wrap.style.height = CH + 'px';
    R.setRes();
    camera.aspect = RW / RH;
    R.dist = RH * UPP / (2 * Math.tan(FOV * Math.PI / 360));
    camera.updateProjectionMatrix();
    // virtuele kijkgrootte voor het volgen van de camera (spel-logica rekent in wereldeenheden)
    R.updView = () => { if (R.camMode === 'derde') { GT.view.w = GT.view.h = 400; return; } if (R.camMode === 'schuin') { GT.view.w = GT.view.h = Math.max(280, Math.hypot(RW * UPP, RH * UPP / Math.sin(SPIT)) * DICHT * 1.15); return; } const w0 = RW * UPP, h0 = RH * UPP / SIN; GT.view.w = w0 * CY + h0 * SY; GT.view.h = w0 * SY + h0 * CY; }; // omhullende van het gedraaide beeld (spawn/cull-logica)
    R.updView();
    octx.imageSmoothingEnabled = false;
  };

  /* het 3D-beeld zelf: echte schermpixels, met een bovengrens (Q.dpr) die bij een trage telefoon vanzelf lager wordt */
  R.setRes = function () {
    const f = Math.min(window.devicePixelRatio || 1, Q.dpr);
    renderer.setPixelRatio(1); renderer.setSize(Math.round(CW * f), Math.round(CH * f), false);
    PW = cv3.width; PH = cv3.height; R.toon.shared.uRes.value.set(PW, PH);
    if (post.rt) { ['rt', 'a', 'b'].forEach((k) => { if (post[k]) { post[k].dispose(); post[k] = null; } }); post.on = false; }
  };
  /* automatisch afschalen: eerst de scherpte, dan de schaduw, dan de contour van kleine dingen. Eén stap per keer, met een pauze ertussen */
  const autoQ = { t: 0, n: 0, sum: 0, wait: 3 };
  R.stats = () => ({ scherp: Math.round(100 * Math.min(1, PH / Math.max(1, CH * (window.devicePixelRatio || 1)))), fps: autoQ.fps || 0, stap: Q.step, traag: R.traag || 0, kaart: (R._gpu = R._gpu || (() => { try { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/^ANGLE \(|\)$/g, '').replace(/ Direct3D.*$/, '').replace(/ \(0x.*?\)/, '').slice(0, 60); } catch (x) { return '?'; } })()), px: PW + 'x' + PH, schaduw: Q.shadow });
  R.autoScale = true;
  let resNodig = false;   // een andere scherpte maakt het doek leeg. Daarom pas aan het begin van het volgende beeld, vlak voor het tekenen; anders zie je een zwarte flits
  function scale(rdt) {
    autoQ.n++; autoQ.sum += rdt; if (autoQ.sum < 1.5) return;
    const fps = autoQ.n / autoQ.sum; autoQ.n = 0; autoQ.sum = 0; autoQ.fps = fps;
    if (autoQ.wait > 0) { autoQ.wait--; return; }
    // telefoon: begint op halve scherpte en klimt naar de echte schermpixels zolang het beeld soepel blijft; zakt het in, dan een stap terug en daar blijven
    if (R.small && R.autoScale && !document.hidden && Q.step === 0) {
      const top = Math.min(window.devicePixelRatio || 1, Q.max);
      // pas zakken als het drie metingen achter elkaar (ruim vier seconden) hapert; een losse hapering telt niet. Na een halve minuut soepel mag hij het nog twee keer proberen
      Q.laag = fps < 50 ? (Q.laag || 0) + 1 : 0; Q.goed = fps >= 55 ? (Q.goed || 0) + 1 : 0;
      if (Q.vast && Q.goed >= 20 && (Q.keer || 0) < 3) Q.vast = false;
      if (Q.laag >= 3 && Q.dpr > 1.5) { Q.dpr = Math.max(1.5, Q.dpr - 0.75); Q.vast = true; Q.keer = (Q.keer || 0) + 1; Q.laag = Q.goed = 0; autoQ.wait = 1; resNodig = true; return; }
      if (Q.laag && Q.laag < 3) return;
      if (fps >= 55 && !Q.vast && Q.dpr < top) { Q.dpr = Math.min(top, Q.dpr + 0.75); autoQ.wait = 1; resNodig = true; return; }
    }
    // komt het beeld niet mee, dan eerst het minst zichtbare: verre poppetjes om de paar beelden verversen en zonder slagschaduw. Loopt het weer ruim, dan gaat dat terug
    if (R.autoScale && !document.hidden) { if (fps < 48 && fps > 1 && !R.traag) { R.traag = 1; autoQ.wait = 1; return; } if (fps > 58 && R.traag && Q.step === 0 && (Q.terug = (Q.terug || 0) + 1) > 12) { R.traag = 0; Q.terug = -40; } }
    if (!R.autoScale || document.hidden || fps > 42 || fps < 1 || Q.step >= 5) return;
    Q.step++; autoQ.wait = 2;
    if (Q.step <= 3) { Q.dpr = Math.max(0.75, Math.min(Q.dpr, window.devicePixelRatio || 1) * 0.82); resNodig = true; }
    else if (Q.step === 4) { Q.shadow = Q.shadow / 2; sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } R.shadowTexel = 2 * SHR / Q.shadow; }
    else R.toon.setLines('groot');
  }

  /* dag/nacht: kleur en richting van zon en omgevingslicht */
  let LT = null;
  function lighting() {
    const hr = S.t, L = (LT = R.toon.light(hr)), night = GT.nightFactor();
    // zonshoogte: laag en lang in de avond, 's nachts neemt de maan het over
    const up = hr > 6 && hr < 20.5 ? Math.sin(Math.PI * (hr - 6) / 14.5) : 0;
    const elev = (night > 0.6 ? 46 : 20 + 26 * up) * Math.PI / 180;
    const az = 2.55; // zon staat linksonder (zuidwest): zuidgevels zijn verlicht, schaduwen vallen naar rechtsboven
    tmp.set(Math.cos(az) * Math.cos(elev), Math.sin(elev), Math.sin(az) * Math.cos(elev));
    sun.color.setRGB(L.sun[0], L.sun[1], L.sun[2]); sun.intensity = Math.PI;
    amb.color.setRGB(L.amb[0], L.amb[1], L.amb[2]); amb.intensity = Math.PI;
    if (GT.optreden.bezig && GT.optreden.licht) GT.optreden.licht(sun, amb, tmp);   // [NIEUW] zaallicht van O13
    return tmp;
  }

  /* ---------- nabewerking: alleen nog voor het trip-effect; anders wordt direct naar het scherm getekend ---------- */
  const post = { on: false, rt: null, a: null, b: null, cur: 0, mat: null, copy: null, scene: null, cam: null };
  const POST_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const POST_F = [
    'precision highp float; precision highp sampler2D;',
    'varying vec2 vUv; uniform sampler2D tC, tP; uniform vec2 uPx; uniform float uTrip, uTime, uGhost, uFade;',
    'vec3 hue(vec3 c, float a){ vec3 k = vec3(0.57735); float co = cos(a), si = sin(a); return c*co + cross(k, c)*si + k*dot(k, c)*(1.0-co); }',
    'void main(){',
    '  vec2 uv = vUv; float T = uTrip;',
    '  if (T > 0.001) { vec2 c = uv - 0.5; uv = c*(1.0 - 0.04*T*sin(uTime*1.3)) + 0.5; uv += T*vec2(0.007*sin(uv.y*17.0 + uTime*2.1), 0.007*cos(uv.x*13.0 + uTime*1.7)); }',
    '  vec3 col = texture2D(tC, uv).rgb;',
    '  if (T > 0.001) { vec2 ab = vec2(uPx.x*(2.0+4.0*T), 0.0); col.r = texture2D(tC, uv + ab).r; col.b = texture2D(tC, uv - ab).b; }',
    '  if (T > 0.001) {',
    '    col = hue(col, uTime*0.7*T + 0.6*T*sin(uTime*0.9));',
    '    float g = dot(col, vec3(0.3, 0.59, 0.11)); col = mix(vec3(g), col, 1.0 + 0.9*T);',
    '    col = mix(col, texture2D(tP, uv + vec2(0.0015, 0.001)*sin(uTime)).rgb, uGhost);',
    '    float vg = length(vUv - 0.5); col *= 1.0 - T*smoothstep(0.35 - 0.05*sin(uTime*1.1), 0.85, vg)*0.7;',
    '  }',
    '  gl_FragColor = vec4(col*uFade, 1.0);',
    '}',
  ].join('\n');
  function makePost() {
    try {
      post.on = false;
      if (!renderer) return;
      ['rt', 'a', 'b'].forEach((k) => { if (post[k]) { post[k].dispose(); post[k] = null; } });
      const mkRT = (main) => new THREE.WebGLRenderTarget(PW, PH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: main, stencilBuffer: false, samples: main && renderer.capabilities.isWebGL2 ? 4 : 0 });
      post.rt = mkRT(true); post.a = mkRT(false); post.b = mkRT(false);
      if (!post.mat) {
        post.mat = new THREE.ShaderMaterial({ vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tP: { value: null }, uPx: { value: new THREE.Vector2(1, 1) }, uTrip: { value: 0 }, uTime: { value: 0 }, uGhost: { value: 0 }, uFade: { value: 1 } } });
        post.copy = new THREE.ShaderMaterial({ vertexShader: POST_V, fragmentShader: 'precision highp float; precision highp sampler2D; varying vec2 vUv; uniform sampler2D tC; void main(){ gl_FragColor = vec4(texture2D(tC, vUv).rgb, 1.0); }', depthTest: false, depthWrite: false, uniforms: { tC: { value: null } } });
        post.scene = new THREE.Scene(); post.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        post.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post.mat); post.quad.frustumCulled = false; post.scene.add(post.quad);
      }
      post.mat.uniforms.uPx.value.set(1 / RW, 1 / RH);   // kleurverschuiving in 'oude' pixels, dus op elk scherm even breed
      post.on = true;
    } catch (e) { post.on = false; if (window.console) console.warn('nabewerking uit:', e); }
  }
  function renderPost(cam, fade) {
    cam = cam || camera;
    const U = post.mat.uniforms, trip = Math.max(0, Math.min(1, S.trip || 0)) * 0.82, t = performance.now() / 1000;
    renderer.setRenderTarget(post.rt); renderer.render(scene, cam);
    U.tC.value = post.rt.texture; U.uFade.value = fade == null ? 1 : fade;
    U.uTrip.value = trip; U.uTime.value = t; U.uGhost.value = 0.55 * trip;
    post.quad.material = post.mat;
    if (trip > 0.01) {
      const out = post.cur ? post.b : post.a, prev = post.cur ? post.a : post.b; U.tP.value = prev.texture;
      renderer.setRenderTarget(out); renderer.render(post.scene, post.cam);
      post.copy.uniforms.tC.value = out.texture; post.quad.material = post.copy;
      renderer.setRenderTarget(null); renderer.render(post.scene, post.cam); post.cur ^= 1;
    } else { U.tP.value = post.rt.texture; renderer.setRenderTarget(null); renderer.render(post.scene, post.cam); }
  }

  R.setCity = function (M) {
    const key = M.id;
    if (worldKey === key && world) return;
    if (world) { scene.remove(world.group); world.dispose && world.dispose(); }
    const t0 = performance.now();
    world = R.buildWorld(M); worldKey = key;
    scene.add(world.group);
    R.world = world;
    R.buildMs = Math.round(performance.now() - t0);
    R.afterCity && R.afterCity(M);
  };

  /* third-person: de camerahoek volgt de kijkrichting. Auto: de neus (met wat vertraging, dan zie je hem driften).
     Te voet: alleen als je beweegt draait de camera mee in de richting waarin je loopt; achteruit lopen (naar de camera toe) draait niet. */
  const normH = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  R.tpKijk = () => ({ h: TP.h, off: TP.off, pit: TP.pit });
  R.tpUpdate = function (dt) {
    if (R.camMode === 'schuin' && ok && S.p) {   // volgt de speler vloeiend; slepen draait hem rond en hij blijft staan zoals je hem zet
      const c = S.p.car, P0 = GT.ppos(), M = S.M, x = P0.x + (c ? Math.cos(c.ang) * c.sp * 0.16 : 0), z = P0.y + (c ? Math.sin(c.ang) * c.sp * 0.16 : 0) - 4, K0 = GT.kijk;
      if (SC.init || Math.hypot(x - SC.x, z - SC.z) > 200) { SC.x = x; SC.z = z; SC.init = false; } else { const k = Math.min(1, dt * (c ? 4 : 6)); SC.x += (x - SC.x) * k; SC.z += (z - SC.z) * k; }
      SC.x = GT.clamp(SC.x, 40, M.pw - 40); SC.z = GT.clamp(SC.z, 40, M.ph - 40);
      if (K0 && (K0.dx || K0.dy)) { YAW = normH(YAW - K0.dx * 3.4 / Math.max(320, Math.min(innerWidth, 1100))); SY = Math.sin(YAW); CY = Math.cos(YAW); K0.dx = K0.dy = 0; }
      return;
    }
    if (R.camMode !== 'derde' || !ok || !S.p) return;
    const P = S.p, car = P.car;
    if (TP.init) {
      TP.init = false; TP.off = TP.pit = 0;
      TP.h = car ? car.ang : (P.fx || P.fy ? Math.atan2(P.fy, P.fx) : -Math.PI / 2); TP.d = -1;
    } else if (car) {
      if (car.sp > -14) TP.h += GT.angDiff(TP.h, car.ang) * Math.min(1, dt * 3.2);
    } else if (P.anim > 0 && !(TP.vrij > 0)) {
      const d = GT.angDiff(TP.h, Math.atan2(P.fy, P.fx));
      TP.h += GT.clamp(1.25 * Math.sin(d), -2, 2) * dt;
    }
    // zelf rondkijken: slepen draait de camera. Te voet blijft hij zo staan (en loop je die kant op); in een voertuig draait hij tijdens het rijden vanzelf terug achter de auto
    const K = GT.kijk;
    if (K) {
      if (K.dx || K.dy) { const g = 3.4 / Math.max(320, Math.min(innerWidth, 1100)); if (car) TP.off = normH(TP.off + K.dx * g); else TP.h += K.dx * g; TP.pit = GT.clamp(TP.pit + K.dy * g * 0.8, -0.45, 0.85); K.dx = K.dy = 0; }
      if (K.id != null) TP.vrij = 0.9; else TP.vrij = Math.max(0, TP.vrij - dt);
      const rijdt = car ? Math.abs(car.sp) > 25 : P.anim > 0;
      if (!car && TP.off) { TP.h += TP.off; TP.off = 0; }
      if (!TP.vrij && rijdt) { const t = Math.min(1, dt * 2.2); if (car) TP.off -= TP.off * t; TP.pit -= TP.pit * t; }
    }
    const hh = TP.h + TP.off; SY = -Math.cos(hh); CY = -Math.sin(hh); YAW = Math.atan2(SY, CY);
  };
  /* sprite-basis van de camera (rechts, omhoog, naar de kijker toe): billboards kijken zo naar elke camera */
  R.bb = [1, 0, 0, 0, Math.cos(PITCH), -Math.sin(PITCH), 0, Math.sin(PITCH), Math.cos(PITCH)];
  const setBB = (cam) => { R.oog = cam; const e = cam.matrixWorld.elements; R.bb = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]; };
  /* luchtkoepel voor de third-person-camera: twee egale kleurbanden met strakke tekenfilmwolken; de mist krijgt de kleur van de horizon */
  function skyCanvas() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'), rnd = GT.seeded(23);
    // rood kanaal = wolk, groen = schaduwkant van de wolk; de rest blijft doorzichtig
    for (let i = 0; i < 30; i++) {
      const hoog = Math.pow(rnd(), 1.5), y = 388 - hoog * 190, x = rnd() * 2048, w = 34 + rnd() * 46 + hoog * 60, n = 5 + ((rnd() * 4) | 0), puf = [];
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; puf.push([x + (t - 0.5) * w * 1.7, y - Math.sin(t * Math.PI) * w * 0.2 * (0.6 + rnd() * 0.7), w * (0.13 + 0.17 * Math.sin(t * Math.PI))]); }
      for (const dx of [-2048, 0, 2048]) {
        g.save(); g.beginPath(); g.rect(0, 0, 2048, y + w * 0.06); g.clip();
        g.fillStyle = '#ff0000'; puf.forEach((q) => { g.beginPath(); g.arc(q[0] + dx, q[1], q[2], 0, 7); g.fill(); });
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffff00';
        puf.forEach((q, k) => { g.beginPath(); g.ellipse(q[0] + dx, y + w * 0.1, q[2] * 1.15, w * (k % 2 ? 0.17 : 0.22), 0, 0, 7); g.fill(); });
        g.globalCompositeOperation = 'source-over'; g.restore();
      }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;   // geen mipmaps: op de naad van de lucht (recht naar het westen) pakte de videokaart anders de kleinste, lege versie en zag je een streep in de lucht
  }
  function tpSky() {
    if (!TP.sky) {
      TP.fog = new THREE.Fog(0xffffff, 330, 900);
      TP.sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: skyCanvas() }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, cs: { value: new THREE.Color() }, sh: { value: 0 }, st: { value: 0 } },
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',   // altijd achteraan, ook als het zicht korter staat
        fragmentShader: [
          'varying vec3 vP; uniform sampler2D t; uniform vec3 top, hor, cl, cs; uniform float sh, st;',
          'float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }',
          'void main(){ vec3 d = normalize(vP); float e = asin(clamp(d.y, -1.0, 1.0)); float a = atan(d.z, d.x) / 6.28318;',
          '  float k = clamp(e / 1.0, 0.0, 1.0); k = floor(pow(k, 0.7) * 7.0 + 0.5) / 7.0; vec3 c = mix(hor, top, k);',
          '  if (st > 0.02 && e > 0.05) { vec2 g = vec2(a * 260.0, e * 60.0), i = floor(g); float r = h2(i); vec2 f = fract(g) - 0.5; if (r > 0.93 && length(f * vec2(cos(e), 1.0)) < 0.09 + 0.1 * fract(r * 77.0)) c = mix(c, vec3(1.0, 0.97, 0.86), st); }',
          '  vec4 w = texture2D(t, vec2(a + sh, clamp(e / 1.05 + 0.2, 0.0, 1.0))); float m = smoothstep(0.42, 0.58, w.r);',
          '  c = mix(c, mix(cl, cs, smoothstep(0.42, 0.58, w.g)), m); gl_FragColor = vec4(c, 1.0); }'].join('\n') });
      TP.sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 20), TP.sm); TP.sky.frustumCulled = false; TP.sky.renderOrder = -10; scene.add(TP.sky);
    }
    const u = TP.sm.uniforms, L = LT || R.toon.light(S.t), n = GT.nightFactor(), dag = 1 - n;
    u.top.value.setRGB(L.top[0] / 255, L.top[1] / 255, L.top[2] / 255); u.hor.value.setRGB(L.hor[0] / 255, L.hor[1] / 255, L.hor[2] / 255);
    u.cl.value.setRGB(0.3 + 0.7 * dag, 0.3 + 0.68 * dag, 0.5 + 0.5 * dag); u.cs.value.setRGB(L.hor[0] / 255 * 0.62 + 0.28 * dag, L.hor[1] / 255 * 0.62 + 0.27 * dag, L.hor[2] / 255 * 0.62 + 0.36 * dag);
    u.sh.value = S.time * 0.0004; u.st.value = GT.clamp((n - 0.35) * 2.2, 0, 1);
    TP.fog.color.copy(u.hor.value);
  }
  let lastRT = 0;

  R.render = function () {
    if (!ok) return;
    const M = S.M; if (!M) return;
    if (resNodig) { resNodig = false; R.setRes(); }
    R.setCity(M);
    if (title.on) { title.on = false; scene.fog = null; scene.background = title.bg; }
    const sh = S.shake, FL = GT.feel, schud = (as) => (FL ? FL.schud(as) : Math.random() - 0.5);   // F4: vloeiend schudden, zie feel.js
    const nowT = performance.now(), rdt = Math.min(0.1, (nowT - lastRT) / 1000 || 0.016); lastRT = nowT;
    if (!TP.bg0) TP.bg0 = scene.background; world.group.visible = !GT.optreden.bezig;
    if (R.camMode === 'derde') {
      // ---- third-person: camera achter en boven het personage/voertuig, kijkt vooruit ----
      const P = GT.ppos(), car = S.p.car, sp = car ? Math.abs(car.sp || 0) : 0, spk = Math.min(1, sp / 170);
      const fx = -SY, fz = -CY, ax = P.x, az = P.y, uf = car && car.type === 'ufo' ? GT.ufo.camera(car) : null, gy = uf ? car.hoog : car && car.laag ? 0 : R.groundH(M, ax, az);
      const cl = car ? (GT.CARS[car.type] || { l: 24 }).l : 0;
      { const wil = car && car.type === 'tractor' && !car.wreck && !car.tow && (S.trekMik || car.sp < -4) ? 1 : 0; TP.ach = (TP.ach || 0) + (wil - (TP.ach || 0)) * Math.min(1, rdt * 2.6); if (!car) TP.ach = 0; }   // [NIEUW] trekker: hoger en naar achteren, zodat je ziet wat er achter de trekhaak staat
      const D = uf ? uf.D : car ? 38 + cl * 1.1 + 34 * spk + 42 * TP.ach : 46, H = uf ? uf.H : car ? 27 + cl * 0.25 + 8 * spk + 26 * TP.ach : 21, L = uf ? uf.L : car ? (46 + 34 * spk) * (1 - 0.8 * TP.ach) : 30, Ht = uf ? uf.Ht : car ? 4 : 5;
      // niet door gebouwen en boomkruinen heen kijken: loop de lijn achter het personage af en stop vlak voor het eerste massieve punt.
      // Is er te weinig ruimte (rug tegen een muur), dan schuift de camera niet in het lichaam maar omhoog: steeds meer van bovenaf (zoals de 'recht'-camera).
      const MG = 3, WT = GT.TL.WATER, sol = (x, z) => { if (M.hit) return M.hit(x, z, true); const tx = Math.floor(x / 16), ty = Math.floor(z / 16); if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return true; const i = ty * M.w + tx; return M.solid[i] === 1 && M.tiles[i] !== WT; };   // water is niet massief: boven een meer (hovercraft) kijkt de camera gewoon over het water
      const clear = (x, z) => !sol(x, z) && !sol(x + MG, z) && !sol(x - MG, z) && !sol(x, z + MG) && !sol(x, z - MG);
      let d = D, muur = false; const OV = M.hit ? 8 : 0;   // OV: ruimte voor dakranden en luifels, die steken over de muur heen
      if (!uf) for (let t = 2; t <= D + OV; t += 2) if (!clear(ax - fx * t, az - fz * t)) { d = t - 2; for (let h = 1; h > 0.1; h /= 2) if (clear(ax - fx * (d + h), az - fz * (d + h))) d += h; d = Math.min(D, Math.max(Math.min(d, 6), d - OV)); muur = d < D; break; }
      // alleen een muur zet de camera meteen dichterbij; kortere afstand door snelheid verliezen gaat vloeiend (anders hapert het bij gas loslaten)
      if (uf && TP.d < 80) TP.d = D;
      if (TP.d < 0 || (muur && d < TP.d)) TP.d = d; else TP.d += (d - TP.d) * Math.min(1, rdt * 3);
      const lift = uf ? 0 : (D - TP.d) * (car ? 0.6 : 0.9), Lk = L * (0.45 + 0.55 * (TP.d / D));   // hoe meer de camera omhoog moet, hoe dichter het kijkpunt bij het personage (blijft in beeld)
      const sx = sh ? schud(0) * sh * 0.6 : 0, sz = sh ? schud(1) * sh * 0.6 : 0, sy = (sh ? schud(2) * sh * 0.4 : 0) + (FL ? FL.duik : 0);
      const k = TP.d / D;
      const pc = Math.cos(TP.pit), ps = Math.sin(TP.pit), td = TP.d * (0.35 + 0.65 * pc); eye.set(ax - fx * td + sx, gy + Math.max(4, H * (0.6 + 0.4 * k) + lift + TP.d * ps * 0.95) + sy, az - fz * td + sz);
      look.set(ax + fx * Lk * pc, gy + Ht + Math.max(0, -ps) * 24, az + fz * Lk * pc);
      const FM = GT.optreden.cam && GT.optreden.cam() || GT.ufo.sceneCam(), zaal = !!(FM && FM.zaal); if (FM) { eye.set(FM.eye[0] + sx, FM.eye[1] + sy, FM.eye[2] + sz); look.set(...FM.look); }   // [NIEUW] scene met de schotel
      if (FL || FM || TP.film) { TP.film = !!FM; const f = FM ? FM.fov : FOV_TP + (FL ? FL.fov : 0); if (Math.abs(f - camera.fov) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } }   // breder beeld bij snelheid, korte tik bij een klap
      camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(look); camera.updateMatrixWorld();
      R.cam = { x: ax + fx * 90, z: az + fz * 90 }; R.camTP = true;
      tgt.set(ax + fx * 95, 0, az + fz * 95); if (FM) { const m = FM.mid || S.M.schotel; R.cam = { x: m.x, z: m.z }; tgt.set(m.x, 0, m.z + 40); }
      R.vol(true); tpSky(); TP.sky.visible = true; TP.sky.position.copy(eye); { const kort = uf && R.small, far = kort ? 620 : 2600; TP.kort = kort; TP.fog.near = zaal ? 8000 : kort ? 250 : 330; TP.fog.far = zaal ? 9000 : kort ? 590 : 900; TP.sky.visible = !zaal; scene.background = zaal ? TP.zwart || (TP.zwart = new THREE.Color(0x0b0812)) : TP.bg0; if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); } }   // [NIEUW] vanuit de schotel zie je op een telefoon te veel tegelijk: korter zicht
      scene.fog = TP.fog; R.toon.shared.uFog.value.set(TP.fog.near, TP.fog.far); R.toon.shared.uFogC.value.copy(TP.fog.color);
    } else {
    R.vol(false); R.camTP = false; if (TP.sky) TP.sky.visible = false; R.toon.shared.uFog.value.set(0, 0); if (scene.fog && !title.on) scene.fog = null; if (scene.background !== TP.bg0) scene.background = TP.bg0;
    // doelpunt van de camera (op volle scherpte hoeft er niets meer afgerond te worden: vloeiend)
    let cx = S.cam.x + GT.view.w / 2 + (sh ? schud(0) * sh : 0), cz = S.cam.y + GT.view.h / 2 + (sh ? schud(1) * sh : 0);
    const dichtbij = R.camMode === 'schuin' && !SC.init, cd = dichtbij ? R.dist * DICHT : R.dist, cC = dichtbij ? Math.cos(SPIT) : COS, cS = dichtbij ? Math.sin(SPIT) : SIN;
    if (dichtbij) { cx = SC.x + (sh ? schud(0) * sh * 0.6 : 0); cz = SC.z + (sh ? schud(1) * sh * 0.6 : 0); }
    tgt.set(cx, dichtbij ? 6 : 0, cz);
    camera.position.set(cx + SY * cd * cC, tgt.y + cd * cS, cz + CY * cd * cC);
    camera.up.set(0, 1, 0); camera.lookAt(tgt);
    camera.updateMatrixWorld();
    R.cam = { x: cx, z: cz };
    }
    { const P = GT.ppos(), u = R.toon.shared.uKijk.value; tmp.set(P.x, (S.p.car && S.p.car.laag ? 0 : R.groundH(M, P.x, P.y)) + 9, P.y).applyMatrix4(camera.matrixWorldInverse.copy(camera.matrixWorld).invert()); u.set(tmp.x, tmp.y, tmp.z, S.p.car ? 0 : 13); }
    /* telefoon, derde persoon: verre vakken krijgen geen contour (daar is de lijn toch dunner dan een pixel) */
    if (R.scene3 && R.scene3.lijnen) { const e = camera.position, ver = R.camTP && TP.kort ? 20 : R.small ? 130 : 300; R.scene3.lijnen.forEach((l) => { const b = l.userData.bol; l.visible = !R.camTP || Math.hypot(b.center.x - e.x, b.center.z - e.z) - b.radius < ver; }); const F = R.camTP && TP.kort ? { deco: 270, raam: 290, small: 250 } : R.small ? { deco: 400, raam: 300, small: 480 } : { deco: 620, raam: 540, small: 760 }; R.scene3.fijn.forEach((l) => { const b = l.userData.bol; l.visible = !R.camTP || Math.hypot(b.center.x - e.x, b.center.z - e.z) - b.radius < F[l.userData.k]; }); }
    setBB(camera);

    const toSun = lighting();
    { const r = R.camTP ? 150 : 210; if (r !== SHR) { SHR = r; const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); R.shadowTexel = 2 * r / Q.shadow; } }
    // schaduwcamera meebewegen in stappen van 1 schaduwtexel (tegen flikkeren)
    tmp.normalize();
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), tmp).normalize(), up = new THREE.Vector3().crossVectors(tmp, right).normalize();
    const st = tgt.clone().addScaledVector(new THREE.Vector3(-0.5, 0, -0.5).normalize(), 0); // iets naar de zon opschuiven
    st.x += tmp.x * 30; st.z += tmp.z * 30;
    const tr = st.dot(right), tu = st.dot(up), q = R.shadowTexel;
    st.addScaledVector(right, -(((tr % q) + q) % q)); st.addScaledVector(up, -(((tu % q) + q) % q));
    sun.position.copy(st).addScaledVector(tmp, 600);
    sun.target.position.copy(st); sun.target.updateMatrixWorld();

    const night = GT.nightFactor();
    // nachtelijke effecten
    const MT = R.materials();
    MT.lit.opacity = Math.min(1, night * 1.6);
    MT.pools.opacity = Math.min(0.55, night * 0.9);
    if (world.glowPts) world.glowPts.material.opacity = Math.min(0.8, night * 1.4);
    MT.sign.color.setScalar(0.86 + 0.14 * Math.min(1, night * 2));

    R.dyn && R.dyn.update(M, night);
    // beeldteller zelf ophogen: three.js stuurt nieuwe vormen anders pas in de schaduwronde naar de videokaart, en een beeld zonder schaduwronde toonde dan de vorm van het vorige beeld (flikkerende poppetjes).
    // De schaduw wordt daarom ook in de spaarstand elk beeld ververst; daar besparen we op verre schaduwen (r3d_dyn.js)
    renderer.info.render.frame++;
    // nabewerking kost een extra beeld: alleen aan als je trip/dronken bent
    if ((S.trip || 0) > 0.01) { if (!post.on) makePost(); } if ((S.trip || 0) > 0.01 && post.on) renderPost(); else renderer.render(scene, camera);
    scale(rdt);
    // overlay (tekst, bubbels, markeringen)
    octx.clearRect(0, 0, RW, RH);
    if (FL && R.camTP) FL.lijnen(octx, RW, RH);
    R.dyn && R.dyn.overlay && R.dyn.overlay(octx);
  };

  /* ---------- titelscherm: laag vliegende vogelperspectief door de hoofdstraat van De Kets ---------- */
  const title = { on: false, cam: null, sky: null, bg: null, t: 0, road: null };
  function makeSky() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const bands = ['#3c2a78', '#5a3a8a', '#8a4a92', '#b8559a', '#e0687e', '#f08a66', '#f8b068', '#fbd078'];
    for (let i = 0; i < bands.length; i++) { g.fillStyle = bands[i]; g.fillRect(0, i * 9, 320, 10); }
    g.fillStyle = '#f4b27a'; g.fillRect(0, 70, 320, 110);                       // onder de horizon: mistkleur
    const rnd = GT.seeded(11);
    for (let i = 0; i < 34; i++) { const y = 6 + rnd() * 52, w = 18 + rnd() * 54, x = rnd() * 320; g.fillStyle = y > 34 ? '#e0687e' : '#6a3a90'; g.fillRect(x, y, w, 2 + rnd() * 2); g.fillStyle = 'rgba(255,214,150,.7)'; g.fillRect(x + 2, y + 2, w * 0.7, 1); }
    g.fillStyle = 'rgba(255,240,190,.25)'; g.beginPath(); g.arc(112, 62, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,190,.4)'; g.beginPath(); g.arc(112, 62, 22, 0, 7); g.fill();
    g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(112, 62, 12, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
  }
  function findRoad(M) {
    const TL = GT.TL, sx = Math.floor(S.p.x / T), sy = Math.floor(S.p.y / T); let best = null;
    for (let ty = Math.max(1, sy - 8); ty < Math.min(M.h - 1, sy + 8); ty++) { let n = 0; for (let tx = Math.max(0, sx - 30); tx < Math.min(M.w, sx + 30); tx++) if (M.tiles[ty * M.w + tx] === TL.ROAD) n++; if (n >= 50) { if (!best) best = [ty, ty]; else if (ty === best[1] + 1) best[1] = ty; } }
    return best ? (best[0] + best[1] + 1) / 2 * T : S.p.y + 40;
  }
  /* titelvlucht over het nieuwe wegennet: het stuk straat van 620 px met de meeste winkels en eettenten erlangs */
  function vlucht(M) {
    const L = 620; let best = null; if (!M.net) return null;
    M.net.lines.forEach((l) => { const P = l.pts || l, C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const op = (s) => { let i = 1; while (i < P.length - 1 && C[i] < s) i++; const t = Math.max(0, Math.min(1, (s - C[i - 1]) / ((C[i] - C[i - 1]) || 1))); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
      for (let s = 40; s + L + 200 < C[C.length - 1]; s += 40) for (const r of [1, -1]) { const f = (d) => op(r > 0 ? s + d : s + L + 200 - d); let n = 0; const gez = new Set(); for (let d = 60; d <= L + 160; d += 40) { const p = f(d); M.gebouwen.forEach((b) => { if (b.soort !== 'huis' && !gez.has(b) && Math.hypot(b.x - p[0], b.z - p[1]) < 90) { gez.add(b); n += b.soort === 'eettent' ? 3 : b.soort === 'winkel' ? 2 : 1; } }); } let bocht = 0; for (let d = 60; d < L; d += 60) { const a = f(d - 60), b = f(d), c = f(d + 60); bocht += Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / 3600; } n -= bocht * 1.5; if (!best || n > best.n) best = { n, f }; } });
    return best && best.f;
  }
  R.renderTitle = function (dt) {
    if (!ok) return false;
    const M = S.M; if (!M || !S.p) return false;
    R.setCity(M);
    if (!title.cam) { title.cam = new THREE.PerspectiveCamera(62, RW / RH, 3, 1500); title.sky = makeSky(); }
    R.vol(true); if (!title.on) { title.on = true; title.bg = scene.background; scene.background = title.sky; scene.fog = new THREE.Fog(0xffffff, 70, 520); scene.fog.color.setRGB(0.956, 0.698, 0.478); title.vl = vlucht(M); title.road = findRoad(M); title.t = 0; title.x0 = Math.min(M.pw - 100, Math.floor(S.p.x / T) * T + 560); }
    const cam = title.cam; cam.aspect = RW / RH; cam.updateProjectionMatrix();
    title.t += dt; const LEN = 22, t = title.t % LEN, loopT = title.t % LEN, x = title.x0 - 26 * t, rz = title.road;
    const fade = Math.min(1, loopT / 0.9, (LEN - loopT) / 0.9);
    const bob = Math.sin(title.t * 0.9) * 1.5, sway = Math.sin(title.t * 0.42) * 13;
    cam.position.set(x, 15 + bob + 2 * Math.sin(title.t * 0.37), rz + sway);
    cam.up.set(0.045 * Math.sin(title.t * 0.4), 1, 0).normalize();
    cam.lookAt(x - 120, 15 + bob - 12.5, rz + sway * 0.5 + 8 * Math.sin(title.t * 0.3)); cam.updateMatrixWorld(); setBB(cam);
    // het spel-personage en de bevolking volgen de camera (zodat er om ons heen leven is)
    S.p.x = x + 90; S.p.y = rz - 44; S.cam.x = x - 150 - GT.view.w / 2; S.cam.y = rz - GT.view.h / 2;
    R.cam = { x: x - 150, z: rz };
    tgt.set(x - 100, 0, rz);
    if (title.vl) {   // De Kets: langs de winkels, met een lichte slinger
      const a = title.vl(26 * t + 10), a2 = title.vl(26 * t + 34), b = title.vl(26 * t + 140), l = Math.hypot(a2[0] - a[0], a2[1] - a[1]) || 1, nx = -(a2[1] - a[1]) / l, nz = (a2[0] - a[0]) / l, sw = sway * 0.8;
      cam.position.set(a[0] + nx * sw, 24 + bob, a[1] + nz * sw); cam.lookAt(b[0] + nx * sw * 0.3, 24, b[1] + nz * sw * 0.3); cam.updateMatrixWorld(); setBB(cam);
      if (SHR !== 150) { SHR = 150; const c = sun.shadow.camera; c.left = c.bottom = -150; c.right = c.top = 150; c.updateProjectionMatrix(); R.shadowTexel = 300 / Q.shadow; }
      const m = title.vl(26 * t + 190), bk = [a[0] - nz * 60 + nx * 45, a[1] + nx * 60 + nz * 45]; S.p.x = bk[0]; S.p.y = bk[1]; S.cam.x = m[0] - GT.view.w / 2; S.cam.y = m[1] - GT.view.h / 2; R.cam = { x: m[0], z: m[1] }; tgt.set(b[0], 0, b[1]);
    }
    const toSun = lighting(); tmp.normalize();
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), tmp).normalize(), up = new THREE.Vector3().crossVectors(tmp, right).normalize();
    const st = tgt.clone(); st.x -= 40; st.z -= 50; const tr = st.dot(right), tu = st.dot(up), q = R.shadowTexel;
    st.addScaledVector(right, -(((tr % q) + q) % q)); st.addScaledVector(up, -(((tu % q) + q) % q));
    R.toon.shared.uKijk.value.w = 0;
    sun.position.copy(st).addScaledVector(tmp, 600); sun.target.position.copy(st); sun.target.updateMatrixWorld();
    const night = GT.nightFactor(), MT = R.materials();
    MT.lit.opacity = Math.min(1, night * 1.6); MT.pools.opacity = Math.min(0.55, night * 0.9); if (world.glowPts) world.glowPts.material.opacity = Math.min(0.8, night * 1.4); MT.sign.color.setScalar(0.62 + 0.38 * Math.min(1, night * 2));
    R.dyn && R.dyn.update(M, night);
    if (!post.on) makePost(); if (post.on) renderPost(cam, fade); else renderer.render(scene, cam);
    octx.clearRect(0, 0, RW, RH);
    return true;
  };

  /* projectie van een wereldpunt naar renderpixels */
  const pv = new THREE.Vector3();
  R.project = function (x, y, z) {
    pv.set(x, y, z).project(camera);
    if (pv.z > 1 || pv.z < -1) return [-9999, -9999];   // achter de camera (third-person) of voorbij het zicht: buiten beeld
    return [(pv.x * 0.5 + 0.5) * RW, (-pv.y * 0.5 + 0.5) * RH];
  };
  R.camera = () => camera;
  R.scene = () => scene;
  R.renderer = () => renderer;
  R.active = () => ok;
})();
