// npm test: the arithmetic under the loading screen and under "fewer pixels when it is slow". What needs a graphics card (the warm-up itself) is measured, not tested here: review/engine/pass-1.
const { Loading, PHASES } = await import('../src/game/loading.js'); const { steadyMs, HITCH } = await import('../src/engine/pace.js');
let bad = 0; const say = (name, ok, got) => { if (!ok) bad++; console.log(`${ok ? '  ' : '!!'} ${name.padEnd(64)}${ok ? '' : JSON.stringify(got)}`); };
const shelf = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) }; };

console.log('\nLoading screen');
{
  let t = 0; const store = shelf(), seen = [], L = new Loading('here', (v) => seen.push(v.fraction), { store, now: () => t });
  say('first load here: no time estimate', L.left === null, L.left);
  t = 100; L.step('card'); L.end('card'); t = 500; L.step('dogs', 2, 3); const two = L.fraction; say('2 of 3 counted', L.view().detail.includes('2 of 3'), L.view().detail);
  L.step('dogs', 1, 3); say('the bar never goes back', L.fraction === two, [two, L.fraction]);
  t = 1000; for (const [id] of PHASES) L.end(id); say('never 100 % before it is ready', L.fraction === 0.99, L.fraction);
  const report = L.finish(); say('100 % when ready', L.fraction === 1, L.fraction); say('the parts and the whole are reported', report.total === 1000 && report.phases.dogs === 500, report);
  say('the bar only ever rose', seen.every((f, i) => !i || f >= seen[i - 1]), seen);
  let u = 0; const M = new Loading('here', () => {}, { store, now: () => u }); u = 100; say('next time there is an estimate', M.left > 0 && M.left <= 1, M.left);
  say('each part weighs what it took last time', M.phase('dogs').weight === 500, M.phase('dogs').weight);
  u = 2000; say('much slower than before: no estimate, and it says so', M.left === null && M.view().late, [M.left, M.view().late]);
}

console.log('\nFrame pace');
say('one long stall does not look like a slow card', steadyMs([9, 10, 11, 12000, 10]) === 10, steadyMs([9, 10, 11, 12000, 10]));
say('steadily slow frames do', steadyMs([30, 31, 29, 30]) === 30, steadyMs([30, 31, 29, 30]));
say('nothing but a few stalls: say nothing', steadyMs([HITCH + 5, 3000]) === null, steadyMs([HITCH + 5, 3000]));
say('nothing but stalls, many of them: it is that slow', steadyMs([150, 160, 170, 180]) === 150, steadyMs([150, 160, 170, 180]));

console.log(bad ? `\n${bad} wrong` : '\nall as expected'); process.exit(bad ? 1 : 0);
