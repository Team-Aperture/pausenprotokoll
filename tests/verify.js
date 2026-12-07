#!/usr/bin/env node
/**
 * PAUSENPROTOKOLL 2.0 — automated verification
 *
 *   node tests/verify.js
 *
 * Proves, from the game's own modules (not copies of their data):
 *   - Pausenantrag: the grid is consistent; the document terms leave
 *     exactly one consistent filling once crossings are applied, with
 *     the cup/coffee field the one place lore is needed.
 *   - Koffeinkalibrierung: the target is reachable; the shortest
 *     sequence length; every chamber state reachable is recoverable.
 *   - Dienstplan: exactly one valid plan; every rule is necessary;
 *     the facility's starting proposal is invalid.
 *   - Ruheanzeige: exactly one solution; line logic alone solves it.
 *   - Canon: no out-of-universe terms, no real names, nothing rude in
 *     any player-facing string (HTML text and JS string literals).
 *
 * This is automated verification. It says nothing about whether the
 * game is fun — that takes people.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const req = p => require(path.join(ROOT, p));

let failed = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) failed++; };

/* ── Pausenantrag ─────────────────────────────────────────────── */
console.log('\nPAUSENANTRAG');
const A = req('js/puzzles/antrag.js');
const C = req('js/content.js');
ok(Object.keys(A.SOLUTION).length > 0, `grid consistent (${Object.keys(A.SOLUTION).length} cells, ${A.ENTRIES.length} fields)`);
const allTerms = [...new Set(Object.values(C.DOCS).flatMap(d => d.terms))];
// Every answer is a term some document introduces (no outside knowledge).
A.ENTRIES.forEach(e => ok(allTerms.includes(e.answer), `${e.n}${e.dir === 'a' ? '→' : '↓'} ${e.answer} appears in a canteen document`));
// Worst case: every field may hold ANY document term of its length.
// Count consistent fillings under crossings alone.
const byLen = {};
allTerms.forEach(t => { (byLen[t.length] = byLen[t.length] || []).push(t); });
function fillings() {
  const out = [];
  const rec = (i, cells, picks) => {
    if (i === A.ENTRIES.length) { out.push(picks.slice()); return; }
    const e = A.ENTRIES[i];
    for (const t of (byLen[e.answer.length] || [])) {
      const next = A.place(cells, e, t);
      // conflicts with letters already placed?
      const clash = A.cellsOf(e).some(([r, c], k) => cells[r + ',' + c] && cells[r + ',' + c] !== t[k]);
      if (clash) continue;
      picks.push(t); rec(i + 1, next, picks); picks.pop();
    }
  };
  rec(0, {}, []);
  return out;
}
const F = fillings();
const differing = new Set();
F.forEach(f => f.forEach((t, i) => { if (t !== A.ENTRIES[i].answer) differing.add(A.ENTRIES[i].id); }));
ok(F.length >= 1 && F.some(f => f.every((t, i) => t === A.ENTRIES[i].answer)), 'the intended filling is consistent');
ok(F.length === 2 && differing.size === 1 && differing.has('2d'),
  `crossings alone leave ${F.length} fillings, differing only in ${[...differing].join(', ') || '—'} (KAFFEE/WASSER: needs V-TGM's lore)`);
const evalBad = A.evaluate({});
ok(evalBad.empty === Object.keys(A.SOLUTION).length && !evalBad.solved, 'empty form is incomplete, not solved');
let full = {};
A.ENTRIES.forEach(e => { full = A.place(full, e, e.answer); });
ok(A.evaluate(full).solved, 'intended answers solve the form');
const oneWrong = A.place(full, A.ENTRIES.find(e => e.id === '2d'), 'WASSER');
const ev = A.evaluate(oneWrong);
ok(!ev.solved && ev.wrong.length === 1 && ev.wrong[0] === '2d', 'a single wrong field is reported as that field only');
ok(A.normalize('Ruhe-Pause', 9) === 'RUHEPAUSE' && A.normalize('nichtstun ', 9) === 'NICHTSTUN', 'input normalisation (case, spaces, hyphens)');

/* ── Koffeinkalibrierung ──────────────────────────────────────── */
console.log('\nKOFFEINKALIBRIERUNG');
const K = req('js/puzzles/kaffee.js');
ok(K.TARGET === 6 && Number.isInteger(K.TARGET), `target = ${K.CUP_ML} ml / ${K.ML_PER_KE} ml = ${K.TARGET} KE`);
ok(K.SHORTEST === 9, `reachable; shortest sequence: ${K.SHORTEST} steps (pour into brewer included)`);
// Every reachable state can still reach the target (no dead ends).
const reach = new Set(['0,0']); const q = [{ a: 0, b: 0 }];
while (q.length) { const s = q.shift(); for (const op of ['fillA', 'fillB', 'emptyA', 'emptyB', 'aToB', 'bToA']) { if (!K.possible(s, op)) continue; const n = K.apply(s, op); const k = n.a + ',' + n.b; if (!reach.has(k)) { reach.add(k); q.push({ a: n.a, b: n.b }); } } }
const canFinish = st => { const seen = new Set([st]); const qq = [st]; while (qq.length) { const [a, b] = qq.shift().split(',').map(Number); if (a === 6 || b === 6) return true; for (const op of ['fillA', 'fillB', 'emptyA', 'emptyB', 'aToB', 'bToA']) { const n = K.apply({ a, b }, op); const k = n.a + ',' + n.b; if (!seen.has(k)) { seen.add(k); qq.push(k); } } } return false; };
ok([...reach].every(canFinish), `no dead ends: all ${reach.size} reachable states can still reach ${K.TARGET} KE`);
ok(K.CAP.a < K.TARGET && K.CAP.b > K.TARGET, 'the target is not a chamber size (it has to be measured)');

