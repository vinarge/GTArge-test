/* GTArge - 3D: geometrie-bouwer voor de vaste wereld (vlakke kleuren per hoekpunt).
   Nieuw t.o.v. ronde 12: een verplaatsing/draaiing per voorwerp (xf), gladde vormen (lathe, blob, bevel, extrude)
   en 'gelaste' normalen (hn) waarmee de zwarte contour op hoeken netjes sluit. */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE;
  const R = (GT.r3d = GT.r3d || {});
  THREE.ColorManagement.enabled = false; // we werken direct in sRGB-waarden

  const hcache = {};
  const hx = (h) => {
    if (Array.isArray(h)) return h;
    if (hcache[h]) return hcache[h];
    let s = h.slice(1);
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const n = parseInt(s, 16);
    return (hcache[h] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
  };
  const mulc = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  R.hx = hx; R.mulc = mulc; R.mixc = mixc;

  const PI2 = Math.PI * 2;
  class Geo {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.o = []; this.id = 0; this.xf = null; }
    get count() { return this.p.length / 3; }
    /* nieuw voorwerp: hoekpunten van verschillende voorwerpen worden niet aan elkaar gelast */
    obj() { this.id++; return this; }
    /* plaats en draai alles wat hierna komt: x/z = oorsprong, a = draaiing om de hoogte-as, y = hoogte */
    at(x, y, z, a) { this.xf = x == null ? null : { x, y: y || 0, z: z || 0, c: Math.cos(a || 0), s: Math.sin(a || 0) }; return this.obj(); }
    _v(a) { const q = this.xf; if (!q) { this.p.push(a[0], a[1], a[2]); return; } this.p.push(q.x + a[0] * q.c - a[2] * q.s, q.y + a[1], q.z + a[0] * q.s + a[2] * q.c); }
    _n(x, y, z) { const q = this.xf; if (!q) { this.n.push(x, y, z); return; } this.n.push(x * q.c - z * q.s, y, x * q.s + z * q.c); }
    /* driehoek; zonder na/nb/nc krijgt hij een platte normaal */
    tri(a, b, c, ca, cb, cc, uva, uvb, uvc, na, nb, nc) {
      cb = cb || ca; cc = cc || ca;
      if (!na) {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
        na = nb = nc = [nx / l, ny / l, nz / l];
      }
      this._v(a); this._v(b); this._v(c); this._n(na[0], na[1], na[2]); this._n(nb[0], nb[1], nb[2]); this._n(nc[0], nc[1], nc[2]);
      this.c.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
      if (uva) this.u.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]); else this.u.push(0, 0, 0, 0, 0, 0);
      this.o.push(this.id, this.id, this.id);
    }
    /* vlak a,b,c,d tegen de klok in gezien van buiten. col = 1 kleur of 4 kleuren; uv = 4 uv-paren of null; ns = 4 normalen */
    quad(a, b, c, d, col, uv, ns) {
      let c0, c1, c2, c3;
      if (typeof col === 'string') col = hx(col);
      if (Array.isArray(col[0])) { c0 = col[0]; c1 = col[1]; c2 = col[2]; c3 = col[3]; } else { c0 = c1 = c2 = c3 = col; }
      uv = uv || []; ns = ns || [];
      this.tri(a, b, c, c0, c1, c2, uv[0], uv[1], uv[2], ns[0], ns[1], ns[2]);
      this.tri(a, c, d, c0, c2, c3, uv[0], uv[2], uv[3], ns[0], ns[2], ns[3]);
    }
    quad2(a, b, c, d, col, uv) { this.quad(a, b, c, d, col, uv); this.quad(d, c, b, a, col, uv ? [uv[3], uv[2], uv[1], uv[0]] : null); }
    /* doos; o: skip (n s e w t b), top (kleur bovenkant) */
    box(x0, y0, z0, x1, y1, z1, col, o) {
      o = o || {}; col = hx(col); const sk = o.skip || 'b', tc = o.top ? hx(o.top) : col;
      this.obj();
      if (!sk.includes('s')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col);
      if (!sk.includes('n')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col);
      if (!sk.includes('e')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col);
      if (!sk.includes('w')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col);
      if (!sk.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], tc);
      if (!sk.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col);
    }
    /* doos met afgeschuinde randen (b = maat van de schuine kant): vangt licht en oogt minder blokkerig */
    bevel(x0, y0, z0, x1, y1, z1, b, col, o) {
      o = o || {}; col = hx(col); const tc = o.top ? hx(o.top) : col, ec = o.edge ? hx(o.edge) : tc;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hw = (x1 - x0) / 2, hd = (z1 - z0) / 2;
      const ring = (i, y) => { const w = hw - i, d = hd - i, k = Math.min(b, w, d); return [[cx - w + k, y, cz + d], [cx + w - k, y, cz + d], [cx + w, y, cz + d - k], [cx + w, y, cz - d + k], [cx + w - k, y, cz - d], [cx - w + k, y, cz - d], [cx - w, y, cz - d + k], [cx - w, y, cz + d - k]]; };
      this.obj();
      const A = ring(0, y0), B = ring(0, y1 - b), C = ring(b, y1);
      for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; this.quad(A[i], A[j], B[j], B[i], col); this.quad(B[i], B[j], C[j], C[i], ec); }
      for (let i = 1; i < 7; i++) this.tri(C[0], C[i], C[i + 1], tc);
      if (o.bottom) for (let i = 1; i < 7; i++) this.tri(A[0], A[i + 1], A[i], col);
    }
    /* omwentelingslichaam rond een verticale as. prof = [[straal, hoogte, kleur?], ...] van onder naar boven; glad of met o.flat platte vlakken */
    lathe(cx, cz, prof, n, col, o) {
      o = o || {}; col = hx(col); this.obj();
      const P = prof.length, sx = o.sx || 1, sz = o.sz || 1, nr = [];
      for (let j = 0; j < P; j++) {   // normaal per ring uit de helling van het profiel
        const a = prof[Math.max(0, j - 1)], b = prof[Math.min(P - 1, j + 1)]; let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1; nr.push([dy / l, -dr / l]);
      }
      const pt = (j, i) => { const t = (i / n) * PI2; return [cx + Math.cos(t) * prof[j][0] * sx, prof[j][1], cz + Math.sin(t) * prof[j][0] * sz]; };
      const nm = (j, i) => { const t = (i / n) * PI2; return [Math.cos(t) * nr[j][0], nr[j][1], Math.sin(t) * nr[j][0]]; };
      for (let j = 0; j < P - 1; j++) {
        const c = prof[j][2] ? hx(prof[j][2]) : col, hard = o.flat || prof[j][2] || prof[j + 1][2];
        for (let i = 0; i < n; i++) {
          const a = pt(j, i + 1), b = pt(j, i), d = pt(j + 1, i), e = pt(j + 1, i + 1);
          let ns = null;
          if (!o.flat) {
            if (hard) { const dr = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1], l = Math.hypot(dr, dy) || 1, k0 = dy / l, k1 = -dr / l, f = (q) => { const t = (q / n) * PI2; return [Math.cos(t) * k0, k1, Math.sin(t) * k0]; }; ns = [f(i + 1), f(i), f(i), f(i + 1)]; }
            else ns = [nm(j, i + 1), nm(j, i), nm(j + 1, i), nm(j + 1, i + 1)];
          }
          if (prof[j][0] < 1e-6) this.tri(a, d, e, c, c, c, null, null, null, ns && ns[0], ns && ns[2], ns && ns[3]);
          else if (prof[j + 1][0] < 1e-6) this.tri(a, b, d, c, c, c, null, null, null, ns && ns[0], ns && ns[1], ns && ns[2]);
          else this.quad(a, b, d, e, c, null, ns);
        }
      }
    }
    cyl(cx, cz, r, y0, y1, n, col, o) { o = o || {}; const r1 = o.r1 == null ? r : o.r1, t = o.top || col; this.lathe(cx, cz, o.open ? [[r, y0], [r1, y1]] : [[r, y0, col], [r1, y1, t], [0, y1, t]], n, col); }
    cone(cx, cz, r, y0, y1, n, col, o) {
      o = o || {}; col = hx(col); const alt = o.alt ? hx(o.alt) : null; this.obj();
      for (let i = 0; i < n; i++) { const a0 = (i / n) * PI2, a1 = ((i + 1) / n) * PI2; this.tri([cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r], [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r], [cx, y1, cz], alt && i % 2 ? alt : col); }
    }
    /* vlakke schijf of vlek in het xz-vlak; wob = grilligheid van de rand */
    disc(cx, cz, rx, rz, y, n, col, wob, rnd) {
      col = hx(col); const rs = []; for (let i = 0; i < n; i++) rs.push(1 + (wob ? (rnd() - 0.5) * 2 * wob : 0));
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * PI2, a1 = ((i + 1) / n) * PI2, r0 = rs[i], r1 = rs[(i + 1) % n];
        this.tri([cx, y, cz], [cx + Math.cos(a1) * rx * r1, y, cz + Math.sin(a1) * rz * r1], [cx + Math.cos(a0) * rx * r0, y, cz + Math.sin(a0) * rz * r0], col);
      }
    }
    /* bol met gladde normalen en een beetje bobbel (boomkruinen, struiken) */
    blob(cx, cy, cz, rx, ry, rz, col, detail, jit, seed) {
      const src = blobSrc(detail || 2); col = hx(col); jit = jit || 0; seed = seed || 0; this.obj();
      const T = [[], [], []], N = [[], [], []];
      for (let i = 0; i < src.length; i += 9) {
        for (let k = 0; k < 3; k++) {
          const x = src[i + k * 3], y = src[i + k * 3 + 1], z = src[i + k * 3 + 2];
          const s = 1 + jit * (Math.sin(x * 5.1 + seed) * Math.sin(y * 4.3 + seed * 1.7) + Math.sin(z * 5.7 - seed) * 0.7);
          T[k] = [cx + x * rx * s, cy + y * ry * s, cz + z * rz * s];
          let nx = x / rx, ny = y / ry, nz = z / rz; const l = Math.hypot(nx, ny, nz) || 1; N[k] = [nx / l, ny / l, nz / l];
        }
        this.tri(T[0], T[1], T[2], col, col, col, null, null, null, N[0], N[1], N[2]);
      }
    }
    /* zadeldak met dikte, nok langs x */
    gable(x0, z0, x1, z1, y0, rise, col, o) {
      o = o || {}; col = hx(col); this.obj();
      const ox = o.ovx == null ? 3 : o.ovx, oz = o.ovz == null ? 4 : o.ovz, th = o.th || 2.2, zm = (z0 + z1) / 2, xa = x0 - ox, xb = x1 + ox, sl = rise / (z1 - zm), ye = y0 - oz * sl, za = z0 - oz, zb = z1 + oz, yn = y0 + rise, ed = o.edge ? hx(o.edge) : col;
      this.quad([xa, ye + th, zb], [xb, ye + th, zb], [xb, yn + th, zm], [xa, yn + th, zm], col); this.quad([xb, ye + th, za], [xa, ye + th, za], [xa, yn + th, zm], [xb, yn + th, zm], col);
      this.quad([xb, ye, zb], [xa, ye, zb], [xa, yn, zm], [xb, yn, zm], ed); this.quad([xa, ye, za], [xb, ye, za], [xb, yn, zm], [xa, yn, zm], ed);
      this.quad([xa, ye, zb], [xb, ye, zb], [xb, ye + th, zb], [xa, ye + th, zb], ed); this.quad([xb, ye, za], [xa, ye, za], [xa, ye + th, za], [xb, ye + th, za], ed);
      for (const s of [0, 1]) { const x = s ? xb : xa, q = (a, b, c, d) => (s ? this.quad(a, b, c, d, ed) : this.quad(d, c, b, a, ed)); q([x, ye, zb], [x, yn, zm], [x, yn + th, zm], [x, ye + th, zb]); q([x, yn, zm], [x, ye, za], [x, ye + th, za], [x, yn + th, zm]); }
    }
    gableEnds(x0, z0, x1, z1, y0, rise, col) { col = hx(col); const zm = (z0 + z1) / 2; this.tri([x0, y0, z0], [x0, y0, z1], [x0, y0 + rise, zm], col); this.tri([x1, y0, z1], [x1, y0, z0], [x1, y0 + rise, zm], col); }
    /* naar BufferGeometry; hull = ook de gelaste contour-normalen berekenen */
    build(hull) {
      const g = new THREE.BufferGeometry(), N = this.count;
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      if (hull) {
        const map = new Map(), key = new Array(N), p = this.p, n = this.n;
        for (let i = 0; i < N; i++) {
          const k = this.o[i] + '|' + Math.round(p[i * 3] * 50) + '|' + Math.round(p[i * 3 + 1] * 50) + '|' + Math.round(p[i * 3 + 2] * 50); key[i] = k;
          let e = map.get(k); if (!e) { e = []; map.set(k, e); }
          const x = n[i * 3], y = n[i * 3 + 1], z = n[i * 3 + 2];   // elke richting telt een keer mee, anders trekt de driehoeksverdeling de hoek scheef
          if (!e.some((q) => q[0] * x + q[1] * y + q[2] * z > 0.985)) e.push([x, y, z]);
        }
        const h = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) { const e = map.get(key[i]); let x = 0, y = 0, z = 0; for (const q of e) { x += q[0]; y += q[1]; z += q[2]; } const l = Math.hypot(x, y, z) || 1; h[i * 3] = x / l; h[i * 3 + 1] = y / l; h[i * 3 + 2] = z / l; }
        g.setAttribute('hn', new THREE.BufferAttribute(h, 3));
      }
      g.computeBoundingSphere(); g.computeBoundingBox();
      return g;
    }
  }
  R.Geo = Geo;
  const bsrc = {};
  function blobSrc(d) { if (bsrc[d]) return bsrc[d]; const g = new THREE.IcosahedronGeometry(1, d), ng = g.index ? g.toNonIndexed() : g; return (bsrc[d] = Array.from(ng.attributes.position.array)); }
})();
