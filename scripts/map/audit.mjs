/* The tables of a progression audit, from what scripts/map/travel.mjs measured and what scripts/map/demand.mjs assumes.
   node scripts/map/audit.mjs <out.md> <before.json> [after.json] */
import fs from 'node:fs';
import { PLACES, SHORTCUTS, STAGES } from './places.mjs';
import { DEMAND } from './demand.mjs';

const [out, ...files] = process.argv.slice(2), runs = files.map((f) => JSON.parse(fs.readFileSync(f))), names = runs.length > 1 ? ['before', 'after'] : ['now'];
const label = (id) => PLACES[id][0], sec = (v) => (v ? v[0].toFixed(1) + ' s' : '–'), lines = [], say = (...s) => lines.push(...s);
const get = (table, a, b) => table?.[a]?.[b] || null;

/* what one shortcut is worth in one stage: every journey between named places that is shorter with it, or not possible without it */
function worth(run, stage, cut) {
  const w = run.stages[stage], wo = run.without[stage]?.[cut]; if (!w || !wo) return null;
  const pairs = [];
  for (const a of w.reached) for (const b of w.reached) {
    if (a === b) continue; const t = get(w.t, a, b); if (!t) continue; const u = get(wo.t, a, b);
    if (!u) pairs.push({ a, b, t, u: null, saved: Infinity }); else if (u[0] - t[0] >= 1) pairs.push({ a, b, t, u, saved: u[0] - t[0] });
  }
  pairs.sort((p, q) => q.saved - p.saved);
  const lost = w.reached.filter((p) => !wo.reached.includes(p));
  let weighted = 0, used = [];
  for (const [a, b, n, why] of DEMAND[stage] || []) { const t = get(w.t, a, b), u = get(wo.t, a, b); if (t && u && u[0] - t[0] >= 0.5) { weighted += n * (u[0] - t[0]); used.push({ a, b, n, why, t, u, saved: u[0] - t[0] }); } }
  used.sort((p, q) => q.n * q.saved - p.n * p.saved);
  return { pairs, lost, weighted, used };
}

for (const [n, run] of runs.entries()) {
  say(`## ${names[n][0].toUpperCase() + names[n].slice(1)}`, '');
  say('### Places reached, by stage', '', '| Stage | Places of ' + Object.keys(PLACES).length + ' | Not reached |', '|---|---:|---|');
  for (const [id, s] of Object.entries(STAGES)) { const st = run.stages[id]; if (st) say(`| ${s.label} | ${st.reached.length} | ${Object.keys(PLACES).filter((p) => !st.reached.includes(p)).map(label).join(', ') || '–'} |`); }
  for (const stage of Object.keys(run.without)) {
    say('', `### Shortcuts, ranked: ${STAGES[stage].label.toLowerCase()}`, '', 'Weighted: seconds saved over the assumed journeys of this stage (demand.mjs). Pairs: of all pairs of named places, how many are at least 1 s shorter with it.', '',
      '| Rank | Shortcut | Weighted, s | Pairs | Best saving | Journey it serves best | Only way to |', '|---:|---|---:|---:|---|---|---|');
    const rows = Object.keys(SHORTCUTS).map((id) => ({ id, w: worth(run, stage, id) })).filter((r) => r.w).sort((a, b) => b.w.weighted - a.w.weighted || b.w.pairs.length - a.w.pairs.length);
    rows.forEach(({ id, w }, i) => {
      const best = w.pairs.find((p) => p.u), top = w.used[0];
      say(`| ${i + 1} | ${SHORTCUTS[id].label} | ${w.weighted.toFixed(1)} | ${w.pairs.length} | ${best ? `${best.saved.toFixed(1)} s: ${label(best.a)} → ${label(best.b)} (${sec(best.u)} → ${sec(best.t)})` : '–'} | ${top ? `${label(top.a)} → ${label(top.b)}: ${sec(top.u)} → ${sec(top.t)}` : '–'} | ${w.lost.map(label).join(', ') || '–'} |`);
    });
  }
  say('');
}

/* the journeys themselves, side by side */
for (const stage of Object.keys(DEMAND)) {
  if (!runs[0].stages[stage]) continue;
  say(`## Assumed journeys: ${STAGES[stage].label.toLowerCase()}`, '', `| Journey | Likely times | ${names.map((n) => n + ': time').join(' | ')} | ${names.map((n) => n + ': metres, jumps').join(' | ')} |`, `|---|---:|${names.map(() => '---:|---:|').join('')}`);
  for (const [a, b, n] of DEMAND[stage]) {
    const v = runs.map((r) => get(r.stages[stage].t, a, b));
    say(`| ${label(a)} → ${label(b)} | ${n} | ${v.map(sec).join(' | ')} | ${v.map((x) => (x ? `${x[1]} m, ${x[3]}` : '–')).join(' | ')} |`);
  }
  say(`| **All, weighted** | | ${runs.map((r) => '**' + DEMAND[stage].reduce((s, [a, b, n]) => s + n * (get(r.stages[stage].t, a, b)?.[0] || 0), 0).toFixed(0) + ' s**').join(' | ')} | ${names.map(() => '').join(' | ')} |`, '');
}
fs.writeFileSync(out, lines.join('\n'));
console.log('written', out);