/* ── Dienstplan ───────────────────────────────────────────────── */
console.log('\nDIENSTPLAN');
const D = req('js/puzzles/dienstplan.js');
const plans = D.allPlans();
const valid = plans.filter(p => D.analyse(p).valid);
ok(valid.length === 1, `exactly one valid plan out of ${plans.length}: ${valid.map(p => p.map((s, i) => D.UNITS[i].id + ' ' + D.time(s)).join(', ')).join(' | ')}`);
ok(!D.analyse(D.PROPOSAL).valid, `the facility's proposal is invalid (${D.analyse(D.PROPOSAL).problems.length} problems)`);
// Necessity: relax each rule in turn; more than one plan must appear.
function countWith(relax) {
  return plans.filter(p => {
    const a = D.analyse(p);
    return a.problems.every(pr => relax(pr));
  }).length;
}
ok(countWith(pr => pr.kind === 'chairs') > 1, 'two-chair rule is necessary');
ok(countWith(pr => pr.kind === 'cov' && pr.stn === 'W' && pr.t >= 4 && pr.t < 6) > 1, 'delivery rule is necessary');
ok(countWith(pr => pr.kind === 'joint') > 1, 'joint-break rule is necessary');
// W-04's window: widen it and count.
const W04 = D.UNITS[2]; const saveW = W04.w.slice(); W04.w = [0, 7];
const plansWide = D.allPlans(); const validWide = plansWide.filter(p => D.analyse(p).valid).length; W04.w = saveW;
ok(validWide > 1, `W-04 window is necessary (${validWide} plans without it)`);
const sol = valid[0];
const joint = D.analyse(sol).joint;
ok(joint >= D.TOGETHER, `R-3MI and V-TGM get ${joint * 15} minutes together in the solution`);

/* ── Ruheanzeige ──────────────────────────────────────────────── */
console.log('\nRUHEANZEIGE');
const R = req('js/puzzles/anzeige.js');
ok(R.countSolutions(3) === 1, `exactly one solution (${R.N}×${R.N})`);
const L = R.logicSolve();
ok(L && L.complete, `line logic alone solves it, no guessing (${L && L.passes} passes)`);
ok(L && L.grid.every((row, r) => row.every((v, c) => v === R.SOL[r][c])), 'logic result equals the picture');
const empty = new Array(R.N * R.N).fill(0);
ok(!R.status(empty).solved, 'blank display is not solved');
ok(R.status(R.SOL.flat()).solved, 'the picture satisfies every clue');

/* ── Canon ────────────────────────────────────────────────────── */
console.log('\nCANON (player-facing text)');
const Canon = req('js/canon.js');
function stripJsComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}
function jsStrings(src) {
  const out = [];
  const re = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
  let m; while ((m = re.exec(src))) out.push(m[0].slice(1, -1));
  return out;
}
const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (f === 'node_modules' || f === '.git' || f === 'tests') continue;
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p); else if (/\.(js|html)$/.test(f)) files.push(p);
  }
})(ROOT);
let hits = [];
for (const f of files) {
  if (f.endsWith(path.join('js', 'canon.js'))) continue;      // the patterns themselves
  const src = fs.readFileSync(f, 'utf8');
  let texts;
  if (f.endsWith('.html')) {
    const noScript = src.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
    texts = [noScript.replace(/<[^>]+>/g, ' ')];
    const inline = (src.match(/<script>([\s\S]*?)<\/script>/g) || []).map(s => stripJsComments(s));
    inline.forEach(s => texts.push(...jsStrings(s)));
    (src.match(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g) || []).forEach(a => texts.push(a));
  } else {
    texts = jsStrings(stripJsComments(src));
  }
  texts.forEach(t => { const p = Canon.problems(t); if (p.length) hits.push(`${path.relative(ROOT, f)}: ${p.join('; ')} — "${t.slice(0, 80)}"`); });
}
ok(hits.length === 0, `no canon problems in ${files.length} files` + (hits.length ? '\n      ' + hits.join('\n      ') : ''));
// The guard itself must catch what it is for.
['Geocaching', 'FTF!', 'ein Muggel', 'Logbuch', 'Remi', 'GC12345', 'Favoritenpunkte', 'Mystery'].forEach(t =>
  ok(Canon.problems(t).length > 0, `guard catches "${t}"`));
['Die Anzeige leuchtet hell.', 'Zieldaten', 'Koordinaten', 'Systemprotokoll'].forEach(t =>
  ok(Canon.problems(t).length === 0, `guard allows "${t}"`));

console.log(failed ? `\n${failed} CHECK(S) FAILED` : '\nALL CHECKS PASSED');
process.exit(failed ? 1 : 0);
