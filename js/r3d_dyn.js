/* GTArge - 3D: bewegende dingen (personen, auto's, pickups, kogels, deeltjes, markeringen) en de tekst-overlay */
(function () {
  'use strict';
  const GT = window.GT, THREE = window.THREE, S = GT.S, T = 16;
  const R = (GT.r3d = GT.r3d || {});
  const hx = R.hx, mulc = R.mulc, mixc = R.mixc;
  const PI = Math.PI;

  /* ---------- kleine 3x4-matrix helpers (geen allocaties per frame) ---------- */
  const M3 = () => new Float64Array(12);
  function ident(o) { o[0] = 1; o[1] = 0; o[2] = 0; o[3] = 0; o[4] = 0; o[5] = 1; o[6] = 0; o[7] = 0; o[8] = 0; o[9] = 0; o[10] = 1; o[11] = 0; return o; }
  const tmpM = M3();
  function mul(a, b, o) {
    const t = tmpM;
    for (let r = 0; r < 3; r++) {
      const a0 = a[r * 4], a1 = a[r * 4 + 1], a2 = a[r * 4 + 2];
      t[r * 4] = a0 * b[0] + a1 * b[4] + a2 * b[8];
      t[r * 4 + 1] = a0 * b[1] + a1 * b[5] + a2 * b[9];
      t[r * 4 + 2] = a0 * b[2] + a1 * b[6] + a2 * b[10];
      t[r * 4 + 3] = a0 * b[3] + a1 * b[7] + a2 * b[11] + a[r * 4 + 3];
    }
    for (let i = 0; i < 12; i++) o[i] = t[i];
    return o;
  }
  function tr(o, x, y, z) { ident(o); o[3] = x; o[7] = y; o[11] = z; return o; }
  function rotY(o, a) { const c = Math.cos(a), s = Math.sin(a); ident(o); o[0] = c; o[2] = s; o[8] = -s; o[10] = c; return o; }
  function rotZ(o, a) { const c = Math.cos(a), s = Math.sin(a); ident(o); o[0] = c; o[1] = -s; o[4] = s; o[5] = c; return o; }
  function rotX(o, a) { const c = Math.cos(a), s = Math.sin(a); ident(o); o[5] = c; o[6] = -s; o[9] = s; o[10] = c; return o; }

  R.mx = { M3, ident, mul, tr, rotX, rotY, rotZ };

  /* ---------- tabellen en tijdelijke buffers voor de ronde bouwblokken (buis en bol) ---------- */
  const HPI = PI / 2, TABS = {};
  function tab(n) {
    let t = TABS[n]; if (t) return t;
    t = TABS[n] = { c: new Float64Array(n + 1), s: new Float64Array(n + 1) };
    for (let i = 0; i <= n; i++) { t.c[i] = Math.cos(i / n * 2 * PI); t.s[i] = Math.sin(i / n * 2 * PI); }
    return t;
  }
  const RP = new Float64Array(4096), RN = new Float64Array(4096), RU = new Float64Array(2048), RV = new Float64Array(2048), NOOPT = {};

  /* ---------- dynamische mesh ---------- */
  class Dyn {
    constructor(maxV, material, rgba) {
      this.max = maxV; this.n = 0; this.cs = rgba ? 4 : 3;
      this.hull = !rgba; this.gl = 0; this.ow = 1;   // gl = glans, ow = contourdikte (0 = geen) voor alles wat hierna getekend wordt
      this.pos = new Float32Array(maxV * 3); this.nor = new Float32Array(maxV * 3); this.col = new Float32Array(maxV * this.cs); this.uv = new Float32Array(maxV * 2);
      const g = new THREE.BufferGeometry();
      this.ap = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
      this.an = new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage);
      this.ac = new THREE.BufferAttribute(this.col, this.cs).setUsage(THREE.DynamicDrawUsage);
      this.au = new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position', this.ap); g.setAttribute('normal', this.an); g.setAttribute('color', this.ac); g.setAttribute('uv', this.au);
      if (this.hull) {   // contour: gelaste normaal (hn) en glans + contourdikte (aux)
        this.hn = new Float32Array(maxV * 3); this.aux = new Float32Array(maxV * 2);
        this.ah = new THREE.BufferAttribute(this.hn, 3).setUsage(THREE.DynamicDrawUsage); this.ax = new THREE.BufferAttribute(this.aux, 2).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('hn', this.ah); g.setAttribute('aux', this.ax);
      }
      g.setDrawRange(0, 0);
      this.geo = g; this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false;
      this.u0 = 0.01; this.v0 = 0.99;
    }
    reset() { this.n = 0; this.gl = 0; this.ow = 1; this.k = 1; }
    vert(x, y, z, nx, ny, nz, c, a, u, v) {
      const i = this.n++, p = i * 3, k = i * this.cs;
      this.pos[p] = x; this.pos[p + 1] = y; this.pos[p + 2] = z; this.nor[p] = nx; this.nor[p + 1] = ny; this.nor[p + 2] = nz;
      this.col[k] = c[0]; this.col[k + 1] = c[1]; this.col[k + 2] = c[2]; if (this.cs === 4) this.col[k + 3] = a;
      this.uv[i * 2] = u; this.uv[i * 2 + 1] = v;
      if (this.hull) { this.hn[p] = nx; this.hn[p + 1] = ny; this.hn[p + 2] = nz; this.aux[i * 2] = this.gl; this.aux[i * 2 + 1] = this.ow; }
    }
    /* contour-normaal van de laatste 6 hoekpunten (een vlak a,b,c,a,c,d) naar buiten laten wijzen vanaf het middelpunt van het voorwerp: zo sluit de contour op de hoeken */
    weld(m, cx, cy, cz, sx, sy, sz, k) {
      if (!this.hull) return;
      const X = m[0] * cx + m[1] * cy + m[2] * cz + m[3], Y = m[4] * cx + m[5] * cy + m[6] * cz + m[7], Z = m[8] * cx + m[9] * cy + m[10] * cz + m[11];
      for (let i = this.n - (k || 6); i < this.n; i++) {
        const p = i * 3, dx = this.pos[p] - X, dy = this.pos[p + 1] - Y, dz = this.pos[p + 2] - Z;
        const a = Math.sign(m[0] * dx + m[4] * dy + m[8] * dz), b = Math.sign(m[1] * dx + m[5] * dy + m[9] * dz), c = Math.sign(m[2] * dx + m[6] * dy + m[10] * dz);
        this.hn[p] = m[0] * a + m[1] * b + m[2] * c; this.hn[p + 1] = m[4] * a + m[5] * b + m[6] * c; this.hn[p + 2] = m[8] * a + m[9] * b + m[10] * c;
      }
    }
    /* vlak uit 4 hoekpunten (wereld), met normaal; uv = [u0,v0,u1,v1] */
    face(a, b, c, d, nx, ny, nz, col, alpha, uv) {
      const u0 = uv[0], v0 = uv[1], u1 = uv[2], v1 = uv[3];
      this.vert(a[0], a[1], a[2], nx, ny, nz, col, alpha, u0, v0); this.vert(b[0], b[1], b[2], nx, ny, nz, col, alpha, u1, v0); this.vert(c[0], c[1], c[2], nx, ny, nz, col, alpha, u1, v1);
      this.vert(a[0], a[1], a[2], nx, ny, nz, col, alpha, u0, v0); this.vert(c[0], c[1], c[2], nx, ny, nz, col, alpha, u1, v1); this.vert(d[0], d[1], d[2], nx, ny, nz, col, alpha, u0, v1);
    }
    /* doos met middelpunt in de lokale oorsprong van matrix m en halve afmetingen (hx,hy,hz). o.fuv = uv-rechthoek voor de +x kant */
    box(m, hx_, hy_, hz_, col, fuv, bottom, notop) {
      if (this.n + 30 > this.max) return;
      if (typeof col === 'string') col = hx(col);
      const P = (x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
      const N = (x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
      const X = hx_, Y = hy_, Z = hz_, w = this.white;
      let n = N(1, 0, 0); this.face(P(X, -Y, Z), P(X, -Y, -Z), P(X, Y, -Z), P(X, Y, Z), n[0], n[1], n[2], col, 1, fuv || w);
      n = N(-1, 0, 0); this.face(P(-X, -Y, -Z), P(-X, -Y, Z), P(-X, Y, Z), P(-X, Y, -Z), n[0], n[1], n[2], col, 1, w);
      n = N(0, 0, 1); this.face(P(-X, -Y, Z), P(X, -Y, Z), P(X, Y, Z), P(-X, Y, Z), n[0], n[1], n[2], col, 1, w);
      n = N(0, 0, -1); this.face(P(X, -Y, -Z), P(-X, -Y, -Z), P(-X, Y, -Z), P(X, Y, -Z), n[0], n[1], n[2], col, 1, w);
      if (!notop) { n = N(0, 1, 0); this.face(P(-X, Y, Z), P(X, Y, Z), P(X, Y, -Z), P(-X, Y, -Z), n[0], n[1], n[2], col, 1, w); }
      if (bottom) { n = N(0, -1, 0); this.face(P(-X, -Y, -Z), P(X, -Y, -Z), P(X, -Y, Z), P(-X, -Y, Z), n[0], n[1], n[2], col, 1, w); }
      this.weld(m, 0, 0, 0, 1, 1, 1, 24 + (notop ? 0 : 6) + (bottom ? 6 : 0) - 0);
    }
    /* afgeknotte piramide (auto-cabine): onder- en bovenrechthoek in lokale coördinaten */
    frustum(m, x0, x1, z0, z1, y0, tx0, tx1, tz0, tz1, y1, sideCol, topCol, glassCol) {
      if (this.n + 30 > this.max) return;
      if (typeof sideCol === 'string') sideCol = hx(sideCol); if (typeof topCol === 'string') topCol = hx(topCol); if (typeof glassCol === 'string') glassCol = hx(glassCol);
      const P = (x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
      const A = P(x0, y0, z1), B = P(x1, y0, z1), C = P(x1, y0, z0), D = P(x0, y0, z0), a = P(tx0, y1, tz1), b = P(tx1, y1, tz1), c = P(tx1, y1, tz0), d = P(tx0, y1, tz0);
      const w = this.white, nrm = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
      const gl = glassCol || sideCol;
      let n = nrm(A, B, b); this.face(A, B, b, a, n[0], n[1], n[2], gl, 1, w);       // +z zijkant
      n = nrm(C, D, d); this.face(C, D, d, c, n[0], n[1], n[2], gl, 1, w);               // -z zijkant
      n = nrm(B, C, c); this.face(B, C, c, b, n[0], n[1], n[2], gl, 1, w);               // voor (+x), voorruit
      n = nrm(D, A, a); this.face(D, A, a, d, n[0], n[1], n[2], gl, 1, w);               // achter (-x)
      n = nrm(a, b, c); this.face(a, b, c, d, n[0], n[1], n[2], topCol, 1, w);           // dak
      this.weld(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 1, 1, 1, 30);
    }
    /* vlak vlak plat op de grond, gedraaid; voor schaduwen, ringen, lichtvlekken */
    flat(cx, y, cz, ang, len, wid, uv, col, alpha) {
      if (this.n + 6 > this.max) return;
      const c = Math.cos(ang), s = Math.sin(ang), hl = len / 2, hw = wid / 2;
      const p = (lx, lz) => [cx + lx * c - lz * s, y, cz + lx * s + lz * c];
      this.face(p(-hl, hw), p(hl, hw), p(hl, -hw), p(-hl, -hw), 0, 1, 0, col, alpha, uv);
    }
    /* camera-vlak (sprite die naar de camera kijkt) */
    sprite(x, y, z, w, h, uv, col, alpha, anchorBottom) {
      if (this.n + 6 > this.max) return;
      const b = R.bb, hw = w / 2, y0 = anchorBottom ? 0 : -h / 2, y1 = y0 + h;   // b = camera-rechts (0..2), camera-omhoog (3..5), naar de kijker toe (6..8)
      const rx = b[0] * hw, ry = b[1] * hw, rz = b[2] * hw, u0x = b[3] * y0, u0y = b[4] * y0, u0z = b[5] * y0, u1x = b[3] * y1, u1y = b[4] * y1, u1z = b[5] * y1;
      const a = [x - rx + u0x, y - ry + u0y, z - rz + u0z], bb = [x + rx + u0x, y + ry + u0y, z + rz + u0z], c = [x + rx + u1x, y + ry + u1y, z + rz + u1z], d = [x - rx + u1x, y - ry + u1y, z - rz + u1z];
      this.face(a, bb, c, d, b[6], b[7], b[8], col, alpha, uv);
    }
    /* hoekpunt uit de tijdelijke ring-buffers (positie + normaal op index i) */
    pv(P, N, i, c, u, v) { this.vert(P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2], c, 1, u, v); }
    /* afgeknotte (elliptische) buis langs de lokale y-as, van y0 (straal rx0,rz0) naar y1 (rx1,rz1), middelpunt (cx,cz); gladde normalen.
       col = kleur onder, col1 = kleur boven (optioneel verloop); capT / capB = deksel boven / onder */
    tube(m, cx, cz, y0, y1, rx0, rz0, rx1, rz1, col, col1, seg, capT, capB, sq) {
      if (this.k < 1 && seg > 6) seg = Math.max(sq ? 12 : 5, Math.round(seg * this.k));
      const N = seg, need = N * 6 + (capT ? N * 3 : 0) + (capB ? N * 3 : 0);
      if (this.n + need > this.max) return;
      if (typeof col === 'string') col = hx(col);
      col1 = col1 ? (typeof col1 === 'string' ? hx(col1) : col1) : col;
      const tb = tab(N), cs = tb.c, sn = tb.s, h = (y1 - y0) || 1e-6, sl = ((rx0 + rz0) - (rx1 + rz1)) * 0.5 / h, nl = Math.hypot(1, sl), P = RP, Nn = RN, N1 = N + 1;
      for (let r = 0; r < 2; r++) {
        const y = r ? y1 : y0, rx = r ? rx1 : rx0, rz = r ? rz1 : rz0;
        for (let k = 0; k <= N; k++) {
          const c = cs[k], s = sn[k];
          let lx, lz, nx, nz;
          if (sq) {   // afgeronde rechthoek (superellips met exponent sq): voor carrosserieen
            const ac = Math.abs(c), as = Math.abs(s), ee = 2 / sq, sc = c < 0 ? -1 : 1, ss = s < 0 ? -1 : 1;
            lx = cx + rx * sc * Math.pow(ac, ee); lz = cz + rz * ss * Math.pow(as, ee);
            nx = sc * Math.pow(ac, 2 - ee) / (rx || 1e-4); nz = ss * Math.pow(as, 2 - ee) / (rz || 1e-4);
          } else { lx = cx + rx * c; lz = cz + rz * s; nx = c / (rx || 1e-4); nz = s / (rz || 1e-4); }
          const l = (Math.hypot(nx, nz) || 1) * nl; nx /= l; nz /= l; const ny = sl / nl, i = (r * N1 + k) * 3;
          P[i] = m[0] * lx + m[1] * y + m[2] * lz + m[3]; P[i + 1] = m[4] * lx + m[5] * y + m[6] * lz + m[7]; P[i + 2] = m[8] * lx + m[9] * y + m[10] * lz + m[11];
          Nn[i] = m[0] * nx + m[1] * ny + m[2] * nz; Nn[i + 1] = m[4] * nx + m[5] * ny + m[6] * nz; Nn[i + 2] = m[8] * nx + m[9] * ny + m[10] * nz;
        }
      }
      const n0 = this.n, w = this.white, u = w[0], v = w[1];
      for (let k = 0; k < N; k++) {
        const a = k * 3, b = (k + 1) * 3, dd = (N1 + k) * 3, cc = (N1 + k + 1) * 3;
        this.pv(P, Nn, a, col, u, v); this.pv(P, Nn, dd, col1, u, v); this.pv(P, Nn, cc, col1, u, v);
        this.pv(P, Nn, a, col, u, v); this.pv(P, Nn, cc, col1, u, v); this.pv(P, Nn, b, col, u, v);
      }
      for (let e = 0; e < 2; e++) {
        if (!(e ? capT : capB)) continue;
        const y = e ? y1 : y0, cc = e ? col1 : col, sg = e ? 1 : -1, off = e * N1 * 3;
        const px = m[0] * cx + m[1] * y + m[2] * cz + m[3], py = m[4] * cx + m[5] * y + m[6] * cz + m[7], pz = m[8] * cx + m[9] * y + m[10] * cz + m[11];
        const nx = m[1] * sg, ny = m[5] * sg, nz = m[9] * sg;
        for (let k = 0; k < N; k++) {
          const a = off + k * 3, b = off + (k + 1) * 3;
          const s1 = e ? b : a, s2 = e ? a : b;   // bovenkant: (midden, k+1, k); onderkant: (midden, k, k+1)
          this.vert(px, py, pz, nx, ny, nz, cc, 1, u, v);
          this.vert(P[s1], P[s1 + 1], P[s1 + 2], nx, ny, nz, cc, 1, u, v); this.vert(P[s2], P[s2 + 1], P[s2 + 2], nx, ny, nz, cc, 1, u, v);
        }
      }
      if (this.hull && (capT || capB)) {   // rand van het deksel: contour schuin naar buiten, voor zijkant en deksel gelijk
        const ax = m[1], ay = m[5], az = m[9], ym = (y0 + y1) / 2, mx = m[0] * cx + m[1] * ym + m[2] * cz + m[3], my = m[4] * cx + m[5] * ym + m[6] * cz + m[7], mz = m[8] * cx + m[9] * ym + m[10] * cz + m[11], a2 = ax * ax + ay * ay + az * az;
        for (let i = n0; i < this.n; i++) {
          const p = i * 3, dx = this.pos[p] - mx, dy = this.pos[p + 1] - my, dz = this.pos[p + 2] - mz, t = (dx * ax + dy * ay + dz * az) / a2, top = t > 0;
          if (top ? !capT : !capB) continue;
          let rx = dx - t * ax, ry = dy - t * ay, rz = dz - t * az; const l = Math.hypot(rx, ry, rz); if (l < 1e-5) continue;
          const q = (top ? 1 : -1) / Math.sqrt(a2); this.hn[p] = rx / l + ax * q; this.hn[p + 1] = ry / l + ay * q; this.hn[p + 2] = rz / l + az * q;
        }
      }
    }
    /* ellipsoide met middelpunt (cx,cy,cz), stralen (rx,ry,rz), nu x nv vlakjes, gladde normalen.
       o: lat0/lat1 (deel van de bol, radialen), keep(theta,phi) (welke vlakjes), prof(phi) (straalfactor, bv. kin), face (uv-cel van het gezicht, vlak geprojecteerd op de voorkant +x) */
    sph(m, cx, cy, cz, rx, ry, rz, col, nu, nv, o) {
      o = o || NOOPT; if (this.k < 1) { nu = Math.max(4, Math.round(nu * this.k)); nv = Math.max(3, Math.round(nv * this.k)); }
      if (this.n + nu * nv * 6 > this.max) return;
      if (typeof col === 'string') col = hx(col);
      const l0 = o.lat0 != null ? o.lat0 : -HPI, l1 = o.lat1 != null ? o.lat1 : HPI, tb = tab(nu), cs = tb.c, sn = tb.s, P = RP, Nn = RN, w = this.white, fc = o.face, prof = o.prof, keep = o.keep, nu1 = nu + 1;
      const e = 0.5 / 48;
      for (let j = 0; j <= nv; j++) {
        const ph = l0 + (l1 - l0) * j / nv, cp = Math.cos(ph), sp = Math.sin(ph), pf = prof ? prof(ph) : 1;
        for (let k = 0; k <= nu; k++) {
          const c = cs[k], s = sn[k], dx = rx * pf * cp * c, dy = ry * sp, dz = rz * pf * cp * s, lx = cx + dx, ly = cy + dy, lz = cz + dz;
          let nx = cp * c / rx, ny = sp / ry, nz = cp * s / rz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          const q = j * nu1 + k, i = q * 3;
          P[i] = m[0] * lx + m[1] * ly + m[2] * lz + m[3]; P[i + 1] = m[4] * lx + m[5] * ly + m[6] * lz + m[7]; P[i + 2] = m[8] * lx + m[9] * ly + m[10] * lz + m[11];
          Nn[i] = m[0] * nx + m[1] * ny + m[2] * nz; Nn[i + 1] = m[4] * nx + m[5] * ny + m[6] * nz; Nn[i + 2] = m[8] * nx + m[9] * ny + m[10] * nz;
          if (fc) {
            let fu = 0.5 - 0.5 * dz / rz, fv = 0.5 + 0.5 * dy / ry; fu = fu < e ? e : fu > 1 - e ? 1 - e : fu; fv = fv < e ? e : fv > 1 - e ? 1 - e : fv;
            RU[q] = fc[0] + (fc[2] - fc[0]) * fu; RV[q] = fc[1] + (fc[3] - fc[1]) * fv;
          }
        }
      }
      for (let j = 0; j < nv; j++) {
        const pa = l0 + (l1 - l0) * j / nv, pb = l0 + (l1 - l0) * (j + 1) / nv, southPole = Math.abs(Math.cos(pa)) < 1e-6, northPole = Math.abs(Math.cos(pb)) < 1e-6;
        for (let k = 0; k < nu; k++) {
          const th = (k + 0.5) / nu * 2 * PI;
          if (keep && !keep(th, (pa + pb) / 2)) continue;
          const qa = j * nu1 + k, qb = qa + 1, qd = qa + nu1, qc = qd + 1, front = fc && Math.cos(th) > 1e-3;
          const ua = front ? RU[qa] : w[0], va = front ? RV[qa] : w[1], ub = front ? RU[qb] : w[0], vb = front ? RV[qb] : w[1], uc = front ? RU[qc] : w[0], vc = front ? RV[qc] : w[1], ud = front ? RU[qd] : w[0], vd = front ? RV[qd] : w[1];
          if (!northPole) { this.pv(P, Nn, qa * 3, col, ua, va); this.pv(P, Nn, qd * 3, col, ud, vd); this.pv(P, Nn, qc * 3, col, uc, vc); }
          if (!southPole) { this.pv(P, Nn, qa * 3, col, ua, va); this.pv(P, Nn, qc * 3, col, uc, vc); this.pv(P, Nn, qb * 3, col, ub, vb); }
        }
      }
    }
    /* ring (torus) in het lokale y-z-vlak, as langs lokale x: hoofdellips (Ry,Rz) met middelpunt (cx,cy,cz), buisstraal r; voor de kaprand van een hoodie */
    torus(m, cx, cy, cz, Ry, Rz, r, col, nMaj, nMin) {
      if (this.n + nMaj * nMin * 6 > this.max) return;
      if (typeof col === 'string') col = hx(col);
      const P = RP, Nn = RN, w = this.white, tM = tab(nMaj), tm = tab(nMin), nm1 = nMin + 1;
      for (let i = 0; i <= nMaj; i++) {
        const ca = tM.c[i], sa = tM.s[i], L = Math.hypot(Ry * sa, Rz * ca) || 1, Ty = -Ry * sa / L, Tz = Rz * ca / L, ny = Rz * ca / L, nz = Ry * sa / L;   // Ty,Tz = raaklijn; (ny,nz) = naar buiten
        const py = cy + Ry * ca, pz = cz + Rz * sa;
        for (let k = 0; k <= nMin; k++) {
          const cb = tm.c[k], sb = tm.s[k], lx = cx + r * sb, ly = py + r * cb * ny, lz = pz + r * cb * nz, nx_ = sb, ny_ = cb * ny, nz_ = cb * nz, q = i * nm1 + k, j3 = q * 3;
          P[j3] = m[0] * lx + m[1] * ly + m[2] * lz + m[3]; P[j3 + 1] = m[4] * lx + m[5] * ly + m[6] * lz + m[7]; P[j3 + 2] = m[8] * lx + m[9] * ly + m[10] * lz + m[11];
          Nn[j3] = m[0] * nx_ + m[1] * ny_ + m[2] * nz_; Nn[j3 + 1] = m[4] * nx_ + m[5] * ny_ + m[6] * nz_; Nn[j3 + 2] = m[8] * nx_ + m[9] * ny_ + m[10] * nz_;
        }
      }
      for (let i = 0; i < nMaj; i++) for (let k = 0; k < nMin; k++) {
        const qa = i * nm1 + k, qb = qa + 1, qd = qa + nm1, qc = qd + 1, u = w[0], v = w[1];
        this.pv(P, Nn, qa * 3, col, u, v); this.pv(P, Nn, qd * 3, col, u, v); this.pv(P, Nn, qc * 3, col, u, v);
        this.pv(P, Nn, qa * 3, col, u, v); this.pv(P, Nn, qc * 3, col, u, v); this.pv(P, Nn, qb * 3, col, u, v);
      }
    }
    /* buis langs een gesloten lijn (pts = [x,y,z,...] in lokale coordinaten, tegen de klok in volgens het y-z-vlak): voor de kaprand die precies langs de rand van de kap loopt */
    loop(m, pts, r, col, nMin) {
      if (this.k < 1) nMin = 4;
      const nP = pts.length / 3; if (this.n + nP * nMin * 6 > this.max) return;
      if (typeof col === 'string') col = hx(col);
      let cx0 = 0, cy0 = 0, cz0 = 0; for (let i = 0; i < nP; i++) { cx0 += pts[i * 3]; cy0 += pts[i * 3 + 1]; cz0 += pts[i * 3 + 2]; } cx0 /= nP; cy0 /= nP; cz0 /= nP;
      const P = RP, Nn = RN, w = this.white, tm = tab(nMin), nm1 = nMin + 1;
      for (let i = 0; i <= nP; i++) {
        const a = (i % nP), p0 = ((i - 1 + nP) % nP) * 3, p1 = ((i + 1) % nP) * 3, o = a * 3;
        let tx = pts[p1] - pts[p0], ty = pts[p1 + 1] - pts[p0 + 1], tz = pts[p1 + 2] - pts[p0 + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let rx = pts[o] - cx0, ry = pts[o + 1] - cy0, rz = pts[o + 2] - cz0; const dd = rx * tx + ry * ty + rz * tz; rx -= dd * tx; ry -= dd * ty; rz -= dd * tz; const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
        const bx = ry * tz - rz * ty, by = rz * tx - rx * tz, bz = rx * ty - ry * tx;   // Rr x T
        for (let k = 0; k <= nMin; k++) {
          const cb = tm.c[k], sb = tm.s[k], nx_ = sb * bx + cb * rx, ny_ = sb * by + cb * ry, nz_ = sb * bz + cb * rz, lx = pts[o] + r * nx_, ly = pts[o + 1] + r * ny_, lz = pts[o + 2] + r * nz_, j3 = (i * nm1 + k) * 3;
          P[j3] = m[0] * lx + m[1] * ly + m[2] * lz + m[3]; P[j3 + 1] = m[4] * lx + m[5] * ly + m[6] * lz + m[7]; P[j3 + 2] = m[8] * lx + m[9] * ly + m[10] * lz + m[11];
          Nn[j3] = m[0] * nx_ + m[1] * ny_ + m[2] * nz_; Nn[j3 + 1] = m[4] * nx_ + m[5] * ny_ + m[6] * nz_; Nn[j3 + 2] = m[8] * nx_ + m[9] * ny_ + m[10] * nz_;
        }
      }
      for (let i = 0; i < nP; i++) for (let k = 0; k < nMin; k++) {
        const qa = i * nm1 + k, qb = qa + 1, qd = qa + nm1, qc = qd + 1, u = w[0], v = w[1];
        this.pv(P, Nn, qa * 3, col, u, v); this.pv(P, Nn, qd * 3, col, u, v); this.pv(P, Nn, qc * 3, col, u, v);
        this.pv(P, Nn, qa * 3, col, u, v); this.pv(P, Nn, qc * 3, col, u, v); this.pv(P, Nn, qb * 3, col, u, v);
      }
    }
    /* gladde slang door een rij ringen: elke ring = [x,y,z, tx,ty,tz (looprichting), ra (voor/achter), rb (opzij)].
       o: sq (superellips, > 2 = hoekiger), c0/c1 (bolling van de uiteinden, 0 = open), up (richting van 'opzij', standaard z) */
    loft(m, rings, seg, col, o) {
      o = o || NOOPT; if (typeof col === 'string') col = hx(col); if (this.k < 1) seg = Math.max(o.sq > 2.8 ? 8 : 5, Math.round(seg * this.k));
      let L = rings; const cap = (q, sg, h) => (this.k > 0.7 ? [[0.5, 0.866], [0.85, 0.527], [1, 0.02]] : this.k > 0.5 ? [[0.7, 0.7], [1, 0.02]] : [[0.85, 0.02]]).map((e) => [q[0] + q[3] * sg * h * e[0], q[1] + q[4] * sg * h * e[0], q[2] + q[5] * sg * h * e[0], q[3], q[4], q[5], q[6] * e[1], q[7] * e[1]]);
      if (o.c0) L = cap(L[0], -1, o.c0).reverse().concat(L); if (o.c1) L = L.concat(cap(L[L.length - 1], 1, o.c1));
      const J = L.length, N1 = seg + 1; if (this.n + J * seg * 6 > this.max || J * N1 * 3 > RP.length) return;
      const tb = tab(seg), P = RP, Nn = RN, ux = o.up ? o.up[0] : 0, uy = o.up ? o.up[1] : 0, uz = o.up ? o.up[2] : 1, ee = o.sq ? 2 / o.sq : 1;
      for (let j = 0; j < J; j++) {
        const q = L[j]; let tx = q[3], ty = q[4], tz = q[5]; let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        const dt = ux * tx + uy * ty + uz * tz; let sx = ux - tx * dt, sy = uy - ty * dt, sz = uz - tz * dt; l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
        const fx = ty * sz - tz * sy, fy = tz * sx - tx * sz, fz = tx * sy - ty * sx;
        for (let k = 0; k <= seg; k++) {
          let c = tb.c[k], s = tb.s[k]; if (ee !== 1) { c = Math.sign(c) * Math.pow(Math.abs(c), ee); s = Math.sign(s) * Math.pow(Math.abs(s), ee); }
          c *= q[6]; s *= q[7]; const lx = q[0] + fx * c + sx * s, ly = q[1] + fy * c + sy * s, lz = q[2] + fz * c + sz * s, i = (j * N1 + k) * 3;
          P[i] = m[0] * lx + m[1] * ly + m[2] * lz + m[3]; P[i + 1] = m[4] * lx + m[5] * ly + m[6] * lz + m[7]; P[i + 2] = m[8] * lx + m[9] * ly + m[10] * lz + m[11];
        }
      }
      for (let j = 0; j < J; j++) for (let k = 0; k <= seg; k++) {
        const i = (j * N1 + k) * 3, a = (Math.max(0, j - 1) * N1 + k) * 3, b = (Math.min(J - 1, j + 1) * N1 + k) * 3, c = (j * N1 + (k + seg - 1) % seg) * 3, d = (j * N1 + (k + 1) % seg) * 3;
        const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz);
        if (l < 1e-7) { const q = L[j], g = j ? 1 : -1; nx = (m[0] * q[3] + m[1] * q[4] + m[2] * q[5]) * g; ny = (m[4] * q[3] + m[5] * q[4] + m[6] * q[5]) * g; nz = (m[8] * q[3] + m[9] * q[4] + m[10] * q[5]) * g; l = Math.hypot(nx, ny, nz) || 1; }
        Nn[i] = nx / l; Nn[i + 1] = ny / l; Nn[i + 2] = nz / l;
      }
      const u = this.white[0], v = this.white[1];
      for (let j = 0; j < J - 1; j++) {
        const cc = L[j][8] || col;
        for (let k = 0; k < seg; k++) { const a = (j * N1 + k) * 3, b = a + 3, d = a + N1 * 3, c = d + 3; this.pv(P, Nn, a, cc, u, v); this.pv(P, Nn, d, cc, u, v); this.pv(P, Nn, c, cc, u, v); this.pv(P, Nn, a, cc, u, v); this.pv(P, Nn, c, cc, u, v); this.pv(P, Nn, b, cc, u, v); }
      }
    }
    commit() {
      this.geo.setDrawRange(0, this.n); this.mesh.visible = this.n > 0;
      const up = (a) => { if (a.clearUpdateRanges) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); } a.needsUpdate = true; };   // alleen het gebruikte stuk naar de videokaart
      if (!this.n) return;
      up(this.ap); up(this.an); up(this.ac); up(this.au); if (this.hull) { up(this.ah); up(this.ax); }
    }
  }

  /* ---------- eigen vakje per poppetje en voertuig ----------
     Tekenen (alle vlakjes uitrekenen en naar de videokaart sturen) kost veel meer dan verplaatsen. Daarom houdt iedereen zijn laatste vorm vast:
     dichtbij wordt die elk beeld ververst, verder weg om de paar beelden, geparkeerd bijna nooit. Verplaatsen en draaien gaat wel elk beeld, via de matrix. */
  const VAK = 16, vakken = new Map(), vrijVak = []; let klad = null, beeldNr = 0, vakN = 0, vakTeken = 0; const kijkF = new THREE.Frustum(), kijkM = new THREE.Matrix4(), kijkS = new THREE.Sphere(), m4a = new THREE.Matrix4(), m4b = new THREE.Matrix4(), m4s = new THREE.Matrix4();
  class Vak {
    constructor() { this.cap = 0; this.n = 0; this.geo = null; this.mesh = new THREE.Mesh(undefined, solid.mesh.material); this.lijn = new THREE.Mesh(undefined, solid.lijn.material); [this.mesh, this.lijn].forEach((m) => { m.matrixAutoUpdate = false; m.visible = false; R.scene().add(m); }); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.renderOrder = 1; this.lijn.renderOrder = 1.1; }
    vul(d, r) {
      const n = d.n; if (n > this.cap) { if (this.geo) this.geo.dispose(); this.cap = Math.ceil(n * 1.25 / 300) * 300; const b = (this.buf = new THREE.InterleavedBuffer(new Float32Array(this.cap * VAK), VAK)); b.setUsage(THREE.DynamicDrawUsage); const g = (this.geo = new THREE.BufferGeometry()); [['position', 3, 0], ['normal', 3, 3], ['color', 3, 6], ['uv', 2, 9], ['hn', 3, 11], ['aux', 2, 14]].forEach((q) => g.setAttribute(q[0], new THREE.InterleavedBufferAttribute(b, q[1], q[2]))); g.boundingSphere = new THREE.Sphere(); this.mesh.geometry = this.lijn.geometry = g; }
      const a = this.buf.array, P = d.pos, N = d.nor, C = d.col, U = d.uv, H = d.hn, X = d.aux;
      for (let i = 0, k = 0, p = 0, u = 0; i < n; i++, k += VAK, p += 3, u += 2) { a[k] = P[p]; a[k + 1] = P[p + 1]; a[k + 2] = P[p + 2]; a[k + 3] = N[p]; a[k + 4] = N[p + 1]; a[k + 5] = N[p + 2]; a[k + 6] = C[p]; a[k + 7] = C[p + 1]; a[k + 8] = C[p + 2]; a[k + 9] = U[u]; a[k + 10] = U[u + 1]; a[k + 11] = H[p]; a[k + 12] = H[p + 1]; a[k + 13] = H[p + 2]; a[k + 14] = X[u]; a[k + 15] = X[u + 1]; }
      if (this.buf.clearUpdateRanges) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, n * VAK); } this.buf.needsUpdate = true; this.n = n; this.geo.setDrawRange(0, n); this.geo.boundingSphere.radius = r;
    }
  }
  /* staat iets (met zijn schaduw) in beeld? */
  const inBeeld = (x, y, z, r) => { kijkS.center.set(x, y, z); kijkS.radius = r; return kijkF.intersectsSphere(kijkS); };
  /* teken e op x,y,z met hoek a; fn(d) tekent alles in d; om = om de hoeveel beelden de vorm ververst wordt */
  function inVak(e, x, y, z, a, r, om, fn) {
    if (!inBeeld(x, y + 8, z, r + 55)) return;
    let v = vakken.get(e); if (!v) { v = vrijVak.pop() || new Vak(); v.nr = -99; vakken.set(e, v); }
    if (beeldNr - v.nr >= om || v.gezien < beeldNr - 1) { klad.reset(); fn(klad); v.vul(klad, r); v.x = x; v.y = y; v.z = z; v.a = a; v.nr = beeldNr - (v.nr === -99 && om > 1 ? (vakken.size % om) : 0); v.geo.boundingSphere.center.set(x, y + 8, z); vakTeken += klad.n; }
    v.gezien = beeldNr; vakN += v.n; const sq = GT.feel ? GT.feel.maat(e) : 1; { const k = R.traag && R.camTP ? R.camera().position : null; v.mesh.castShadow = !k || Math.hypot(x - k.x, z - k.z) < 130; } m4a.makeRotationY(v.a - a); m4b.makeTranslation(-v.x, -v.y, -v.z); if (sq !== 1) { const b = 1 / Math.sqrt(sq); m4s.makeScale(b, sq, b); m4a.multiply(m4s); } m4a.multiply(m4b); m4a.elements[12] += x; m4a.elements[13] += y; m4a.elements[14] += z;
    v.mesh.matrix.copy(m4a); v.lijn.matrix.copy(m4a); v.mesh.matrixWorldNeedsUpdate = v.lijn.matrixWorldNeedsUpdate = true; v.mesh.visible = v.lijn.visible = v.n > 0;
  }
  function ruimVakken() { vakken.forEach((v, e) => { if (v.gezien === beeldNr) return; v.mesh.visible = v.lijn.visible = false; if (beeldNr - v.gezien > 90) { vakken.delete(e); vrijVak.push(v); } }); }

  /* ---------- opzet ---------- */
  let solid, silh, heroD, fxA, fxB, fxC, built = false, faces, fxt;
  let opT = 0, opR = null;
  function setup() {
    built = true;
    const sc = R.scene();
    faces = R.faces = R.tex.faces(); fxt = R.tex.fx();
    const wc = faces.cell(0);
    const TN = R.toon, line = (dyn, order) => { const m = new THREE.Mesh(dyn.geo, TN.line('hero', true, order > 2 ? { transparent: true } : null)); m.frustumCulled = false; m.renderOrder = order; sc.add(m); return m; };
    solid = new Dyn(210000, TN.mat({ map: faces.tex, trap: 'mens', glans: true }), false);
    if (R.volDyn) R.volDyn.push(solid.mesh.material);
    solid.white = [(wc[0] + wc[2]) / 2, (wc[1] + wc[3]) / 2, (wc[0] + wc[2]) / 2 + 0.0001, (wc[1] + wc[3]) / 2 + 0.0001];
    solid.mesh.castShadow = true; solid.mesh.receiveShadow = true; solid.mesh.renderOrder = 1;
    sc.add(solid.mesh); solid.lijn = line(solid, 1.1); klad = new Dyn(60000, solid.mesh.material, false); klad.white = solid.white;
    /* de held en zijn voertuig staan in een eigen mesh die NA het silhouet wordt getekend: het gele silhouet (dezelfde vorm, gestreept) is alleen te zien waar hij achter iets staat */
    heroD = new Dyn(40000, TN.mat({ map: faces.tex, trap: 'mens', glans: true, transparent: true }), false);
    heroD.white = solid.white; heroD.mesh.castShadow = true; heroD.mesh.receiveShadow = true; heroD.mesh.renderOrder = 3.6; sc.add(heroD.mesh); heroD.lijn = line(heroD, 3.55);
    silh = new THREE.Mesh(heroD.geo, TN.silh('#ffd23f')); silh.frustumCulled = false; silh.renderOrder = 3.5; sc.add(silh);
    fxA = new Dyn(12000, new THREE.MeshBasicMaterial({ vertexColors: true, map: fxt.tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), true);
    fxA.mesh.renderOrder = 2; sc.add(fxA.mesh);
    fxC = new Dyn(3000, fxA.mesh.material, true); fxC.mesh.renderOrder = 3.7; sc.add(fxC.mesh);   // stof en inslagen: na het silhouet, anders schijnt de held er gestreept doorheen
    fxB = new Dyn(16000, new THREE.MeshBasicMaterial({ vertexColors: true, map: fxt.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), true);
    fxB.mesh.renderOrder = 4; sc.add(fxB.mesh);
    fxB.glow = null; R.dynFx = { fxB, FUV: (k) => fxt.uv(k) };
    R.CY = Math.cos(52 * PI / 180); R.SY = Math.sin(52 * PI / 180);
    R.dynStats = () => ({ solid: solid.n, vak: vakN, getekend: vakTeken, vakken: vakken.size, hero: heroD.n, fxA: fxA.n, fxB: fxB.n });
  }
  const FUV = (k) => fxt.uv(k);

  /* ---------- personen ---------- */
  const sm = { m: M3(), a: M3(), b: M3(), c: M3(), d: M3() };
  const white = [1, 1, 1];
  const mix = (c, t, w) => [c[0] + ((w || 1) - c[0]) * t, c[1] + ((w || 1) - c[1]) * t, c[2] + ((w || 1) - c[2]) * t];
  function faceCell(acc) {
    if (acc.includes('shades')) return 2; if (acc.includes('glasses')) return 3; if (acc.includes('beard')) return 5; if (acc.includes('stache')) return 4; if (acc.includes('grill')) return 7; return 1;
  }
  const lookCache = new WeakMap();
  function prep(look) {
    let q = lookCache.get(look); if (q) return q;
    q = {
      skin: hx(look.skin || '#e0ac82'), hair: hx(look.hair || '#222222'), shirt: hx(look.shirt || '#888888'), pants: hx(look.pants || '#2a4a8a'), shoes: hx(look.shoes || '#eeeeee'),
      maat: look.maat || 1, cap: hx(look.cap || '#223a8a'), acc: look.acc || [], fat: look.thin ? -0.55 : look.fat | 0, style: look.style || 'short', long: look.long !== false, hoodie: !!look.hoodie, logo: !!look.logo,
    };
    q.face = faceCell(q.acc); q.fuv = faces.cell(q.face); q.fem = !!look.fem; q.stype = look.stype; q.held = !!look.held; q.vast = look.vast || null; q.kwast = look.kwast || '#ffce3a'; q.streep = look.streep ? hx(look.streep) : null; q.kous = look.kous ? hx(look.kous) : null; q.sok = look.sok ? hx(look.sok) : null; q.band = look.band ? look.band.map(hx) : null;
    q.mouth = look.mouth != null ? look.mouth : (() => { const r = Math.random(); return r < 0.3 ? 0 : r < 0.5 ? 1 : r < 0.6 ? 2 : r < 0.8 ? 3 : r < 0.9 ? 4 : 5; })();
    // eigen trekken per uiterlijk: altijd dezelfde voor hetzelfde personage
    let h = 7; const ks = (look.skin || '') + (look.hair || '') + (look.shirt || '') + (look.pants || '') + (look.style || ''); for (let i = 0; i < ks.length; i++) h = (h * 31 + ks.charCodeAt(i)) >>> 0; const rn = () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8 & 1023) / 1023; };
    q.v = q.held || q.style === 'hood' ? { kaak: 1, kin: 1, neus: 1, oog: 1, lid: 0.22, brauw: 1, scheef: 0, rood: 0.14, kant: 1 } : { kaak: (q.fem ? 0.84 : 0.92) + rn() * 0.22 + Math.max(0, q.fat) * 0.07, kin: 0.7 + rn() * 0.7, neus: 0.8 + rn() * 0.75, oog: 0.88 + rn() * 0.24, lid: -0.05 + rn() * 0.75, brauw: 0.75 + rn() * 0.8, scheef: (rn() - 0.5) * 0.3, rood: 0.08 + rn() * 0.3, kant: rn() < 0.5 ? -1 : 1 };
    lookCache.set(look, q); return q;
  }
  /* wie een helm op heeft (scooter) krijgt een tweede uiterlijk met helm */
  const helmCache = new WeakMap(); const metHelm = (look) => { let l = helmCache.get(look); if (!l) { l = Object.assign({}, look, { acc: (look.acc || []).filter((a) => ['cap', 'strawhat', 'icehat', 'paperhat'].indexOf(a) < 0).concat(look.helm === 'open' ? 'helmopen' : 'helm') }); if (l.style === 'hood') { l.style = 'short'; l.hoodie = true; } helmCache.set(look, l); } return l; };
  const cl1 = (x) => Math.max(-0.2, Math.min(0.2, x));
  const RIJDER = R.RIJDER = { skin: '#d8a880', hair: '#2a1c14', style: 'short', shirt: '#2a2a40', pants: '#2a3a58', shoes: '#16161a', long: true };
  let plKey = '', plLook = null;
  function playerLook() {
    const f = S.stats.fat, k = S.outfit + '|' + S.hood + '|' + S.hairStyle + '|' + (S.ketting === 2) + '|' + S.hairCol + '|' + (f < 35 ? 0 : f < 65 ? 1 : 2) + '|' + (S.sprayTop || '') + '|' + (S.sprayPants || '');
    if (k !== plKey) { plKey = k; plLook = GT.playerLook(); }
    return plLook;
  }
  function normA(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  const DIRA = { r: 0, d: PI / 2, l: PI, u: -PI / 2 };

  const PS = 0.80, person = (d, q, o) => R.people.draw(d, q, o);   // het lijf zelf staat in r3d_people.js
  let PLOD = 1, solidN = 0;   // detailfactor voor alles behalve de held, en hoekpunten in het vorige beeld
  function pedPose(e, dt, isP) {
    const r = e._r || (e._r = { ang: e.dir ? DIRA[e.dir] : 0, amp: 0, pa: e.anim, gy: null });
    let target;
    if (isP && (e.fx || e.fy)) target = Math.atan2(e.fy, e.fx); else if (e.ha != null && e.haD === e.dir) target = e.ha; else target = DIRA[e.dir] != null ? DIRA[e.dir] : r.ang;
    if (!isP && e.atkT > 0 && e.atkAng != null) target = e.atkAng;   // slaand/schoppend poppetje kijkt naar zijn slachtoffer
    if (e.poseAng != null) target = e.poseAng;   // vastgehouden (oren / Boston crab): hoek wordt van buitenaf bepaald
    if (e.dead) target = r.ang;
    const da = normA(target - r.ang); r.turn = (r.turn || 0) + (GT.clamp(da, -1, 1) - (r.turn || 0)) * Math.min(1, dt * 9); r.ang = normA(r.ang + da * Math.min(1, dt * (isP ? 16 : 8)));
    const da2 = Math.abs(e.anim - r.pa), moving = da2 > 1e-4 && !e.dead; r.pa = e.anim;
    r.amp += ((moving ? 1 : 0) - r.amp) * Math.min(1, dt * 14);
    r.sw = Math.sin(e.anim * PI) * 0.75 * r.amp;
    const rate = moving ? da2 / Math.max(dt, 1e-3) : 0; r.rate = (r.rate || 0) + (rate - (r.rate || 0)) * Math.min(1, dt * 8);   // staptempo: bepaalt of iemand wandelt of rent
    return r;
  }

  /* ---------- auto's ---------- */
  /* trekstang tussen de tractor en het gesleepte voertuig: stang met oogje aan beide uiteinden */
  function towBar(d, c, gy) {
    const t = c.tow, o = t && t.car; if (!o || t.ex == null) return;
    const D1 = GT.CARS[c.type], cs = Math.cos(c.ang), sn = Math.sin(c.ang), ped = !o.type;
    const ax = c.x - cs * (D1.l / 2 - 1.5), az = c.y - sn * (D1.l / 2 - 1.5);
    const bx = t.ex, bz = t.ey;
    const len = Math.hypot(bx - ax, bz - az); if (len < 0.5) return;
    const a = Math.atan2(bz - az, bx - ax), y = gy + (ped ? 1.6 : 2.9), rm = sm.d, tm = sm.c, pm = sm.b;
    rotY(rm, -a); tr(tm, (ax + bx) / 2, y, (az + bz) / 2); mul(tm, rm, pm); d.box(pm, len / 2, ped ? 0.3 : 0.55, ped ? 0.3 : 0.55, ped ? '#8a6a3a' : '#2c2c32');
    tr(tm, ax, gy + 2.9, az); mul(tm, rm, pm); d.box(pm, 1.1, 0.95, 1.4, '#d6b23a');
    if (!ped) { tr(tm, bx, y, bz); mul(tm, rm, pm); d.box(pm, 1.1, 0.95, 1.4, '#d6b23a'); }
  }
  const car = (d, c, o) => (R.cars[c.type] || R.cars.hatch)(d, c, o);   // de carrosserieen staan in r3d_cars.js
  /* ---------- hoofdupdate ---------- */
  let lastT = 0;
  const gh = (M, x, z) => R.groundH(M, x, z);
  R.dyn = {
    update(M, night) {
      if (!built) setup();
      const now = performance.now(), dt = GT.feel && GT.feel.stil ? 0 : Math.min(0.1, (now - lastT) / 1000 || 0.016); lastT = now;
      solidN = solid.n + vakN; solid.reset(); heroD.reset(); fxA.reset(); fxB.reset(); fxC.reset(); beeldNr++; vakN = vakTeken = 0;
      { const k = R.oog || R.camera(); kijkM.multiplyMatrices(k.projectionMatrix, m4a.copy(k.matrixWorld).invert()); kijkF.setFromProjectionMatrix(kijkM); }
      const cam = R.cam, tpv = R.camTP, vx0 = cam.x - (tpv ? 340 : 280), vx1 = cam.x + (tpv ? 340 : 280), vz0 = cam.z - (tpv ? 340 : 230), vz1 = cam.z + (tpv ? 340 : 260);
      const inV = (x, z) => x > vx0 && x < vx1 && z > vz0 && z < vz1;
      /* detail per persoon en voertuig: dichtbij de camera vol, verder weg of in de drukte minder vlakjes */
      // het budget stuurt zichzelf: komt er te veel in beeld, dan zakt het detail in kleine stappen (telefoon eerder dan laptop)
      { const doel = R.small ? (R.camMode === 'schuin' ? 36000 : 52000)  : 80000, q = beeldNr % 8 ? 0.7 : solidN / doel; if (q > 1) PLOD = Math.max(0.42, PLOD * (q > 1.4 ? 0.8 : 0.95)); else if (q < 0.4) PLOD = Math.min(1, PLOD * 1.03); }
      const ey = R.camera().position, lodP = (x, z) => { if (!tpv) return (R.camMode === 'schuin' ? 0.66 : 0.58) * PLOD; const a = Math.hypot(x - ey.x, z - ey.z); return (a < 60 ? 0.95 : a < 120 ? 0.62 : 0.45) * PLOD; };
      const lodC = (x, z) => { if (!tpv) return 0.72 * PLOD; const a = Math.hypot(x - ey.x, z - ey.z); return (a < 110 ? 1 : a < 200 ? 0.7 : 0.5) * PLOD; };
      const traag = R.traag || 0, omC = (c) => { if (c.driver === 'player' || c.tow || c.towBy || c.hitT > 0) return 1; const a = Math.hypot(c.x - ey.x, c.y - ey.z); if (!c.driver && Math.abs(c.sp || 0) < 0.5 && !(c.schok > 0) && !c._dans && !(c.losT > S.time - 1.5) && !c.siren && !(c.fire > 0)) return 40; return tpv && a < 90 ? 1 : (tpv ? (a < 170 ? 2 : 4) : 2) + traag; };
      const omP = (e) => { if (e.hitT > 0) return 1; const a = Math.hypot(e.x - ey.x, e.y - ey.z); return tpv && a < 75 ? 1 : (tpv ? (a < 140 ? 2 : 4) : e.atkT > 0 ? 1 : 2) + traag; };
      const pl = S.p, drawnPlayer = pl && !pl.car;
      R.pickEntities = []; // voor debug
      /* bandensporen (vlakke donkere streepjes op de grond; vervagen na ~24 s) */
      if (S.skids) {
        for (let i = S.skids.length - 1; i >= 0; i--) {
          const k = S.skids[i], age = S.time - k.t;
          if (age > 24) { S.skids.splice(0, i + 1); break; }
        }
        for (const k of S.skids) {
          const mx = (k.x1 + k.x2) / 2, mz = (k.y1 + k.y2) / 2; if (!inV(mx, mz)) continue;
          const age = S.time - k.t, ln = Math.hypot(k.x2 - k.x1, k.y2 - k.y1) + 0.6;
          fxB.flat(mx, gh(M, mx, mz) + 0.22, mz, Math.atan2(k.y2 - k.y1, k.x2 - k.x1), ln, 1.9, FUV('white'), [0.06, 0.05, 0.07], 0.7 * k.a * Math.min(1, (24 - age) / 8));
        }
      }
      /* auto's */
      for (const c of S.cars) {
        if (!inV(c.x, c.y)) continue;
        const gr = R.ondergrond(M, c), gy = gr.y, o = { gr, x: c.x, y: gy, z: c.y, flash: c.hitT > 0 && Math.floor(c.hitT * 40) % 2, brake: c._brake };
        const HV = GT.CARS[c.type].hover;
        if (HV) o.y = gy + 3.2 + Math.sin(S.time * 4.2 + c.id) * 0.45;
        const zelf = c.driver === 'player', teken = []; const doe = (fn) => { if (zelf) fn(heroD); else teken.push(fn); };
        doe((dC) => { dC.k = zelf ? 1 : lodC(c.x, c.y); car(dC, c, o); dC.k = 1; });
const ZP = R.zitplek[c.type];
        if (ZP && !c.wreck && (c.driver || GT.CARS[c.type].scoot)) {   // open voertuig: de bestuurder zit zichtbaar op zijn plek (speler = de held zelf, AI = eigen personage)
          let lk = c.driver === 'player' ? playerLook() : c.rider || (GT.CARS[c.type].scoot ? null : RIJDER);
          if (lk) { let bord = 0;
            if (ZP.helm) lk = metHelm(lk);
            if (c.star === 'arnol') bord = 1;
            const cs0 = Math.cos(c.ang), sn0 = Math.sin(c.ang), wv = c.waveT > 0, wh = c.wh || 0, xl = ZP.x * Math.cos(wh * 0.75) - (ZP.helm ? wh * 1.6 : 0), v0 = c._v || {};
            const so = { bord, x: c.x + cs0 * xl, y: o.y + ZP.y - (ZP.helm ? 1.5 : 2.6) + wh * 1.2 + Math.sin(gr.nk) * xl, grond: gy, z: c.y + sn0 * xl, ang: c.ang, swing: 0, flash: o.flash, dead: 0, gun: null, arms: { r: 0.9, l: 0.9 }, angry: 0, scared: 0, sit: 1, legK: 1.35, bars: ZP.bars, id: c.id, lean: ZP.helm ? -0.22 + wh * 0.5 : cl1(-(v0.pit || 0) * 2), rol: ZP.helm ? (v0.roll || 0) * 3.2 : 0 };
            if (c.driver === 'player' && GT.CARS[c.type].scoot) { so.gun = 'grijper'; so.mep = c.mep == null ? -1 : c.mep; so.mepA = c.mepA || 0; if (so.mep >= 0) { so.angry = 1; so.lean = 0.12 - 0.4 * Math.sin(Math.min(1, so.mep * 1.6) * PI); } }   // de speler heeft de grijpstok van Hennie in zijn linkerhand
            else if (c.star === 'hennie' || c.hasGrijper) {   // eigen klokje per ronde van 5,2 s; tijdens het rijden houdt hij het blikje gewoon vast
              const D = 5.2; let u = c._grijp == null ? 0 : c._grijp; if (!(Math.abs(c.sp) > 5 && u >= 0.4 && u < 0.6)) u += dt / D; c._grijp = u % 1; so.gun = 'grijper'; so.grijp = c._grijp; so.grijpD = D;
            }
            if (ZP.fiets) { c._trap = ((c._trap || 0) - (Math.abs(c.sp) > 3 ? c.sp * dt * 0.16 : 0)) % (2 * PI); so.trap = c._trap; so.y = o.y + ZP.y - 2.6; so.lean = 0.02 - wh * 0.34; if (wh > 0.01) { const w = wh * 0.62, wc = Math.cos(w), ws = Math.sin(w), bx = -3.9 + (ZP.x + 3.9) * wc - (ZP.y - 5.5) * ws; so.kip = w; so.x = c.x + cs0 * bx; so.z = c.y + sn0 * bx; so.y = o.y + 2.9 + (ZP.x + 3.9) * ws + (ZP.y - 5.5) * wc; } so.rol = (v0.roll || 0) * 3 + Math.sin(S.time * 34) * 0.16 * (c.schok || 0); }
            c._zw = Math.max(0, Math.min(1, (c._zw || 0) + (wv ? dt : -dt) * 4)); if (c._zw > 0) so.wave = c._zw;   // arm gaat vloeiend omhoog en weer terug naar het stuur
            if (c.driver === 'player' && S.p.atkT > 0) so.angry = 1;
            if (c.bark && c.bark.t > 0) so.praat = 1;
            doe((dC) => { dC.k = zelf ? 1 : lodP(c.x, c.y); person(dC, prep(lk), so); dC.k = 1; });
          }
        }
        if (!zelf) inVak(c, o.x, o.y, o.z, c.ang, GT.CARS[c.type].l / 2 + 16, omC(c), (d) => teken.forEach((f) => f(d)));
        if (c.tow) towBar(c.driver === 'player' ? heroD : solid, c, o.y);
        if (HV && !c.wreck) { // stofkussen/spray onder de hovercraft en rook uit de ramen van de verrookte variant
          const cs0 = Math.cos(c.ang), sn0 = Math.sin(c.ang), spd = Math.min(1, Math.abs(c.sp) / 150);
          fxB.flat(c.x, gy + 0.4, c.y, c.ang, 44, 30, FUV('glow'), [0.85, 0.92, 0.96], 0.1 + 0.16 * spd); if (c._dans) { const q = c._dans; fxB.flat(c.x, gy + 0.5, c.y, c.ang, 66, 50, FUV('glow'), q.kl, 0.85 * q.gl); fxB.sprite(c.x, gy + 5, c.y, 52, 30, FUV('glow'), q.kl, 0.4 * q.gl); }
          if (c.type === 'hover') for (let k = 0; k < 8; k++) {
            const ph = (S.time * 0.42 + k / 8 + c.id * 0.173) % 1, sd = k % 2 ? 1 : -1, lx = 2.2 + ((k >> 1) % 3 - 1) * 2.6, lz = sd * (4.5 + ph * 9);
            fxB.sprite(c.x + cs0 * lx - sn0 * lz, gy + 13 + ph * 16, c.y + sn0 * lx + cs0 * lz, 6 + ph * 17, 6 + ph * 17, FUV('glow'), [0.82, 0.9, 0.8], 0.7 * Math.pow(1 - ph, 1.2) * Math.min(1, ph * 7));
          }
        }
        // gloed: sirenes, wrakken, koplampen
        const TY = GT.CARS[c.type];
        if (c.siren && !c.wreck) {
          const on = Math.floor(S.time * 7) % 2, cs = Math.cos(c.ang), sn = Math.sin(c.ang), side = [-sn * 2, cs * 2];
          fxB.sprite(c.x + side[0], gy + 11, c.y + side[1], 22, 22, FUV('glow'), on ? [1, 0.2, 0.2] : [0.2, 0.3, 1], 0.55);
          fxB.sprite(c.x - side[0], gy + 11, c.y - side[1], 22, 22, FUV('glow'), on ? [0.2, 0.3, 1] : [1, 0.2, 0.2], 0.55);
        }
        if (c.wreck) fxB.sprite(c.x, gy + 8, c.y, 18, 18, FUV('glow'), [1, 0.5, 0.15], 0.45 + 0.25 * Math.sin(S.time * 14));
        if (c.type === 'droom' && !c.wreck) { const ts = S.time * 1.6; fxB.sprite(c.x, gy + 9, c.y, 34, 34, FUV('glow'), [0.8 + 0.2 * Math.sin(ts), 0.55 + 0.35 * Math.sin(ts + 2.1), 0.9 + 0.1 * Math.sin(ts + 4.2)], 0.3 + 0.12 * Math.sin(S.time * 3)); }
        if (night > 0.15 && !c.wreck && TY.fiets && c.driver) { fxB.flat(c.x + Math.cos(c.ang) * 16, gy + 0.3, c.y + Math.sin(c.ang) * 16, c.ang, 22, 12, FUV('glow'), [1, 0.95, 0.65], Math.min(0.5, night * 0.6)); }
        else if (night > 0.15 && !c.wreck && (c.driver === 'player' || c.driver === 'ai' || c.driver === 'cop')) {
          const cs = Math.cos(c.ang), sn = Math.sin(c.ang), L = TY.l, a = Math.min(0.7, night * 0.95);
          fxB.flat(c.x + cs * (L / 2 + 17), gy + 0.3, c.y + sn * (L / 2 + 17), c.ang, 46, 30, FUV('glow'), [1, 0.95, 0.65], a);
          fxB.sprite(c.x + cs * (L / 2 + 1) - sn * 3.5, gy + 4, c.y + sn * (L / 2 + 1) + cs * 3.5, 9, 9, FUV('glow'), [1, 0.95, 0.7], a);
          fxB.sprite(c.x + cs * (L / 2 + 1) + sn * 3.5, gy + 4, c.y + sn * (L / 2 + 1) - cs * 3.5, 9, 9, FUV('glow'), [1, 0.95, 0.7], a);
        }
      }
      /* personen */
      const meleePose = (e, o, r) => {   // stoot of trap: zelfde animatie voor de speler en voor poppetjes die terugslaan
        const k = e.atkK || 'pr', ph = Math.min(1, 1 - e.atkT / (e.atkDur || 0.32)), a = Math.sin(ph * PI), ex = Math.min(1, a * 1.8);
        if (k === 'ks') {   // kopstoot: hoofd en romp naar achter, dan met het voorhoofd vooruit rammen; de handen houden hem vast
          const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, uit = sm(ph / 0.26) * (1 - sm((ph - 0.3) / 0.13)), ram = sm((ph - 0.31) / 0.13) * (1 - sm((ph - 0.62) / 0.38));   // uit = hoofd in de nek, ram = voorhoofd erin (raak op 0,44, blijft even staan)
          o.lean = 0.42 * uit - 0.56 * ram; o.ks = 1; o.knik = 0.62 * uit - 0.5 * ram; const w = Math.max(uit, ram), st = (ram * 1.0 - uit * 0.45) * 2.6; o.arms = { r: -0.55 * uit - 0.95 * ram, l: -0.55 * uit - 0.95 * ram }; o.legs = [0.42 * w, -0.4 * w]; o.legK = 0.28 * w + 0.1; o.angry = 1; o.x += Math.cos(o.ang) * st; o.z += Math.sin(o.ang) * st; return;
        }
        if (k === 'k1' || k === 'k2') { o.kick = a; o.kickA = k === 'k2' ? 1.85 : 1.55; o.arms = { r: -0.6 * a, l: 0.9 * a }; o.lean = 0.28 * a; }
        else if (k === 'pl') o.arms = { r: r.sw * 0.9, l: PI / 2 * 0.95 * ex };
        else o.arms = { r: PI / 2 * 0.95 * ex, l: r.sw * 0.9 };
      };
      /* liggend: meet wat er echt getekend is en til het hele lijf op tot het laagste punt (hoofd, buik, hand, schoen) op de grond ligt */
      const lijf = (d, q, o, e, M) => {
        const n0 = d.n; person(d, q, o); if (!(o.dead > 0.3) || !e._lig) return;
        const l = e._lig, P = d.pos;
        if (!(e.dead && l.vast > 20)) { let m = 1e9; for (let i = n0; i < d.n; i += 2) { const y = P[i * 3 + 1]; if (y > o.y + 4) continue; const h = y - gh(M, P[i * 3], P[i * 3 + 2]); if (h < m) m = h; } l.d = m < 0.06 ? 0.06 - m : 0; l.vast = o.dead >= 1 ? (l.vast || 0) + 1 : 0; }
        if (l.d > 0) for (let i = n0; i < d.n; i++) P[i * 3 + 1] += l.d;
      };
      const drawPed = (e, look, isP, hurtBlink) => {
        const gyT = gh(M, e.x, e.y - 1), r = pedPose(e, dt, isP);
        r.gy = r.gy == null ? gyT : r.gy + (gyT - r.gy) * Math.min(1, dt * 14);
        const q = prep(look);
        const o = { x: e.x, y: r.gy, z: e.y, ang: r.ang, swing: r.sw, flash: hurtBlink, dead: 0, gun: null, arms: null, angry: 0, scared: 0 };
        if (e.dead || (isP && S.state === 'over' && e.hp <= 0)) { e._fall = Math.min(1, (e._fall || 0) + dt * 5); o.dead = e._fall; }   // KO: de held ligt op de grond tijdens het KO-scherm
        else {
          const vCrab = !isP && e.crab; if (e.sleeping || vCrab || e.towBy || e.valT > S.time) e._fall = Math.min(1, (e._fall || 0) + dt * (vCrab ? 5 : 3)); else if (e._fall > 0) e._fall = Math.max(0, e._fall - dt * 3);
          if (e._fall > 0) o.dead = e._fall;
          if (vCrab) { const f = e._fall || 0, w = Math.sin(S.time * 22) * 0.2; o.legs = [-1.2 * f, -1.2 * f]; o.legK = 1.2 * f; o.legSq = 1 - 0.7 * f; o.arms = { r: 2.9 + w * f, l: 2.9 - w * f }; }   // slachtoffer van de Boston crab: plat op de buik, benen gekruist en omhoog gevouwen, armen voor zich, tikt af
          if (isP) {
            if (S.cur === 'durum') {   // knuppel-zwaai: arm naar achter boven, dan snel naar voren/omlaag, terug naar rust
              o.gun = 'durum'; let ar = 1.05 + 0.05 * Math.sin(S.time * 3);
              if (e.atkT > 0) {
                const u = Math.min(1, 1 - e.atkT / (e.atkDur || 0.5)), sm = (x) => x * x * (3 - 2 * x);
                ar = u < 0.3 ? 1.05 + (2.75 - 1.05) * sm(u / 0.3) : u < 0.58 ? 2.75 + (0.45 - 2.75) * sm((u - 0.3) / 0.28) : 0.45 + (1.05 - 0.45) * sm((u - 0.58) / 0.42);
                o.lean = 0.32 * Math.sin(Math.min(1, Math.max(0, (u - 0.25) / 0.45)) * PI);
              }
              o.arms = { r: ar, l: -r.sw * 0.4 };
            } else if (S.cur === 'handdoek') {   // zweepslag: pols naar achter, dan vooruit; de handdoek volgt met vertraging (zie wapen())
              o.gun = 'handdoek'; o.zw = e.atkT > 0 && e.atkK === 'hd' ? Math.min(1, 1 - e.atkT / (e.atkDur || 0.46)) : -1; const u = o.zw, sm = (x) => x * x * (3 - 2 * x);
              const ar = u < 0 ? 0.75 : u < 0.28 ? 0.75 + 1.7 * sm(u / 0.28) : u < 0.45 ? 2.45 - 1.05 * sm((u - 0.28) / 0.17) : 1.4 - 0.65 * sm((u - 0.45) / 0.55);
              if (u >= 0) o.lean = 0.26 * Math.sin(Math.min(1, u / 0.8) * PI); o.arms = { r: ar, l: -r.sw * 0.4 };
            } else if (S.cur === 'stick') { o.gun = 'stick'; o.sk = e.atkT > 0 && e.atkK === 'sk' ? Math.min(1, 1 - e.atkT / (e.atkDur || 0.5)) : -1; if (o.sk >= 0) o.lean = -0.16 * Math.sin(o.sk * PI); o.arms = { r: 0.5, l: -r.sw * 0.4 };   // [NIEUW]
            } else if (S.cur !== 'fist') { o.gun = S.cur; o.arms = { r: PI / 2 * 0.95, l: -r.sw * 0.4 }; }
            else if (e.crab) {   // Boston crab: staat gespreid boven het slachtoffer (gezicht naar zijn voeten), leunt achterover en trekt zijn enkels naar zich toe
              const v = e.crab.v, vr = v && v._r;
              o.legs = [0.55, 0.55]; o.legK = 0.9; o.legSq = 2.4; o.lean = 0.3; o.armK = 1.55; o.angry = 1; o.arms = { r: 1.2, l: 1.2 };
              if (vr) {
                const Q = R.people.K, vq = prep(v.look), f = Math.min(1, v._fall || 0), lift = R.people.liftOf(vq) * PS;
                const a = -1.2 * f, fl = 1.2 * f, kA = (Q.HIP - Q.L1 * Math.cos(a)) * PS, kH = lift - Q.L1 * PS * Math.sin(a), t2 = a - fl;
                const aA = kA - Q.L2 * PS * Math.cos(t2), aH = kH - Q.L2 * PS * Math.sin(t2), ca = Math.cos(vr.ang), sa = Math.sin(vr.ang);
                o.reach = [v.x + ca * aA, vr.gy + aH + (v._lig ? v._lig.a + v._lig.b * aA + (v._lig.d || 0) : 0), v.y + sa * aA];
              }
            }
            else if (e.ear) { o.arms = { r: 1.95, l: r.sw * 0.9 }; }                                   // rechterhand omhoog naar het oor
            else if (e.atkT > 0) meleePose(e, o, r);
            if (e.useT > 0) { o.sm = Math.min(1, (1.9 - e.useT) / 0.3, e.useT / 0.3); o.smK = e.useK; o.fire = true; }
            else if (e.hand) { o.sm = 0.45; o.smK = e.hand.k; }
            else if (S.cur === 'klapper' && e.atkT > 0) { o.sm = Math.min(1, (0.75 - e.atkT) / 0.18, e.atkT / 0.18); o.smK = 'klapper'; o.fire = e.atkT > 0.3; }
            if (e.z > 0) {
              o.y += e.z;
              if (e.z - (e.gz || 0) > 0.6) { o.swing = 0.85; if (!o.gun && !(o.sm > 0)) o.arms = { r: 2.5, l: 2.5 }; }
              fxB.flat(e.x, gyT + 0.25 + (e.gz || 0), e.y, 0, 7, 4, FUV('shadow'), [0.1, 0.05, 0.2], 0.4);
            }
          } else if (e.weapon === 'pistol' || e.kind === 'cop' || e.kind === 'me') {
            if (e.state === 'chase' || e.state === 'fight') { o.gun = 'pistol'; o.arms = { r: PI / 2 * 0.95, l: -r.sw * 0.4 }; }
          }
          if (!isP && e.weapon === 'klapper' && !e.dead && !e.sleeping) {   // Berookte Edwin: klapperjonko altijd bij de mond; blazen = hand naar voren
            if (e.blowT > 0.35) { o.gun = 'klapper'; o.arms = { r: PI / 2 * 0.95, l: -r.sw * 0.4 }; }
            else { o.sm = 1; o.smK = 'klapper'; o.fire = (S.time * 0.7 + e.id) % 2.5 < 0.5; }
          }
          if (e.hb) { o.y += 0.5; if (!e.vuist && !e.earBy && !(e.valT > S.time)) { o.gun = 'stick'; o.sk = e.atkT > 0 ? Math.min(1, 1 - e.atkT / (e.atkDur || 0.5)) : -1; o.arms = { r: 0.5, l: 0.5 - r.sw * 0.5 }; } if (e.bijV) o.angry = 1; }   // [NIEUW] ijshockeyers: stick in de hand, behalve als ze met de vuist vechten
          if (!isP && e.atkT > 0 && !o.gun && !(o.sm > 0)) meleePose(e, o, r);   // terugslaan: zichtbaar stompen of schoppen, in de maat met de schade
          if (!isP && e.star === 'jan' && !e.dead && !e.sleeping && e.state !== 'flee' && e.state !== 'fight' && !(e.atkT > 0)) {   // loopt met een uitgestoken hand (als een bedelaar), iets voorovergebogen
            o.lean = -0.12; o.swing *= 0.7; o.open = 1; o.arms = { r: 1.5 + Math.sin(S.time * 2.4 + e.id) * 0.06, l: -r.sw * 0.6 };
          }
          if (e.post && e.opPost) { const l = e.lachT > 0 ? Math.min(1, e.lachT * 3) : 0, w = Math.sin(S.time * 17) * l; const u = l ? 0 : GT.clamp((-e.lachT - 0.7) / 0.5, 0, 1) * GT.clamp((2.9 + e.lachT) / 0.5, 0, 1); o.pils = u + 0.05 * Math.max(0, w); o.lean = 0.05 + 0.14 * l + 0.035 * w; o.knik = 0.16 * l; o.y += Math.max(0, w) * 0.18; }   // Jan Smit: vol vaasje in de hand, neemt tussen het lachen een slok, andere hand in de zak
          if (e.vb === 'jaag' && e.state === 'walk') { const w = Math.sin(S.time * 13); o.arms = { r: 2.5 + w * 0.4, l: 1.5 }; o.angry = 1; }
          if (e.vb === 'scheids' && e.state === 'walk') { const w = Math.sin(S.time * 15); o.arms = { r: 2.6 + w * 0.3, l: 2.6 - w * 0.3 }; o.scared = 1; }
          if (e.vb === 'kaal' && e.state === 'walk') o.angry = 1;
          if (e.vb === 'keepT' && !e.dead) { const u = (e.shag || 0) / 3.4; o.sm = 0.72 + 0.28 * Math.max(0, Math.sin(Math.min(1, u / 0.55) * PI)); o.smK = 'shag'; o.fire = u > 0.15 && u < 0.42; o.arms = { r: 0, l: 0.1 }; }   // keeper van Berndijk: altijd een zware shag
          if (e._rw && !isP && !e.dead) o.y += GT.extras.wipHoogte(e);   // [NIEUW] over de reling bij Berndijk
          if (e.bang > S.time) { o.scared = 1; o.lean = -0.45; o.arms = { r: 2.7, l: 2.7 }; }
          if (e.juich > S.time && !(e.valT > S.time)) { const w = S.time * 11 + e.id; o.y += Math.abs(Math.sin(w)) * 3.2; o.arms = { r: 2.75 + Math.sin(w * 1.3) * 0.3, l: 2.75 - Math.sin(w * 1.3) * 0.3 }; o.angry = 0; o.praat = 1; o.lean = 0.1; }
          if (!isP && e.junk) {
            o.lean = e.state === 'sit' ? -0.3 : -0.2; o.swing *= 0.55;
            if (e.state === 'sit') { o.sit = 1; o.swing = 0; if (!(e.smk > 0)) o.arms = { r: 1.0, l: 1.0 }; }
            if (e.smk > 0) { o.sm = Math.min(1, (1.9 - e.smk) / 0.3, e.smk / 0.3); o.smK = 'pipe'; o.fire = e.smk < 1.4 && e.smk > 0.4; if (!o.arms) o.arms = { r: 0, l: 1.0 }; }
            else if (e.state !== 'sit') o.arms = { r: 0.35, l: 0.5 };
          }
        }
        if (e.raam) o.y += 1.5; if (e.raam && (e.raam === 1 || !q.vast)) { const z = e.zwaai || 0, w = Math.sin(S.time * 7 + e.id); o.arms = { r: 0.25 + z * (2.1 + w * 0.3), l: 0.55 + 0.05 * Math.sin(S.time * 1.3 + e.id) }; o.lean = 0.03 * Math.sin(S.time * 0.9 + e.id); }
        if (!isP && q.vast && !e.dead && !e.sleeping && (e.raam || e.state === 'walk' || e.state === 'idle') && !(e.atkT > 0) && !(e.hitT > 0) && !e.towBy && !e.earBy) o.vast = q.vast;   // boeken of laptop in de armen
        if (!isP && e.kickT > 0 && !e.dead && !e.crab) {   // schop onder de kont: vooroverbuigen, armen in de lucht, even omhoog gehipt, strompelende benen
          const k = Math.min(1, e.kickT / 0.6), w = Math.sin(S.time * 30 + e.id) * 0.3;
          o.gun = null; o.sm = 0; o.pils = null; o.sit = 0; o.lean = -0.5 * Math.min(1, k * 1.8); o.arms = { r: 2.5 + w, l: 2.3 - w };
          o.legs = [0.55 * k, -0.75 * k]; o.y += Math.sin(Math.min(1, (1 - k) * 2.2) * PI) * 1.4; o.scared = 1;
        }
        // gezichtsuitdrukking: boos bij vechten/achtervolgen/slaan, bang bij vluchten
        if (isP) { if (e.atkT > 0 && !e.dead) o.angry = 1; else if (e.hurtT > 0) o.scared = 1; }
        else if (!e.dead && !e.sleeping) { if (e.state === 'fight' || e.state === 'chase' || e.angry > 0) o.angry = 1; else if (e.state === 'flee') o.scared = 1; }
        if (!isP && e.towBy && !e.dead) { o.scared = 1; o.gun = null; o.sm = 0; o.pils = null; const w = Math.sin(S.time * 14 + e.id) * 0.5; o.arms = { r: 2.7 + w, l: 2.5 - w }; }   // vastgebonden aan de tractor: ligt op zijn rug en zwaait wanhopig met zijn armen
        if (!isP && e.earBy) { o.gun = null; o.sm = 0; o.pils = null; o.sit = 0; o.lean = 0; const w = Math.sin(S.time * 16 + e.id) * 0.25; o.arms = { r: 2.5 + w, l: 2.2 - w }; }   // aan zijn oor getrokken: armen in de lucht
        if (e.dead) { const a = e.t > 8 ? Math.max(0, 1 - (e.t - 8) / 4) : 1; if (a <= 0.02) return; }
        /* liggend lijf: volgt de grond van voeten tot hoofd (stoeprand, talud), zodat er niets in de grond zakt of boven de weg zweeft */
        if (o.dead > 0) {
          const l = e._lig || (e._lig = { b: null, a: 0, da: e.crab || e.towBy ? 0 : GT.ligPlek(e.x, e.y, r.ang, true) }); o.ang = r.ang + l.da * o.dead;   // naast een muur draait hij onder het vallen weg
          const ca = Math.cos(o.ang), sa = Math.sin(o.ang), N = 6, LEN = 16.5; let g0 = gh(M, e.x, e.y), b = 0, a = 0;
          const h = []; for (let i = 0; i <= N; i++) h.push(gh(M, e.x + ca * LEN * i / N, e.y + sa * LEN * i / N) - g0);
          b = h[N] / LEN; for (let i = 0; i <= N; i++) a = Math.max(a, h[i] - b * LEN * i / N);
          a += g0 - gyT; const k = l.b == null ? 1 : Math.min(1, dt * 10); l.b = l.b == null ? b : l.b + (b - l.b) * k; l.a += (a - l.a) * k;
          o.rug = e.rug && !e.crab && !e.towBy ? 1 : 0; o.helling = Math.atan(l.b); o.y += l.a * o.dead; if (e.crab) o.nek = 0.75;
        } else if (e._lig) e._lig = null;
        // bobbing bij lopen
        o.ph = e.anim * PI; o.amp = r.amp; o.rate = r.rate; o.turn = r.turn || 0; o.id = e.id || 0; o.air = isP && e.z - (e.gz || 0) > 0.6 ? 1 : 0;
if (isP && o.gun && e.atkT > 0) { const w = GT.WEAPONS[S.cur]; o.terug = Math.max(0, Math.min(1, e.atkT / 0.12)); }
        if (e.bark && e.bark.t > 0 && !o.scared && !o.angry) o.praat = 1;
        if (isP) { heroD.k = R.small && !tpv && R.camMode !== 'schuin' ? 0.72 : 1; lijf(heroD, q, o, e, M); heroD.k = 1; } else inVak(e, o.x, o.y, o.z, o.ang, 26, omP(e), (d) => { d.k = e.post ? Math.max(0.75, lodP(e.x, e.y)) : lodP(e.x, e.y); lijf(d, q, o, e, M); d.k = 1; });
      };
      for (const e of S.peds) { if (!inV(e.x, e.y)) continue; drawPed(e, e.look, false, e.hitT > 0 && Math.floor(e.hitT * 40) % 2); }
      if (M.ramen) for (const e of M.ramen) if (inV(e.x, e.y) && Math.hypot(e.x - (S.p.car || S.p).x, e.y - (S.p.car || S.p).y) < 210) drawPed(e, e.look, false, false);   // [NIEUW] achter het glas op het Gordijnplein
      if (drawnPlayer) { const look = playerLook(); drawPed(pl, look, true, pl.hurtT > 0 && Math.floor(pl.hurtT * 30) % 2); }
      /* missie-geefpersoon + pijl */
      const gv = GT.missions.giver();
      if (gv && inV(gv.x, gv.y)) {
        const look = GT.CAST[gv.id].look, fake = gv._fake || (gv._fake = { x: gv.x, y: gv.y, dir: 'd', anim: 0, dead: false, fx: 0, fy: 0 });
        fake.x = gv.x; fake.y = gv.y; drawPed(fake, look, false, false);
        const bob = Math.sin(S.time * 4) * 1.5;
        fxA.sprite(gv.x, gh(M, gv.x, gv.y) + 24 + bob, gv.y, 8, 14, FUV('mark'), [1, 1, 1], 1);
      }
      /* [NIEUW] Natte Nico, pakketten in het water en het kielzog van de schuiten */
      const rn = GT.optreden.staat(); if (rn && inV(rn.x, rn.y)) { const fk = S._rinus || (S._rinus = { dir: 'd', anim: 0, dead: false, fx: 0, fy: 1 }); fk.x = rn.x; fk.y = rn.y; drawPed(fk, GT.CAST.rinus.look, false, false); if (GT.optreden.gever()) fxA.sprite(rn.x, gh(M, rn.x, rn.y) + 24 + Math.sin(S.time * 4) * 1.5, rn.y, 8, 14, FUV('mark'), [1, 1, 1], 1); }   // [NIEUW]
      const nc = GT.vaart.gever(); if (nc && inV(nc.x, nc.y)) { const fk = S._nico || (S._nico = { dir: 'u', anim: 0, dead: false, fx: 0, fy: 0 }); fk.x = nc.x; fk.y = nc.y; drawPed(fk, GT.CAST.nico.look, false, false); fxA.sprite(nc.x, gh(M, nc.x, nc.y) + 24 + Math.sin(S.time * 4) * 1.5, nc.y, 8, 14, FUV('mark'), [1, 1, 1], 1); }
      if (S.mission && S.mission.pak && S.city === 'tilly') for (const q of S.mission.pak) { if (q.op || !inV(q.x, q.y)) continue; rotY(sm.d, S.time * 0.4 + q.i); tr(sm.c, q.x, -1 + Math.sin(S.time * 2 + q.i) * 0.5, q.y); mul(sm.c, sm.d, sm.e || (sm.e = new Float32Array(12))); R.pakket(solid, null, sm.e, 0, 0, 0); const r = 20 + Math.sin(S.time * 3 + q.i) * 3; fxB.flat(q.x, 0.45, q.y, 0, r, r, FUV('ring'), [1, 0.88, 0.24], 0.9); fxA.sprite(q.x, 16 + Math.sin(S.time * 4) * 1.5, q.y, 7, 12, FUV('mark'), [1, 1, 1], 1); }
      for (const c of S.cars) if (c.kiel && c.kiel.length && inV(c.x, c.y)) { for (const w of c.kiel) { const u = (S.time - w[3]) / 2.4; if (u < 1) for (const s of [-1, 1]) { const o = 5 + u * 15; fxB.flat(w[0] - Math.sin(w[2]) * o * s, 0.35, w[1] + Math.cos(w[2]) * o * s, w[2] - s * 0.35, 11, 2.2 + u * 1.5, FUV('bol'), [0.88, 0.97, 1], 0.75 * w[4] * (1 - u)); } } }
      /* pickups */
      for (const k of S.pickups) {
        if (!inV(k.x, k.y)) continue;
        const gy = gh(M, k.x, k.y), b = Math.sin((k.t || 0) * 4) * 1.5, kk = k.kind, sz = kk === 'tape' ? 14 : 12;
        fxB.flat(k.x, gy + 0.2, k.y, 0, 9, 5, FUV('shadow'), [0.1, 0.05, 0.2], 0.45);
        if (kk === 'gold') fxB.sprite(k.x, gy + 8 + b, k.y, 20, 20, FUV('glow'), [1, 0.88, 0.4], 0.35 + 0.15 * Math.sin((k.t || 0) * 6));
        if (kk === 'hoed') fxB.sprite(k.x, gy + 8 + b, k.y, 22, 22, FUV('glow'), [1, 0.88, 0.25], 0.4 + 0.2 * Math.sin((k.t || 0) * 6));
        if (kk.charAt(0) === 'w') fxB.sprite(k.x, gy + 8 + b, k.y, 20, 20, FUV('glow'), [0.7, 0.85, 1], 0.3 + 0.15 * Math.sin((k.t || 0) * 6));
        if (kk === 'tape') fxB.sprite(k.x, gy + 9 + b, k.y, 26, 26, FUV('glow'), [1, 0.4, 0.8], 0.45 + 0.2 * Math.sin((k.t || 0) * 6));
        if (kk === 'wstick') { R.stickTeken(solid, k.x, gy + 7 + b * 0.5, k.y, (k.t || 0) * 1.5, 0.5); continue; }   // [NIEUW]
        fxA.sprite(k.x, gy + 3 + b, k.y, sz, sz, FUV(kk), [1, 1, 1], 1);
      }
      /* afzettingen bij afgesloten snelwegen: rood-witte hekken met knipperlampen, kegels en een verboden-toegang-bord.
         Bij het ontgrendelen zwaaien de hekken open (zodra je ze in beeld hebt) en zakken daarna weg. */
      for (const e of M.exits) {
        const g = e.gate; if (!g || e.state === 'open' || !inV(g.cx, g.cy)) continue;
        if (e.state === 'opening' && e.t0 == null) { e.t0 = S.time; GT.audio && GT.audio.sfx('clank', { x: g.cx, y: g.cy }); }
        const k = e.state === 'opening' ? GT.clamp((S.time - e.t0) / 1.7, 0, 1) : 0;
        if (e.state === 'opening' && k >= 1) { e.state = 'open'; continue; }
        const ux = g.ax === 'x' ? 1 : 0, uy = g.ax === 'x' ? 0 : 1, y0 = gh(M, g.cx, g.cy) - (k > 0.65 ? (k - 0.65) / 0.35 * 17 : 0);
        const th = (1 - Math.pow(1 - Math.min(1, k / 0.65), 2)) * Math.PI / 2, LEN = 38, HALF = 40;
        const bx = (x, y, z, a, h1, h2, h3, col) => { rotY(sm.d, -a); tr(sm.c, x, y, z); mul(sm.c, sm.d, sm.b); solid.box(sm.b, h1, h2, h3, hx(col)); };
        for (const side of [-1, 1]) {   // twee hekvleugels, scharnier aan de rand van de weg
          const hxp = g.cx + side * HALF * ux, hyp = g.cy + side * HALF * uy;   // scharnier
          const dx = Math.cos(th) * -side * ux + Math.sin(th) * g.sx, dy = Math.cos(th) * -side * uy + Math.sin(th) * g.sy;   // richting van de vleugel
          const a = Math.atan2(dy, dx);
          bx(hxp, y0 + 8, hyp, 0, 1.0, 8, 1.0, '#3a3d46');   // scharnierpaal
          for (let j = 0; j < 6; j++) for (const rh of [6.2, 11.2]) {   // twee liggers in rood/wit
            const t = (j + 0.5) * LEN / 6;
            bx(hxp + dx * t, y0 + rh, hyp + dy * t, a, LEN / 12 + 0.05, 1.25 - (j % 2) * 0.08, 0.8 - (j % 2) * 0.08, (j + (rh > 8 ? 1 : 0)) % 2 ? '#e8e6e0' : '#d8372a');
          }
          bx(hxp + dx * LEN * 0.5, y0 + 8.7, hyp + dy * LEN * 0.5, a, LEN / 2, 0.45, 0.45, '#8a8a92');   // schuine verbinding
          const on = Math.sin(S.time * 6 + side * 1.6) > 0;
          bx(hxp, y0 + 17, hyp, 0, 1.2, 1.1, 1.2, on ? '#ffc23a' : '#7a5a1a');
          if (on) fxB.sprite(hxp, y0 + 17, hyp + 1, 11, 11, FUV('glow'), [1, 0.7, 0.15], 0.8);
        }
        for (const off of [-26, 26, 0]) {   // kegels aan de stadszijde
          const px = g.cx + off * ux + g.sx * 9, py = g.cy + off * uy + g.sy * 9;
          if (k > 0.3) continue;
          bx(px, y0 + 0.5, py, 0, 2.2, 0.5, 2.2, '#25252c'); bx(px, y0 + 3, py, 0, 1.5, 2.2, 1.5, '#f07a1a'); bx(px, y0 + 3.4, py, 0, 1.6, 0.55, 1.6, '#f4f4f0'); bx(px, y0 + 5.6, py, 0, 0.7, 0.9, 0.7, '#f07a1a');
        }
        if (k < 0.7) {   // verboden-toegang-bord (rode schijf met witte balk) op een paal naast de weg
          const px = g.cx + 52 * ux * -1 + g.sx * 5, py = g.cy + 52 * uy * -1 + g.sy * 5;
          bx(px, y0 + 8, py, 0, 0.5, 8, 0.5, '#6a6a72');
          fxA.sprite(px, y0 + 17, py + 1.2, 11, 11, FUV('glow'), [0.9, 0.12, 0.1], 1);
          fxA.sprite(px, y0 + 17, py + 1.4, 7, 1.9, FUV('white'), [1, 1, 1], 1);
        }
      }
      /* grondmarkeringen */
      const tg = GT.missions.target(), pulse = Math.sin(S.time * 4);
      const ring = (x, z, col, r) => { const rr = (r + pulse * 1.5) * 2.1; fxB.flat(x, gh(M, x, z) + 0.35, z, 0, rr, rr, FUV('ring'), col, 0.95); };
      if (S.trekMik && S.p.car && !S.p.car.tow) { const q = S.trekMik; ring(q.x, q.y, S.promptBtn === 'KOPPEL' ? [0.45, 1, 0.5] : [1, 0.88, 0.24], q.type ? GT.CARS[q.type].l * 0.62 : 10); }   // [NIEUW] dit kun je achter de trekker hangen; groen = dichtbij genoeg
      for (const k in GT.SHOPS) { const o = M.pois[k]; if (o && o.door && inV(o.x, o.y)) ring(o.x, o.y, [1, 0.55, 0.78], 9); }
      if (S.city === 'kets' && M.pois[M.C.home] && inV(M.pois[M.C.home].x, M.pois[M.C.home].y)) { const o = M.pois[M.C.home]; ring(o.x, o.y, [0.55, 0.86, 1], 9); }
      if (tg) { if (tg.kind === 'water') { const rr = (40 + pulse * 2) * 1.6; if (S.mission && S.mission.i === 2) fxB.flat(tg.x, 0.5, tg.y, 0, rr, rr, FUV('ring'), [1, 0.88, 0.24], 0.95); } else ring(tg.x, tg.y, [1, 0.88, 0.24], tg.kind === 'goto' ? 22 : 12); }
      if (GT.optreden.teken) GT.optreden.teken(solid, fxB, FUV, person, prep, playerLook());   // [NIEUW] optreden in O13
      if (M.schotelG) GT.ufo.teken(solid, fxA, fxB, FUV, gh); else GT.ufo.bundelUit && GT.ufo.bundelUit();   // [NIEUW] vliegende schotel: schijf, landingsringen, lasers
      /* raketten */
      if (S.M.club && S.M.club.bal) R.balTeken(solid, S.M.club.bal);
      { const C = S.M.ijs; if (C && C.puck && inV(C.x, C.y)) { R.puckTeken(solid, C.puck); for (const k of ['t', 'g']) { const e = C.F && C.F[k]; if (e && e.vuist) R.stickTeken(solid, C.vx + (k === 't' ? -11 : 11), 0.35, C.vy + (k === 't' ? 9 : -9), k === 't' ? 0.5 : 2.3, 0); } } }   // [NIEUW] sticks op het ijs zolang ze met de vuist vechten
      const mk = GT.extras.mik && GT.extras.mik(); if (mk) {   // [NIEUW] richtcirkel bij het schieten: geel = in de buurt, groen = vast
        const cp = R.camera().position, dx = cp.x - mk.x, dz = cp.z - mk.y, l = Math.hypot(dx, dz) || 1, g = gh(M, mk.x, mk.y), klik = mk.vast ? 1 + 0.7 * Math.max(0, 1 - mk.t / 0.16) : 1.25, z = (mk.goal ? 11 : 10) * Math.max(1, l / 150) * klik * (1 + pulse * 0.05), k = mk.goal ? 1.5 : 5, x = mk.x + dx / l * k, y = g + mk.h + 1.9 + (cp.y - g - mk.h) / l * k, zz = mk.y + dz / l * k, kl = !mk.vast ? [1, 0.88, 0.24] : mk.naast ? [1, 0.36, 0.28] : [0.45, 1, 0.5];   // rood = gaat naast of over
        fxA.sprite(x, y, zz, z * 1.1, z * 1.1, FUV('ring'), [0.08, 0.06, 0.12], 0.75); fxA.sprite(x, y, zz, z * 0.93, z * 0.93, FUV('ring'), kl, mk.vast ? 1 : 0.6);
        fxA.sprite(x, y, zz, z, z, FUV('ring'), kl, mk.vast ? 1 : 0.6); if (mk.vast) fxA.sprite(x, y, zz, z * 0.34, z * 0.34, FUV('ring'), kl, 1);
      }
      for (const r of S.rockets || []) {
        const sp = Math.hypot(r.vx, r.vy) || 1, ux = r.vx / sp, uy = r.vy / sp;
        fxB.sprite(r.x, 9, r.y + 2, 6, 6, FUV('glow'), [1, 0.7, 0.25], 0.7);
        for (let i = 0; i < 4; i++) fxB.sprite(r.x - ux * i * 1.6, 9, r.y + 2 - uy * i * 1.6, 3.2, 3.2, FUV('white'), i === 0 ? [1, 0.95, 0.8] : [0.62, 0.7, 0.55], 1);
      }
      /* kogels en deeltjes */
      for (const b of S.bullets) {   // echte kogelvorm (koperen punt + messing huls) met een klein vlammetje/spoor erachter
        const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, x = b.x, z = b.y + 6, U = S.ufo, y = 9 + (b.own === 'e' && U && S.p.car === U ? U.hoog * Math.max(0, 1 - Math.hypot(U.x - b.x, U.y - b.y) / 170) : 0), a = Math.atan2(uy, ux);   // kogels van de politie gaan omhoog als je in de schotel zit

        rotY(sm.d, -a); tr(sm.c, x, y, z); mul(sm.c, sm.d, sm.b);
        solid.sph(sm.b, 0.95, 0, 0, 1.45, 0.55, 0.55, hx('#c8844a'), 6, 4);
        tr(sm.c, -0.55, 0, 0); mul(sm.b, sm.c, sm.a); solid.box(sm.a, 0.85, 0.52, 0.52, hx('#d8b24a'));
        const fl = 0.85 + 0.3 * Math.sin(S.time * 60 + b.x * 0.7);
        fxB.sprite(x - ux * 2.6, y, z - uy * 2.6, 2.1 * fl, 1.5 * fl, FUV('white'), [1, 0.62, 0.16], 0.9);
        fxB.sprite(x - ux * 4.2, y, z - uy * 4.2, 1.6 * fl, 1.2 * fl, FUV('white'), [1, 0.78, 0.3], 0.6);
        fxB.sprite(x - ux * 5.6, y, z - uy * 5.6, 1.1, 0.9, FUV('white'), [1, 0.9, 0.55], 0.32);
        fxB.sprite(x - ux * 1.6, y, z - uy * 1.6, 1.3, 1.0, FUV('white'), [1, 0.97, 0.8], 1);
      }
      for (const q of S.parts) {
        if (q.fl) {   // vlam: geel -> oranje -> rood, groeit en stijgt een beetje
          const a = GT.clamp(q.life / q.max, 0, 1), ag = 1 - a, fs = 2 + ag * 5.5, fc = ag < 0.3 ? [1, 0.93, 0.5] : ag < 0.62 ? [1, 0.6, 0.12] : [0.78, 0.2, 0.06];
          fxB.sprite(q.x, 7 + ag * 3, q.y + 6, fs, fs, FUV('bol'), fc, Math.min(1, a * 1.6) * 0.95);
          continue;
        }
        const a = GT.clamp(q.life / q.max, 0, 1), s = Math.max(1.2, q.size * (q.g ? 1 + (1 - q.life / q.max) * 2 : 1) * 1.5), cl = hx(q.col);
        const rise = q.g ? (1 - a) * 6 : 0;
        if (q.g && q.size >= 1.5) { const w = s * 1.5 * Math.min(1, a * 1.8); if (w > 0.2) fxC.sprite(q.x, 7 + rise, q.y + 6, w, w, FUV('wolk'), cl, 1); }   // rook: getekend wolkje dat krimpt
        else fxB.sprite(q.x, 7 + rise, q.y + 6, s, s, FUV('bol'), cl, a);
      }
      if (GT.feel) GT.feel.teken(fxC, FUV, (x, z) => gh(M, x, z), night);
      if (S.water && S.water.length) {   // straal uit de brandkraan: fijne blokjes, lichte kern met schuimkoppen, langgerekt zolang ze snel gaan
        for (const q of S.water) {
          const gy = gh(M, q.x, q.y), v = Math.min(1, Math.abs(q.vh) / 110), kern = 1 - (q.w == null ? 1 : q.w), c = kern > 0.6 ? [0.94, 0.99, 1] : q.vh < 12 && q.vh > -60 ? [0.86, 0.96, 1] : [0.5 + 0.2 * kern, 0.78 + 0.1 * kern, 0.98];
          fxB.sprite(q.x, gy + q.h, q.y, q.s * (1.25 - 0.35 * v), q.s * (1.1 + 1.9 * v), FUV('white'), c, 0.92);
        }
        for (const h of (M._sprays || [])) { const gy = gh(M, h.x, h.y), a = Math.min(1, (S.time - h.t0) / 3), r = 10 + 14 * a; if (!inV(h.x, h.y)) continue; fxB.flat(h.x, gy + 0.24, h.y, 0.4, r * 2, r * 1.7, FUV('shadow'), [0.38, 0.66, 0.86], 0.6 * a); fxB.flat(h.x, gy + 0.27, h.y, 1.9, r * 1.3, r * 1.1, FUV('shadow'), [0.72, 0.9, 1], 0.45 * a); }
      }
      if (R.scene3 && R.scene3.dyn) R.scene3.dyn(solid, fxB, M, night, inV);   // bewegende dingen die bij de omgeving horen (draaiend spit, rook)
      { const e = pl && (pl.car || pl), sq = e && GT.feel ? GT.feel.maat(e) : 1, L = [heroD.mesh, heroD.lijn, silh];   // F4: squash en stretch van de held of zijn voertuig, om het punt waar hij staat
        if (sq !== 1) { const b = 1 / Math.sqrt(sq), y = gh(M, e.x, e.y) + (e.z || 0); m4a.makeTranslation(e.x, y, e.y); m4s.makeScale(b, sq, b); m4a.multiply(m4s); m4b.makeTranslation(-e.x, -y, -e.y); m4a.multiply(m4b); } else m4a.identity();
        for (const m of L) { m.matrixAutoUpdate = false; m.matrix.copy(m4a); m.matrixWorldNeedsUpdate = true; } }
      ruimVakken(); solid.commit(); heroD.commit(); fxA.commit(); fxB.commit(); fxC.commit();
    },
    /* tekst-overlay op dezelfde lage resolutie */
    overlay(ctx) {
      const M = S.M, text = (str, x, y, col, sc) => { GT.font.draw(ctx, str, x + sc, y + sc, '#1c1424', sc); GT.font.draw(ctx, str, x, y, col, sc); };
      /* Een tekst hoort bij iemand die je ziet. Staat er een gebouw tussen, of is hij te ver weg, dan geen tekst. En nooit twee teksten over elkaar:
         wie het dichtst bij de camera staat gaat voor, de rest schuift erboven of wacht even. */
      const cam = R.camera().position, sz0 = R.size(), bezet = [], L = [], TT = GT.TL, vol = (x, z) => { if (M.hit) return M.hit(x, z, true); const a = Math.floor(x / T), b = Math.floor(z / T); return a >= 0 && b >= 0 && a < M.w && b < M.h && M.solid[b * M.w + a] === 1 && M.tiles[b * M.w + a] !== TT.WATER; };
      const zicht = (x, y, z) => { const dx = cam.x - x, dy = cam.y - y, dz = cam.z - z, l = Math.hypot(dx, dz), n = Math.ceil(l / 5); for (let i = 1; i < n; i++) { const t = i / n, h = y + dy * t; if (h > 30) break; if (vol(x + dx * t, z + dz * t) && i > 1) return false; } return true; };
      const zet = (k, x, y, z, str, col, al, ver) => { const d = Math.hypot(x - cam.x, z - cam.z); if (R.camTP && d > ver) return; const p = R.project(x, y, z); if (p[2] > 1 || p[0] < -20 || p[0] > sz0.w + 20 || p[1] < 0 || p[1] > sz0.h + 20) return; if (!zicht(x, y, z)) return; L.push({ k, x: p[0], y: p[1], str, col, al, d }); };
      for (const e of S.peds.concat(S.p && !S.p.car ? [S.p] : [], M.ramen || [])) if (e.bark && !e.dead) zet('b', e.x, gh(M, e.x, e.y) + 18, e.y, e.bark.text, null, 1, 230);
      for (const c of S.cars) if (c.bark && !c.wreck) zet('b', c.x, gh(M, c.x, c.y) + 20, c.y, c.bark.text, null, 1, 230);   // tekstballon bij de bestuurder van een scooter/scootmobiel (bekende gezichten)
      for (const f of S.floats) zet('f', f.x, gh(M, f.x, f.y) + (f.h || 0), f.y, f.text, f.col, GT.clamp(1.4 - f.t, 0, 1), 200);
      L.sort((a, b) => a.d - b.d);
      if (S.time > opT || S.time < opT - 1) {   // de opdrachtregel boven in beeld blijft vrij: twee keer per seconde opmeten
        opT = S.time + 0.5; const e = document.getElementById('objective'), v = document.getElementById('view'), a = e && e.textContent ? e.getBoundingClientRect() : null, b = v && v.getBoundingClientRect(); opR = null;
        if (a && a.width && b && b.width) { const f = sz0.w / b.width; opR = { x: (a.left + a.width / 2 - b.left) * f, y: 0, w: a.width * f + 8, h: (a.bottom - b.top) * f + 2 }; }
      }
      if (opR) bezet.push(opR);
      for (const q of L) {
        const w = GT.font.width(q.str, 2) + (q.k === 'b' ? 14 : 4), h = q.k === 'b' ? 22 : 14; let y = q.k === 'b' ? q.y - 24 : q.y - 2, ok = false;
        for (let i = 0; i < 3 && !ok; i++) { const r = bezet.find((o) => Math.abs(o.x - q.x) < (o.w + w) / 2 && y < o.y + o.h && y + h > o.y); if (r) y = r.y - h - 1; else ok = true; }
        if (!ok || y < 0) continue; bezet.push({ x: q.x, y, w, h }); ctx.globalAlpha = q.al;
        if (q.k === 'f') { text(q.str, Math.round(q.x - w / 2 + 2), Math.round(y + 2), q.col, 2); continue; }
        const bx = Math.round(q.x - w / 2 + 2), by = Math.round(y + 2), bw = w - 4;
        ctx.fillStyle = '#1c1424'; ctx.fillRect(bx - 2, by - 2, bw + 4, 18); ctx.fillStyle = '#fffbe8'; ctx.fillRect(bx, by, bw, 14); if (y > q.y - 40) ctx.fillRect(Math.round(q.x) - 2, by + 14, 4, 4);
        GT.font.draw(ctx, q.str, bx + 5, by + 2, '#1c1424', 2);
      }
      ctx.globalAlpha = 1;
      if (S.flash > 0) { const sz = R.size(); ctx.fillStyle = 'rgba(255,240,200,' + Math.min(0.5, S.flash * 2) + ')'; ctx.fillRect(0, 0, sz.w, sz.h); }
    },
  };
})();
