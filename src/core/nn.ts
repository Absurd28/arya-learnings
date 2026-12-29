import type { Sparse } from './features.ts';
/** A small two-layer network (input → ReLU hidden layer → softmax), trained with Adam. No libraries. */
export class Net {
  w1: Float32Array; b1: Float32Array; w2: Float32Array; b2: Float32Array;
  nIn: number; nHid: number; nOut: number;
  constructor(nIn: number, nHid: number, nOut: number, rnd: () => number = Math.random) {
    this.nIn = nIn; this.nHid = nHid; this.nOut = nOut;
    const g = () => (rnd() + rnd() + rnd() - 1.5) * 1.2;
    this.w1 = Float32Array.from({ length: nIn * nHid }, () => g() * 0.12); this.b1 = new Float32Array(nHid);
    this.w2 = Float32Array.from({ length: nHid * nOut }, () => g() * 0.2); this.b2 = new Float32Array(nOut);
  }
  get params() { return this.w1.length + this.b1.length + this.w2.length + this.b2.length; }
  hidden(x: Sparse): Float32Array {
    const h = Float32Array.from(this.b1), H = this.nHid;
    for (let k = 0; k < x.i.length; k++) { const o = x.i[k] * H, v = x.v[k]; for (let j = 0; j < H; j++) h[j] += this.w1[o + j] * v; }
    for (let j = 0; j < H; j++) if (h[j] < 0) h[j] = 0;
    return h;
  }
  out(h: Float32Array, mask?: boolean[]): Float32Array {
    const z = Float32Array.from(this.b2), O = this.nOut;
    for (let j = 0; j < this.nHid; j++) if (h[j]) { const o = j * O, a = h[j]; for (let c = 0; c < O; c++) z[c] += this.w2[o + c] * a; }
    let m = -Infinity; for (let c = 0; c < O; c++) { if (mask && !mask[c]) z[c] = -Infinity; if (z[c] > m) m = z[c]; }
    let s = 0; for (let c = 0; c < O; c++) s += z[c] = Math.exp(z[c] - m); for (let c = 0; c < O; c++) z[c] /= s;
    return z;
  }
  predict(x: Sparse, mask?: boolean[]) { return this.out(this.hidden(x), mask); }

  /** One pass over the data. Returns mean loss. */
  private t = 0; private m: Float32Array[] | null = null;
  train(data: { x: Sparse; y: number; w?: number }[], opt: { lr: number; batch?: number; drop?: number; decay?: number; smooth?: number; rnd?: () => number }): number {
    const { lr, batch = 32, drop = 0.3, decay = 1e-5, smooth = 0.05, rnd = Math.random } = opt, H = this.nHid, O = this.nOut;
    const P = [this.w1, this.b1, this.w2, this.b2]; this.m ??= P.flatMap(p => [new Float32Array(p.length), new Float32Array(p.length)]);
    const G = P.map(p => new Float32Array(p.length)), order = data.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    let loss = 0;
    for (let s = 0; s < order.length; s += batch) {
      const rows = new Set<number>(), end = Math.min(order.length, s + batch), scale = 1 / (end - s);
      for (let q = s; q < end; q++) {
        const { x, y, w = 1 } = data[order[q]], h = this.hidden(x);
        for (let j = 0; j < H; j++) h[j] = rnd() < drop ? 0 : h[j] / (1 - drop);
        const p = this.out(h); loss -= Math.log(p[y] + 1e-9) * w;
        const d = p; for (let c = 0; c < O; c++) d[c] = (d[c] - (c === y ? 1 - smooth : smooth / (O - 1))) * w * scale;
        const back = new Float32Array(H);
        for (let j = 0; j < H; j++) if (h[j]) { const o = j * O; let a = 0; for (let c = 0; c < O; c++) { G[2][o + c] += d[c] * h[j]; a += this.w2[o + c] * d[c]; } back[j] = a / (1 - drop); }
        for (let c = 0; c < O; c++) G[3][c] += d[c];
        for (let j = 0; j < H; j++) G[1][j] += back[j];
        for (let k = 0; k < x.i.length; k++) { rows.add(x.i[k]); const o = x.i[k] * H, v = x.v[k]; for (let j = 0; j < H; j++) if (back[j]) G[0][o + j] += back[j] * v; }
      }
      this.t++; const c1 = 1 - 0.9 ** this.t, c2 = 1 - 0.999 ** this.t;
      const step = (n: number, a: number, z: number) => { const p = P[n], g = G[n], m1 = this.m![n * 2], m2 = this.m![n * 2 + 1]; for (let i = a; i < z; i++) { const e = g[i] + decay * p[i]; m1[i] = 0.9 * m1[i] + 0.1 * e; m2[i] = 0.999 * m2[i] + 0.001 * e * e; p[i] -= lr * (m1[i] / c1) / (Math.sqrt(m2[i] / c2) + 1e-8); g[i] = 0; } };
      // Only input rows seen in this batch move, which keeps training quick enough for a phone.
      for (const r of rows) step(0, r * H, r * H + H); step(1, 0, H); step(2, 0, H * O); step(3, 0, O);
    }
    return loss / data.length;
  }

  /** 8-bit weights, base64, about 200 KB. */
  save(): string {
    const parts = [this.w1, this.b1, this.w2, this.b2], bytes = new Uint8Array(parts.reduce((a, p) => a + p.length + 4, 0)); let at = 0;
    for (const p of parts) { let m = 1e-9; for (const v of p) m = Math.max(m, Math.abs(v)); const s = m / 127; new DataView(bytes.buffer).setFloat32(at, s); at += 4; for (const v of p) bytes[at++] = Math.round(v / s) & 255; }
    let str = ''; for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return JSON.stringify({ nIn: this.nIn, nHid: this.nHid, nOut: this.nOut, data: btoa(str) });
  }
  static load(json: string | { nIn: number; nHid: number; nOut: number; data: string }): Net {
    const o = typeof json === 'string' ? JSON.parse(json) : json, n = new Net(o.nIn, o.nHid, o.nOut, () => 0.5), bin = atob(o.data), bytes = Uint8Array.from(bin, c => c.charCodeAt(0)), dv = new DataView(bytes.buffer); let at = 0;
    for (const p of [n.w1, n.b1, n.w2, n.b2]) { const s = dv.getFloat32(at); at += 4; for (let i = 0; i < p.length; i++) p[i] = dv.getInt8(at++) * s; }
    return n;
  }
}
