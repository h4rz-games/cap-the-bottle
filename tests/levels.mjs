// Scripted player for every level and for the daily bottle. node tests/levels.mjs [path to index.html]
import { Sim, C, D, run, ease, evs } from './lv.mjs';
let fails = 0; const want = (name, s, over) => { const ok = s.over === over; if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(44), 'over=' + s.over, 't=' + s.t.toFixed(1), ok ? '' : 'wanted ' + over + ' ev=' + evs(s)); };
const tap = (s, k, key, on, off, secs, stop) => { let t = 0; while (!s.over && t < secs && !stop(s)) { k[key] = (t * 1000) % (on + off) < on ? 1 : 0; Sim.step(s, k); t += C.dt; } };
const fetch = (id, P) => { const s = Sim.init(1, id, P), k = { j1: 1 }; run(s, k, 2.6); k.grip = 1; run(s, k, .2); k.j1 = 0; run(s, k, 2.6); return [s, k]; }; // grab what's at the left spot and swing back
const reach = id => { const s = Sim.init(1, id), k = { j2: 1 }; run(s, k, 3); k.grip = 1; run(s, k, .2); return [s, k]; };   // lower the elbow onto the thing and grip

const bottle = (P, rate = 0.3) => { const [s, k] = fetch('bottle', P); k.j3 = 1; run(s, k, 1.2); ease(s, k, 'j2', 1, rate, -110 * D, 20, s => s.seated > 0); k.grip = 0; run(s, k, 1); return s; };
want('bottle: lower slowly', bottle(), 'win');
want('bottle: lower fast', bottle(null, 1.6), 'bottle');

{ const [s, k] = reach('container'); k.j1 = 1; k.j2 = 0; run(s, k, 3); k.grip = 0; run(s, k, 2); want('container: yank with two joints, set down', s, 'win'); }
{ const [s, k] = reach('container'); k.j1 = 1; run(s, k, 3); want('container: one joint only', s, 'spill'); }
{ const [s, k] = reach('container'); k.j2 = 0; run(s, k, 3); want('container: just let go of S', s, 'spill'); }
{ const [s, k] = reach('container'); k.j1 = 1; k.j2 = 0; run(s, k, .8); k.grip = 0; run(s, k, 2); want('container: drop the lid from high up', s, 'clatter'); }

const padlock = fn => { const [s, k] = fetch('padlock'); fn(s, k); return s; };
want('padlock: tuck, point, ease up', padlock((s, k) => { k.j2 = 1; run(s, k, 2.5); k.j3 = 1; run(s, k, 4); ease(s, k, 'j2', 1, .3, -20 * D, 20); }), 'win');
want('padlock: let go of S', padlock((s, k) => { k.j2 = 1; run(s, k, 2.5); k.j3 = 1; run(s, k, 4); k.j2 = 0; run(s, k, 4); }), 'dropped');
want('padlock: S and D together', padlock((s, k) => { k.j2 = 1; k.j3 = 1; run(s, k, 5); }), 'dropped');

const envelope = fn => { const [s, k] = fetch('envelope'); fn(s, k); return s; };
want('envelope: wait, lower slowly', envelope((s, k) => { run(s, k, 4); ease(s, k, 'j2', 1, .3, -90 * D, 12, s => s.paper.in && s.env.h - s.paper.by > 0.03); k.grip = 0; run(s, k, 1.5); }), 'win');
want('envelope: let go up high', envelope((s, k) => { k.grip = 0; run(s, k, 3); }), 'dropped');

const bag = fn => { const [s, k] = reach('ziplock'); fn(s, k); return s; };
for (const ms of [50, 100]) want(`ziplock: flutter D ${ms}ms, take the pen out`, bag((s, k) => { tap(s, k, 'j3', ms, ms, 15, s => s.bag.open); k.j3 = 0; k.grip = 0; run(s, k, 1.2); k.grip = 1; run(s, k, .2); k.j3 = 1; run(s, k, 1.5); k.grip = 0; run(s, k, 1.5); }), 'win');
want('ziplock: hold D', bag((s, k) => { k.j3 = 1; run(s, k, 2); }), 'torn');
want('ziplock: let go of S', bag((s, k) => { k.j2 = 0; run(s, k, 2); }), 'torn');

const pack = rate => { const [s, k] = reach('backpack'); ease(s, k, 'j2', 1, rate, -90 * D, 20, s => s.zip.open || !s.zip.held); const open = s.zip.open;
  k.grip = 0; k.j2 = 0; k.j1 = 1; run(s, k, 3.5); k.grip = 1; run(s, k, .2); k.j1 = 0; run(s, k, 2.5); k.j2 = 1; for (let i = 0; i < 4 / C.dt && !s.flags.over && !s.over; i++) Sim.step(s, k); k.grip = 0; run(s, k, 1.5); return [s, open]; };
{ const [s, open] = pack(.4); want('backpack: ease the zip, fetch the notebook', s, 'win'); }
{ const [s, open] = pack(1); if (open) { fails++; console.log('FAIL backpack: a fast pull should jam the zip'); } else console.log('ok   backpack: a fast pull jams the zip'); }

for (const id of Sim.LEVELS) { const s = Sim.init(1, id); run(s, {}, 95); want(id + ': no input times out', s, 'time'); }
for (const id of Sim.LEVELS) for (const key of ['j1', 'j3', 'grip']) { const s = Sim.init(1, id); run(s, { [key]: 1 }, 5); run(s, {}, 4); if (s.over) { fails++; console.log('FAIL', id, 'holding', key, 'alone ends the trial:', s.over); } }

// every daily bottle has to be solvable the normal way
{ let bad = 0, xs = [], ts = []; const N = 400;
  for (let day = 20800; day < 20800 + N; day++) { const P = Sim.daily(day); let ok = false, s; for (const r of [0.3, 0.2, 0.45]) { s = bottle(P, r); if (s.over === 'win') { ok = true; break; } }
    xs.push(s.B.x); if (ok) ts.push(s.time); else { bad++; console.log('   day', day, JSON.stringify(P), 'over=' + s.over, 'ev=' + evs(s)); } }
  console.log((bad ? 'FAIL ' : 'ok   ') + `daily: ${N - bad}/${N} days solvable, bottle x ${Math.min(...xs).toFixed(2)}..${Math.max(...xs).toFixed(2)}, bot times ${Math.min(...ts).toFixed(1)}..${Math.max(...ts).toFixed(1)}s`); fails += bad; }
console.log(fails ? fails + ' CHECKS FAILED' : 'all checks passed');
