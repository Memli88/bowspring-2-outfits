// Wearables: maroon strappy sports bra and high-waist scrunch leggings, plus natural nails.
import { BONES, B, bind, skin } from './rig.js';
import { V, Q } from './math.js';
import { BIND as HB, FINGERS, THUMB } from './hand.js';
const WINE = [.5, .11, .22], GOLD = WINE   // the shader draws vertex colours with blue under .45 as metal;
export class Wear {
  constructor(R, body) {
    this.R = R; const A = body.arrays, n = A.pos.length / 3, P = (i) => [A.pos[i * 3], A.pos[i * 3 + 1], A.pos[i * 3 + 2]];
    const cl = []; for (let i = 0; i < n; i++) if (A.ext[i * 4 + 1] > 0) cl.push({ p: P(i), bra: A.ext[i * 4 + 2] > .5 });
    const bra = cl.filter((c) => c.bra).map((c) => c.p), low = cl.filter((c) => !c.bra).map((c) => c.p);
    const tip = bra.reduce((a, p) => (p[0] > .03 && p[2] > a[2] ? p : a), [0, 0, -9]), ax = tip[0], ay = tip[1];
    const top = Math.max(...low.map((p) => p[1])) - .025, cr = Math.min(...low.filter((p) => Math.abs(p[0]) < .015).map((p) => p[1]));
    const zc = low.reduce((s, p) => s + p[2], 0) / low.length;
    let cg = 9; for (let i = 0; i < n; i++) { const p = P(i); if (Math.abs(p[0]) < .004 && p[1] > .55 && p[1] < 1.1) cg = Math.min(cg, p[1]); }
    const floorY = Math.max(cr - .03, cg - .005);
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const F = bind().F, yb = ay - (body.baked ? .09 : .072);
    // redesign fingers: straight, evenly tapered, round-tipped
    const fingers = [];
    (body.baked ? [] : ['R', 'L']).forEach((k, h) => {
      const H = F[B['hand' + k]], mx = h ? -1 : 1, W = (p) => V.add(H.p, Q.rot(H.q, [p[0] * mx, p[1], p[2]]));
      HB.forEach((c, f) => {
        const th = f === 4, J = c.slice(th ? 0 : 1).map(W), R = th ? THUMB.r : FINGERS[f].r, ids = [];
        for (let s = th ? 1 : 1; s < c.length - 1; s++) ids.push(BONES.length + h * 19 + f * 4 + s);
        fingers.push({ J, R, bone: ids[ids.length - 1], up: V.norm(Q.rot(H.q, th ? [.6 * mx, .8, 0] : [0, 1, 0])) });
        for (let i = 0; i < n; i++) {
          let wt = 0; for (let j = 0; j < 4; j++) if (ids.includes(A.bi[i * 4 + j])) wt += A.bw[i * 4 + j];
          if (wt < .35) continue;
          const p = P(i); let best;
          for (let s = 0; s + 1 < J.length; s++) { const d = V.sub(J[s + 1], J[s]), u = Math.min(1, Math.max(0, V.dot(V.sub(p, J[s]), d) / V.dot(d, d))), q = V.madd(J[s], d, u), r = V.sub(p, q), l = Math.hypot(...r); if (!best || l < best.l) best = { l, q, r, rad: R[s] + (R[s + 1] - R[s]) * u, s: s + u }; }
          const m = sm(.35, .9, wt) * sm(th ? .5 : .15, th ? 1.2 : .7, best.s), dir = V.norm(best.r), goal = V.madd(best.q, dir, best.rad);
          for (let j = 0; j < 3; j++) { A.pos[i * 3 + j] += (goal[j] - p[j]) * m; A.nor[i * 4 + j] += (dir[j] - A.nor[i * 4 + j]) * m; }
        }
      });
    });
    // natural nails painted on the skin itself, as a smooth oval field on each last segment
    for (const { J, R, bone, up } of fingers) {
      const a = J[J.length - 2], ab = V.sub(J[J.length - 1], a), len = Math.hypot(...ab), t = V.scale(ab, 1 / len), u = V.norm(V.sub(up, V.scale(t, V.dot(up, t))));
      for (let i = 0; i < n; i++) {
        let wt = 0; for (let j = 0; j < 4; j++) if (A.bi[i * 4 + j] === bone) wt += A.bw[i * 4 + j];
        if (wt < .5) continue;
        const d = V.sub(P(i), a), s = V.dot(d, t), ang = Math.acos(Math.max(-1, Math.min(1, V.dot(V.norm(V.sub(d, V.scale(t, s))), u))));
        const v = .5 + (1 - Math.hypot((s / len - .68) / .34, ang)) * .9;
        if (v > 0) A.col[i * 4 + 3] = -Math.min(1, v);
      }
    }
    this.nails = [];
    // maroon outfit as a signed distance in metres: bra (open back) and high-waist ankle leggings
    for (let i = 0; i < n; i++) {
      const [x, y, z] = P(i), X = Math.abs(x), back = z < zc; let d = -.05, seam = 1, ruche = 0;
      if (y > yb - .03 && y < ay + .1 && X < .165) {
        const yt = ay + .022 + .045 * sm(.025, .085, X) - .035 * sm(.11, .15, X);
        d = Math.max(d, Math.min(y - yb, yt - y, z - zc + .012, .15 - X));
        seam = Math.abs(y - yb - .022);
      }
      if (y < 1.12 && X < .3) {
        const waist = back ? 1.038 + .05 * sm(0, .09, X) : 1.07 + .014 * sm(0, .1, X);
        d = Math.max(d, Math.min(waist - y, y - .115));
        seam = Math.min(Math.abs(y - waist + .062), Math.abs(y - .142));
        if (back && y > .8 && y < waist - .06) { if (X < .05) seam = Math.min(seam, X); ruche = (1 - sm(.012, .055, X)) * sm(.8, .86, y) * (1 - sm(.94, 1, y)); }
      }
      A.ext[i * 4 + 1] = d; A.ext[i * 4 + 2] = ruche; A.ext[i * 4 + 3] = seam;
    }
    R.refill(body.mesh, 'ext', A.ext); R.refill(body.mesh, 'pos', A.pos); R.refill(body.mesh, 'nor', A.nor); R.refill(body.mesh, 'col', A.col);
    // strings and chains are pinned to skin vertices
    const near = (x, y, side) => { let best = 0, s = 1e9; for (let i = 0; i < n; i++) { const p = P(i); if (Math.abs(p[0]) > .2) continue; const c = (p[0] - x) ** 2 + (p[1] - y) ** 2 - side * (p[2] - zc) * .002; if (side * (p[2] - zc) > -.01 && c < s) { s = c; best = i; } } return best; };
    const path = (pts, r, color, drops) => {
      const ids = [];
      for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = pts[s + 1]; for (let k = 0; k <= 8; k++) ids.push(near(a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8, k < 4 ? a[2] : b[2])); }
      const m = ids.length, g = { pos: new Float32Array(m * 3), nor: new Float32Array(m * 3), bi: new Uint8Array(m * 4), bw: new Float32Array(m * 4) };
      ids.forEach((v, i) => { for (let j = 0; j < 3; j++) { g.pos[i * 3 + j] = A.pos[v * 3 + j]; g.nor[i * 3 + j] = A.nor[v * 4 + j]; } for (let j = 0; j < 4; j++) { g.bi[i * 4 + j] = A.bi[v * 4 + j]; g.bw[i * 4 + j] = A.bw[v * 4 + j]; } });
      return { g, m, r, color, drops, out: [g.pos.slice(), g.nor.slice()] };
    };
    let sh = 0; // shoulder height of the new model, where the straps cross over
    for (let i = 0; i < n; i++) { const p = P(i); if (Math.abs(Math.abs(p[0]) - .11) < .008 && p[1] < 1.5) sh = Math.max(sh, p[1]); }
    const neck = body.baked ? sh + .012 : ay + .2;
    this.paths = []; this.tails = []; this.bows = []; this.ears = [];
    const add = (pts, r = .0021) => this.paths.push(path(pts, r, WINE));
    for (const s of [1, -1]) {
      add([[s * .082, ay + .062, 1], [s * .08, neck - .06, 1], [s * .068, neck - .012, 1], [s * .06, neck - .02, -1]]);
      add([[s * .06, neck - .02, -1], [0, ay + .09, -1], [-s * .07, ay + .025, -1], [-s * .135, ay - .025, -1]]);
      add([[s * .14, ay - .025, -1], [0, ay - .058, -1], [-s * .14, yb + .008, -1]]);
      add([[s * .14, yb + .006, -1], [0, yb + .006, -1]], .0028);
    }
    const max = 20000; this.pos = new Float32Array(max * 3); this.nor = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.idx = new Uint16Array(120000); this.last = 0;
    // fixed topology: build once to get indices and colours
    this.dq = null; this._build(null, 0); 
    this.mesh = R.mesh({ pos: this.pos, nor: this.nor, col: this.col, idx: this.idx.subarray(0, this.ni) }, true);
  }
  _tube(pts, r, color, n = 6) {
    const base = this.nv;
    pts.forEach((p, i) => {
      const t = V.norm(V.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), a = V.norm(V.cross(t, Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(t, a);
      const rr = typeof r === 'function' ? r(i / (pts.length - 1)) : r;
      for (let k = 0; k < n; k++) { const an = k * Math.PI * 2 / n, c = V.madd(V.scale(a, Math.cos(an)), b, Math.sin(an)), o = this.nv++ * 3; for (let j = 0; j < 3; j++) { this.pos[o + j] = p[j] + c[j] * rr; this.nor[o + j] = c[j]; this.col[o + j] = color[j]; } }
      if (i) for (let k = 0; k < n; k++) { const u = base + (i - 1) * n + k, v = base + (i - 1) * n + (k + 1) % n; this.idx.set([u, v, u + n, v, v + n, u + n], this.ni); this.ni += 6; }
    });
  }
  _build(dq, t) {
    this.nv = 0; this.ni = 0; const dt = t - this.last; this.last = t;
    const follow = dt > 0 && dt < .2 ? 1 - Math.exp(-dt * 7) : 1;
    for (const l of this.paths) {
      const [pos, nor] = l.out; if (dq) skin(dq, l.g.pos, l.g.nor, l.g.bi, l.g.bw, pos, nor);
      l.pts = Array.from({ length: l.m }, (_, i) => [0, 1, 2].map((j) => pos[i * 3 + j] + nor[i * 3 + j] * .0042));
      if (l.m > 2) {
        const o = l.pts; let s = o;
        for (let k = 0; k < 10; k++) s = s.map((p, i) => i && i < s.length - 1 ? [0, 1, 2].map((j) => (s[i - 1][j] + 2 * p[j] + s[i + 1][j]) / 4) : p);
        l.pts = s.map((p, i) => { const nn = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], d = V.dot(V.sub(p, o[i]), nn); return d < 0 ? V.madd(p, nn, -d) : p; });
      }
      if (l.r) this._tube(l.pts, l.links ? l.r * .35 : l.r, l.color);
      if (l.links) for (let i = 0; i + 1 < l.m; i++) for (let k = 0; k < 3; k++) this._link(V.lerp(l.pts[i], l.pts[i + 1], k / 3), V.sub(l.pts[i + 1], l.pts[i]), l.links, (i * 3 + k) % 2);
      if (l.pendant) { const p = l.pts[Math.floor(l.m / 2)], o = [l.out[1][0], l.out[1][1], l.out[1][2]], q = V.madd(p, o, .0015); this._ring([q[0], q[1] - .007, q[2]], [1, 0, 0], .0042, .0055, .0009); this._ring([q[0], q[1] - .018, q[2]], [1, 0, 0], .0058, .0062, .0011); this._bead([q[0], q[1] - .018, q[2]], .0024); }
      if (l.drops) for (let i = 2; i < l.m - 2; i += 2) { for (const k of [0, .5]) { const p = V.lerp(l.pts[i], l.pts[i + 1], k), len = k ? .009 : .014; this._bead(p, .0013); this._tube([p, [p[0], p[1] - len * .35, p[2] + .001], [p[0], p[1] - len * .8, p[2] + .0012], [p[0], p[1] - len, p[2] + .0012]], (u) => [.0004, .0006, .0017, .0002][Math.round(u * 3)], GOLD); } }
    }
    for (const q of this.nails) {
      const [pos, nor] = q.out, N = q.N, base = this.nv; if (dq) skin(dq, q.g.pos, q.g.nor, q.g.bi, q.g.bw, pos, nor);
      for (let i = 0; i < N * N; i++) { const o = this.nv++ * 3; for (let j = 0; j < 3; j++) { this.pos[o + j] = pos[i * 3 + j]; this.nor[o + j] = nor[i * 3 + j]; this.col[o + j] = q.col[i][j]; } }
      for (let i = 0; i < N - 1; i++) for (let k = 0; k < N - 1; k++) { const a = base + i * N + k; this.idx.set([a, a + 1, a + N, a + 1, a + N + 1, a + N], this.ni); this.ni += 6; }
    }
    for (const c of this.tails) {
      const root = c.at.pts[0], out = [c.at.out[1][0], 0, c.at.out[1][2]], seg = c.len / 7;
      let p = root; const rel = [[0, 0, 0]];
      for (let i = 1; i < 8; i++) { p = V.madd(p, V.norm(V.madd([0, -1, 0], out, .12)), seg); if (p[1] < .005) p = [p[0], .005, p[2]]; rel.push(V.sub(p, root)); }
      c.rel = c.rel ? rel.map((r, i) => V.lerp(c.rel[i], r, follow)) : rel;   // lag makes them swing like the ponytail
      const line = c.rel.map((r) => V.add(root, r)); this._tube(line, c.r * .85, c.color, 8);
      if (c.tip) { const e = line[line.length - 1]; this._tube([e, [e[0], e[1] - .007, e[2]], [e[0], e[1] - .014, e[2]]], (u) => [.002, .0033, .0006][Math.round(u * 2)], c.color); }
    }
    for (const b of this.bows) {
      const c = V.madd(b.pts[0], [b.out[1][0], b.out[1][1], b.out[1][2]], .002), h = V.norm(V.cross([0, 1, 0], [b.out[1][0], b.out[1][1], b.out[1][2]]));
      this._bead(c, .0042, BLACK);
      for (const s of [1, -1]) this._tube(Array.from({ length: 13 }, (_, i) => { const u = i / 12 * Math.PI * 2, x = (1 - Math.cos(u)) * .012 * s; return V.madd(V.madd(c, h, x), [0, 1, 0], Math.sin(u) * .0065 + x * s * .25); }), .0015, BLACK);
    }
    for (const e of this.ears) { // slim long hoops, always hanging with gravity
      const p = e.out[0], o = [e.out[1][0], 0, e.out[1][2]], lobe = V.madd(p, V.norm(o), .0025), side = V.norm(V.cross([0, 1, 0], o));
      this._bead(lobe, .0024); this._ring([lobe[0], lobe[1] - .024, lobe[2]], side, .0095, .024, .0011);
    }
  }
  _link(p, dir, r, turn) { // one oval chain link, every other one turned 90 degrees
    const t = V.norm(dir), a = V.norm(V.cross(t, [0, 0, 1])), s = turn ? a : V.cross(t, a);
    this._tube(Array.from({ length: 9 }, (_, i) => { const u = i / 8 * Math.PI * 2; return V.madd(V.madd(p, t, Math.cos(u) * r * 1.35), s, Math.sin(u) * r * .8); }), r * .36, GOLD, 4);
  }
  _bead(p, r, color = GOLD) { this._tube([[p[0], p[1] - r, p[2]], p, [p[0], p[1] + r, p[2]]], (u) => u === .5 ? r : r * .15, color); }
  _ring(c, side, rx, ry, r) { this._tube(Array.from({ length: 25 }, (_, i) => { const u = i / 24 * Math.PI * 2; return V.madd(V.madd(c, side, Math.sin(u) * rx), [0, 1, 0], Math.cos(u) * ry); }), r, GOLD); }
  update(dq, t) { this._build(dq, t); this.R.update(this.mesh, this.pos.subarray(0, this.nv * 3), this.nor.subarray(0, this.nv * 3)); return this.mesh; }
}
