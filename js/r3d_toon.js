/* GTArge - 3D: de cel-shaded look. Eén plek voor lichttrappen, contouren en licht per tijdstip.
   - trappen: 3 voor personages en voertuigen, 2 (plus een klein stapje) voor gebouwen; de laagste trap is 0, zodat eigen schaduw en slagschaduw één egaal vlak vormen
   - contour: dezelfde vorm nog een keer, iets opgeblazen en binnenstebuiten, met een vaste dikte in schermpixels */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE;
  const R = (GT.r3d = GT.r3d || {});
  const TOON = (R.toon = {});
  TOON.INK = 0x0e0b12;
  /* contourdikte in pixels bij een beeld van 1080 hoog; bak = zoveel eenheden wordt de contour naar achteren gezet (onderdrukt losse lijntjes binnen een vorm) */
  TOON.LINE = { hero: { px: 3.0, max: 0.62, bak: 0.5 }, big: { px: 2.5, max: 0.9, bak: 0.3 }, small: { px: 1.5, max: 0.45, bak: 0.3 } };


  const grads = {};
  /* lichttrap als strook van 256 stapjes: harde overgang, maar net zacht genoeg om niet te kartelen */
  TOON.grad = function (name) {
    if (grads[name]) return grads[name];
    const steps = name === 'wereld' ? [[0.03, 0.84], [0.62, 1]] : [[0.15, 0.62], [0.48, 1]], W = 256, d = new Uint8Array(W * 4);
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / W * 2 - 1; let v = 0;
      for (const s of steps) { const t = Math.max(0, Math.min(1, (x - s[0]) / 0.035 + 0.5)); v = v + (s[1] - v) * t; }
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.round(v * 255); d[i * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(d, W, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    return (grads[name] = t);
  };

  /* o.glans: hoekpunt-attribuut 'aux' (x = glans, y = contourdikte) gebruiken voor lichtrandje en scherpe glimvlek */
  TOON.mat = function (o) {
    const p = Object.assign({ vertexColors: true, gradientMap: TOON.grad(o.trap || 'wereld') }, o); delete p.trap; delete p.glans;
    const m = new THREE.MeshToonMaterial(p);
    if (o.glans) {
      m.onBeforeCompile = (s) => {
        s.vertexShader = 'attribute vec2 aux; varying float vGl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGl = aux.x;');
        s.fragmentShader = 'varying float vGl;\n' + s.fragmentShader.replace('#include <aomap_fragment>', [
          '#include <aomap_fragment>',
          '#if NUM_DIR_LIGHTS > 0',
          '{ vec3 Vd = normalize(vViewPosition), Ld = directionalLights[0].direction; float ndl = dot(normal, Ld), ndv = clamp(dot(normal, Vd), 0.0, 1.0);',
          '  float lit = step(0.004, dot(reflectedLight.directDiffuse, vec3(1.0)));',
          '  float aa = fwidth(ndv) + 0.01; float rim = smoothstep(0.70 - aa, 0.70 + aa, 1.0 - ndv) * step(0.12, ndl) * lit;',
          '  float hs = dot(normal, normalize(Ld + Vd)), ab = fwidth(hs) + 0.0008; float sp = smoothstep(0.985 - ab, 0.985 + ab, hs) * lit;',
          '  float edge = smoothstep(0.66 - aa, 0.66 + aa, 1.0 - ndv) * (1.0 - lit); reflectedLight.indirectDiffuse += ambientLightColor * RECIPROCAL_PI * edge * 0.13 * step(0.01, abs(vGl) + 1.0);',
          '  reflectedLight.directDiffuse += directionalLights[0].color * RECIPROCAL_PI * (rim * 0.17 * step(0.01, abs(vGl)) + sp * 0.75 * max(0.0, vGl)); }',
          '#endif'].join('\n'));
      };
      m.customProgramCacheKey = () => 'toon-glans';
    }
    return m;
  };

  const lines = [];
  const LV = [
    'attribute vec3 hn;', '#ifdef DYN', 'attribute vec2 aux;', '#endif',
    'uniform vec2 uRes; uniform float uPx, uMax, uBak; varying float vD;',
    'void main(){',
    '  vec4 mv = modelViewMatrix * vec4(position, 1.0); vec4 p = projectionMatrix * mv; vD = -mv.z;',
    '  vec3 n = normalize((modelViewMatrix * vec4(hn, 0.0)).xyz);',
    '  float w = uPx * uRes.y / 1080.0; w = min(w, uMax * projectionMatrix[1][1] * uRes.y * 0.5 / max(1.0, -mv.z));',
    '#ifdef DYN', '  w *= aux.y;', '#endif',
    '  vec2 d = vec2(projectionMatrix[0][0] * n.x * uRes.x, projectionMatrix[1][1] * n.y * uRes.y); float l = length(d); d = l > 0.0001 ? d / l : vec2(0.0);',
    /* diepte een vast stukje naar achteren. Punten vlak achter de camera krijgen een ondergrens: anders sloeg de diepte daar op hol en lag de zwarte contour ineens voor alles (grote zwarte vlakken) */
    '  p.z += projectionMatrix[2][3] < 0.0 ? -projectionMatrix[3][2] * uBak / max(1.0, uBak - mv.z) : -projectionMatrix[2][2] * uBak;',
    '  p.xy += d * w * 2.0 / uRes * p.w; ',
    '  gl_Position = p;',
    '}'].join('\n');
  const LF = 'uniform vec3 uInk, uFogC; uniform vec2 uFog; varying float vD; void main(){ float f = uFog.y > 0.0 ? smoothstep(uFog.x, uFog.y, vD) : 0.0; gl_FragColor = vec4(mix(uInk, uFogC, f), 1.0); }';
  /* slagschaduw: weegt 3 x 3 punten uit de schaduwkaart vloeiend (B-spline) en maakt de rand daarna weer scherp. Zo blijft het een harde cartoonschaduw, zonder kartels */
  (function () {
    const oud = 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', C = THREE.ShaderChunk;
    const nieuw = 'vec2 sp = shadowCoord.xy * shadowMapSize, si = floor( sp ) + 0.5, sf = sp - si, sw0 = 0.5 * ( 0.5 - sf ) * ( 0.5 - sf ), sw1 = 0.75 - sf * sf, sw2 = 0.5 * ( 0.5 + sf ) * ( 0.5 + sf ), st = 1.0 / shadowMapSize; si *= st; float sz = shadowCoord.z;\n' +
      'shadow = sw0.y * ( sw0.x * texture2DCompare( shadowMap, si - st, sz ) + sw1.x * texture2DCompare( shadowMap, si + vec2( 0.0, - st.y ), sz ) + sw2.x * texture2DCompare( shadowMap, si + vec2( st.x, - st.y ), sz ) )\n' +
      ' + sw1.y * ( sw0.x * texture2DCompare( shadowMap, si - vec2( st.x, 0.0 ), sz ) + sw1.x * texture2DCompare( shadowMap, si, sz ) + sw2.x * texture2DCompare( shadowMap, si + vec2( st.x, 0.0 ), sz ) )\n' +
      ' + sw2.y * ( sw0.x * texture2DCompare( shadowMap, si + vec2( - st.x, st.y ), sz ) + sw1.x * texture2DCompare( shadowMap, si + vec2( 0.0, st.y ), sz ) + sw2.x * texture2DCompare( shadowMap, si + st, sz ) );\n' +
      'shadow = smoothstep( 0.5 - sb, 0.5 + sb, shadow );';
    // sb: randbreedte van ruim een schermpixel, dichtbij strak en in de verte net zacht genoeg
    C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(oud, nieuw).replace('float shadow = 1.0;', 'float shadow = 1.0; vec2 sg = fwidth( shadowCoord.xy ) * shadowMapSize; float sb = clamp( 0.45 * max( sg.x, sg.y ), 0.12, 0.5 );\n#ifdef TWEE\n if ( ! gl_FrontFacing ) return 0.0;\n#endif\n');   // TWEE: binnenkanten (alleen te zien als de camera er vlakbij hangt) liggen altijd in de schaduw
  })();
  /* TWEE: achterkanten schuiven 0,12 naar achteren, zodat ze nooit vechten met een voorkant die precies in hetzelfde vlak ligt */
  THREE.ShaderChunk.project_vertex += '\n#ifdef TWEE\n if ( dot( normalMatrix * normal, mvPosition.xyz ) > 0.0 ) gl_Position.z -= projectionMatrix[3][2] * 0.12 / max( 1.0, 0.12 - mvPosition.z );\n#endif';
  const shared = { uRes: { value: new THREE.Vector2(1920, 1080) }, uFog: { value: new THREE.Vector2(0, 0) }, uFogC: { value: new THREE.Color(1, 1, 1) }, uKijk: { value: new THREE.Vector4(0, 0, -1, 0) } };
  TOON.shared = shared;
  /* luifels: waar er een tussen de camera en jou hangt, valt er een rond gat in zodat je jezelf altijd ziet (uKijk = speler, gezien vanaf de camera; w = straal) */
  const GAT = 'if (uKijk.w > 0.0) { float kt = dot(kP, uKijk.xyz) / dot(uKijk.xyz, uKijk.xyz); if (kt < 0.97 && length(kP - uKijk.xyz * kt) < uKijk.w) discard; }';
  TOON.luifel = function () { const m = TOON.mat({}); m.onBeforeCompile = (s) => { s.uniforms.uKijk = shared.uKijk; s.fragmentShader = 'uniform vec4 uKijk;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n vec3 kP = -vViewPosition; ' + GAT); }; m.customProgramCacheKey = () => 'toon-luifel'; return m; };
  TOON.luifelLijn = function () { const m = TOON.line('small', false); m.uniforms.uKijk = shared.uKijk; m.vertexShader = m.vertexShader.replace('varying float vD;', 'varying float vD; varying vec3 kP;').replace('vD = -mv.z;', 'vD = -mv.z; kP = mv.xyz;'); m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uKijk; varying vec3 kP; void main(){ ' + GAT); return m; };
  /* contourmateriaal; soort = hero | big | small, dyn = met dikte per hoekpunt */
  TOON.line = function (soort, dyn, extra) {
    const L = TOON.LINE[soort];
    const m = new THREE.ShaderMaterial(Object.assign({ vertexShader: LV, fragmentShader: LF, side: THREE.BackSide, defines: dyn ? { DYN: 1 } : {}, uniforms: { uRes: shared.uRes, uFog: shared.uFog, uFogC: shared.uFogC, uPx: { value: L.px }, uMax: { value: L.max }, uBak: { value: L.bak }, uInk: { value: new THREE.Color(TOON.INK) } } }, extra || {}));
    m.userData.soort = soort; lines.push(m); return m;
  };
  TOON.setLines = function (on) { lines.forEach((m) => { m.visible = on === true || (on === 'groot' && m.userData.soort !== 'small'); }); };

  /* silhouet: dezelfde vorm, egaal, alleen waar hij achter iets anders staat (3 eenheden speling, dus niet door grassprietjes) */
  TOON.silh = function (col) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, uniforms: { c: { value: new THREE.Color(col) } },
      vertexShader: 'void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec4 p = projectionMatrix * mv; p.z += projectionMatrix[2][3] < 0.0 ? projectionMatrix[3][2] * 5.0 / max(1.0, -mv.z - 5.0) : projectionMatrix[2][2] * 5.0; gl_Position = p; }',
      fragmentShader: 'uniform vec3 c; void main(){ if (mod(gl_FragCoord.x + gl_FragCoord.y, 9.0) < 3.0) discard; gl_FragColor = vec4(c, 1.0); }' });
  };

  /* licht per tijdstip: [uur, zon rgb, omgeving rgb (= kleur van de schaduw), lucht boven, lucht horizon] */
  const K = [
    [0, [0.13, 0.18, 0.30], [0.31, 0.34, 0.52], [14, 16, 48], [46, 42, 88]],
    [5, [0.14, 0.19, 0.30], [0.32, 0.34, 0.52], [18, 20, 56], [66, 54, 100]],
    [6.5, [0.62, 0.42, 0.24], [0.42, 0.36, 0.56], [92, 110, 196], [255, 190, 140]],
    [8.5, [0.53, 0.50, 0.36], [0.49, 0.49, 0.64], [46, 128, 226], [190, 232, 250]],
    [16.5, [0.55, 0.50, 0.34], [0.49, 0.48, 0.64], [46, 122, 222], [204, 232, 244]],
    [18.5, [0.66, 0.45, 0.20], [0.46, 0.40, 0.56], [92, 78, 178], [255, 172, 104]],
    [20, [0.42, 0.26, 0.24], [0.38, 0.34, 0.56], [54, 40, 118], [226, 104, 112]],
    [21.5, [0.13, 0.18, 0.30], [0.32, 0.34, 0.52], [16, 18, 52], [52, 46, 94]],
    [24, [0.13, 0.18, 0.30], [0.31, 0.34, 0.52], [14, 16, 48], [46, 42, 88]],
  ];
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  TOON.light = function (t) {
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i], k = (t - a[0]) / (b[0] - a[0]); return { sun: lerp3(a[1], b[1], k), amb: lerp3(a[2], b[2], k), top: lerp3(a[3], b[3], k), hor: lerp3(a[4], b[4], k) }; }
    return { sun: K[0][1], amb: K[0][2], top: K[0][3], hor: K[0][4] };
  };
  /* heel donkere kleuren (zwarte hoodie, zwarte broek) iets oplichten, anders verdwijnen de contour en de lichttrappen erin */
  TOON.ink = function (c) {
    const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; if (l >= 0.22) return c;
    const k = (0.22 - l) / 0.22; return [c[0] + 0.195 * k, c[1] + 0.185 * k, c[2] + 0.245 * k];
  };
})();
