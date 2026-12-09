/* node tools/check-mathfmt.js [rounds]: OpenStax-style equations (games/brand/mathfmt.v1.js) on every generated question.
   Runs the same display transforms the page runs (mT on prompts, panels, options, hints, slip messages; mD on the worked answer)
   and fails if the words a student reads change, if an equation line is empty, if an equation block lands in an option,
   or if anything other than a real variable (V, C, M, X) is set in italic (units, phase labels, element symbols stay upright). */
const fs = require('fs'), p = require('path'), vm = require('vm');
const M = require('../../games/brand/mathfmt.v1.js');
const ctx = { console, Math, Number, String, Object, Array, JSON, Set, RegExp }; ctx.globalThis = ctx; ctx.window = ctx; ctx.ddMath = M; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(p.join(__dirname, '..', '..', 'games', 'brand', 'chemparse.v2.js'), 'utf8'), ctx);
if (!ctx.ChemParse && ctx.window.ChemParse) ctx.ChemParse = ctx.window.ChemParse;
vm.runInContext(fs.readFileSync(p.join(__dirname, 'engine-src.js'), 'utf8') + ';globalThis.E={GEN_SETUP,syringeQ,W,IV,P,CASES,QUIZ_PLAN,CATCH_ALL,catchQ,SENSE,labelQ,labelRead,noteQ,FOCUS,MODE_GEN,TOPIC_GEN,SLIPS,mT,mD,MATH};', ctx);
const E = ctx.E, page = fs.readFileSync(p.join(__dirname, 'page-src.html'), 'utf8');
let n = 0, eqs = 0, frs = 0, its = 0; const bad = {};
const fail = (k, x) => { bad[k] = bad[k] || { count: 0, x }; bad[k].count++; };
const VARS = new Set(['V', 'C', 'M', 'X']);
function look(before, after, k, block) {
  n++;
  const a = String(after).replace(/⁠/g, '');
  for (const e of M.verify(before, a)) fail(k + ': ' + e.split(':')[0], [before, after]);
  if (/<span class="dd-eq">\s*<\/span>/.test(a)) fail(k + ': empty equation', after);
  if (!block && /dd-eq/.test(a)) fail(k + ': equation block where only inline is allowed', after);
  for (const m of a.matchAll(/<i class="dd-v">([^<]*)<\/i>/g)) {
    its++;
    if (!VARS.has(m[1])) fail(k + ': italic non-variable ' + m[1], after);
    const pre = a.slice(0, m.index);
    if (/\d ?$/.test(pre.replace(/<[^>]*>/g, ''))) fail(k + ': italic unit after a number', after);
    if (/\($/.test(pre) && /^\)/.test(a.slice(m.index + m[0].length))) fail(k + ': italic phase label', after);
  }
  eqs += (a.match(/class="dd-eq"/g) || []).length; frs += (a.match(/class="dd-fr"/g) || []).length;
}
if (!E.MATH) fail('engine did not pick up ddMath', '');
if (!/games\/brand\/mathfmt\.v1\.js/.test(page)) fail('page does not load mathfmt.v1.js', '');
for (const s of ['mD(q.why)', 'mT(q.prompt)', 'mT(esc(o.t))', 'mT(o.w)', 'mT(r.msg)', '.map(mT)']) if (!page.includes(s)) fail('page render point missing ' + s, '');
function checkQ(q, k) {
  if (!q) return;
  look(q.prompt, E.mT(q.prompt), k + ' prompt');
  if (q.panel) look(q.panel, E.mT(q.panel), k + ' panel');
  for (const h of q.hints || []) look(h, E.mT(h), k + ' hint');
  for (const o of q.options || []) { look(o.t, E.mT(o.t), k + ' option'); if (o.w) look(o.w, E.mT(o.w), k + ' reason'); }
  look(q.why, E.mD(q.why), k + ' why', true);
}
const R = Number(process.argv[2] || 300);
for (let i = 0; i < R; i++) {
  E.GEN_SETUP.forEach((g, j) => checkQ(g(), 'setup' + j)); checkQ(E.syringeQ(), 'syringe');
  for (const [o, l] of [[E.W, 'W'], [E.IV, 'IV'], [E.P, 'P']]) for (const k of Object.keys(o)) checkQ(o[k](), l + '.' + k);
  E.QUIZ_PLAN.forEach((g, j) => checkQ(g(), 'quiz' + j));
  for (const c of E.CASES) { look(c.story, E.mT(c.story), c.id + ' story'); c.build().forEach((q, j) => checkQ(q, c.id + j)); }
  for (const k of E.CATCH_ALL) checkQ(E.catchQ([k]), 'catch.' + k);
  for (const k of Object.keys(E.SENSE)) checkQ(E.SENSE[k](), 'sense.' + k);
  for (const g of [E.labelQ, E.labelRead, E.noteQ]) checkQ(g(), 'new');
  for (const k of Object.keys(E.FOCUS)) for (const g of E.FOCUS[k]) checkQ(g(), 'focus.' + k);
  for (const t of Object.keys(E.TOPIC_GEN)) checkQ(E.TOPIC_GEN[t](), 'review.' + t);
}
for (const [, [t, m]] of Object.entries(E.SLIPS)) { look(t, E.mT(t), 'slip title'); look(m, E.mT(m), 'slip msg'); }
const keys = Object.keys(bad);
console.log(`mathfmt: ${n.toLocaleString()} strings, ${eqs.toLocaleString()} centered lines, ${frs.toLocaleString()} stacked fractions, ${its.toLocaleString()} italic variables, ${keys.length} failing kinds`);
for (const k of keys.slice(0, 20)) console.log(' FAIL', k, bad[k].count, JSON.stringify(bad[k].x).slice(0, 400));
process.exit(keys.length ? 1 : 0);
