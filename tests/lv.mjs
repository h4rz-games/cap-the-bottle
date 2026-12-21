import fs from 'node:fs';
const Sim = new Function(fs.readFileSync(process.argv[2] || new URL('../index.html', import.meta.url), 'utf8').replace(/^[\s\S]*<script id="sim">|<\/script>[\s\S]*$/g, '') + '; return Sim;')();
const { C, D } = Sim, deg = r => (r / D).toFixed(1), f = (x, n = 3) => x.toFixed(n);
export { Sim, C, D };
export const run = (s, k, secs) => { const n = Math.round(secs / C.dt); for (let i = 0; i < n && !s.over; i++) Sim.step(s, k); };
// move joint i (key name) toward angle `to` at `rate` rad/s by feathering its key, until cond or timeout
export const ease = (s, k, key, i, rate, to, secs = 20, stop = () => false) => {
  let target = s.a[i]; const J = s.J[i], dir = Math.sign(to - s.a[i]), toward = Math.sign(J.held - J.rest);
  for (let n = 0; n < secs / C.dt && !s.over && !stop(s) && (to - s.a[i]) * dir > 0; n++) {
    target += dir * rate * C.dt; const behind = (target - s.a[i]) * dir > 0; k[key] = (behind ? dir === toward : dir !== toward) ? 1 : 0; Sim.step(s, k);
  }
};
export const evs = s => [...new Set(s.events)].join(',');
export const st = s => `over=${s.over} t=${f(s.t, 2)} a=[${s.a.map(deg)}] tip=(${f(s.tip.x)},${f(s.tip.y)}) steps=${s.L.steps(s).map(x => x ? 1 : 0).join('')} ev=${evs(s)}`;
