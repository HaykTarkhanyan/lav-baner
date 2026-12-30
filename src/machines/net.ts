// A real neural network, as small as one can be and still learn something: 2 inputs, 4 hidden neurons with
// tanh, 1 output with a sigmoid. 17 numbers (4 x 2 weights + 4 biases, 4 weights + 1 bias). It learns XOR,
// which no network without a hidden layer can. Plain gradient descent on the cross-entropy of all four cases.
export const CASES: [number, number, number][] = [
  [0, 0, 0],
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
];
export const HIDDEN = 4;
export const RATE = 0.35;

export interface Net {
  a: number[][]; // hidden <- input
  b: number[]; // hidden bias
  c: number[]; // output <- hidden
  d: number; // output bias
}
export const fresh = (random: () => number = Math.random): Net => {
  const r = () => (random() - 0.5) * 2;
  return { a: Array.from({ length: HIDDEN }, () => [r(), r()]), b: Array.from({ length: HIDDEN }, r), c: Array.from({ length: HIDDEN }, r), d: r() };
};
// Inputs go in as -1 and 1, which tanh likes better than 0 and 1.
const sign = (x: number) => (x ? 1 : -1);
export function run(net: Net, x: number, y: number): { hidden: number[]; out: number } {
  const hidden = net.a.map((w, i) => Math.tanh(w[0] * sign(x) + w[1] * sign(y) + net.b[i]));
  return { hidden, out: 1 / (1 + Math.exp(-(hidden.reduce((s, h, i) => s + h * net.c[i], 0) + net.d))) };
}
// One step for all four cases together; returns the loss before it.
export function step(net: Net, rate = RATE): number {
  const g = { a: net.a.map(() => [0, 0]), b: net.b.map(() => 0), c: net.c.map(() => 0), d: 0 };
  let loss = 0;
  for (const [x, y, want] of CASES) {
    const { hidden, out } = run(net, x, y);
    loss -= Math.log(Math.max(1e-12, want ? out : 1 - out)) / CASES.length;
    const e = (out - want) / CASES.length; // the slope of cross-entropy after a sigmoid
    hidden.forEach((h, i) => {
      g.c[i] += e * h;
      const back = e * net.c[i] * (1 - h * h);
      g.a[i][0] += back * sign(x);
      g.a[i][1] += back * sign(y);
      g.b[i] += back;
    });
    g.d += e;
  }
  net.a.forEach((w, i) => {
    w[0] -= rate * g.a[i][0];
    w[1] -= rate * g.a[i][1];
    net.b[i] -= rate * g.b[i];
    net.c[i] -= rate * g.c[i];
  });
  net.d -= rate * g.d;
  return loss;
}
export const knows = (net: Net) => CASES.every(([x, y, want]) => Math.abs(run(net, x, y).out - want) < 0.1);
export const GIVE_UP = 3000; // steps; a few starts get stuck, like the real thing
