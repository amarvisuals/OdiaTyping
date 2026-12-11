const assert = require('assert');
const E = require('../src/engine.js');

// 1. Typability test: every single lesson in ALL must be 100% completable via plan()
E.ALL.forEach((lesson, idx) => {
  const steps = E.plan(lesson.t);
  let state = E.createState();
  for (const step of steps) {
    state = E.applyKey(state, step.k, step.sh, lesson.t);
  }
  assert.strictEqual(
    state.out,
    lesson.t,
    `Lesson ${idx + 1} (${lesson.n}) failed typability.\nExpected: ${lesson.t}\nActual:   ${state.out}`
  );
});

// 2. Conjunct hint progression test (କ୍ତ -> k, f, t)
{
  const target = 'କ୍ତ';
  let st = E.createState();
  let hint = E.getNextHint(target, st.out, st.halant);
  assert.strictEqual(hint.next.k, 'k');
  assert.strictEqual(hint.seq.map((s) => s.k).join(' '), 'k f t');

  st = E.applyKey(st, 'k', false, target);
  hint = E.getNextHint(target, st.out, st.halant);
  assert.strictEqual(hint.next.k, 'f');

  st = E.applyKey(st, 'f', false, target);
  hint = E.getNextHint(target, st.out, st.halant);
  assert.strictEqual(hint.next.k, 't');

  st = E.applyKey(st, 't', false, target);
  assert.strictEqual(st.out, 'କ୍ତ');
  assert.strictEqual(E.getNextHint(target, st.out, st.halant), null);
}

// 3. Nukta test (ଡ଼ -> [ + ])
{
  const target = 'ଡ଼';
  let st = E.createState();
  st = E.applyKey(st, '[', false, target);
  const hint = E.getNextHint(target, st.out, st.halant);
  assert.strictEqual(hint.next.k, ']');
  st = E.applyKey(st, ']', false, target);
  assert.strictEqual(st.out, 'ଡ଼');
}

// 4. Backspace by grapheme & Ya-phala shortcut
{
  let st = E.createState();
  st = E.applyKey(st, 'k', false);
  st = E.applyKey(st, 'y', true); // Shift+Y -> କ୍ୟ
  assert.strictEqual(st.out, 'କ\u0B4D\u0B5F');
  st = E.applyKey(st, 'Backspace', false);
  assert.strictEqual(st.out, '');
}

// 5. Weak key tracking & rank calculation
{
  let st = E.createState();
  st = E.applyKey(st, 'g', false, 'କ ଗ'); // wrong char for 'କ'
  assert.strictEqual(st.weak['କ'], 1);
  const r = E.computeRank({ 0: { stars: 3 }, 1: { stars: 3 }, 2: { stars: 2 }, 3: { stars: 2 } });
  assert.strictEqual(r.stars, 10);
  assert.strictEqual(r.done, 4);
  assert.strictEqual(r.rank, 'Bronze');
}

// 6. All 50 conjuncts in odia-conjuncts.html must be typable
{
  const fs = require('fs');
  const html = fs.readFileSync(require('path').resolve(__dirname, '../odia-conjuncts.html'), 'utf8');
  const match = html.match(/const CONJUNCTS = \[([\s\S]*?)\];/);
  const list = eval('[' + match[1] + ']');
  for (const ch of list) {
    let st = E.createState();
    for (const step of E.planGrapheme(ch)) {
      st = E.applyKey(st, step.k, step.sh);
    }
    assert.strictEqual(st.out, ch, `Conjunct ${ch} not typable`);
  }
}

// 7. Shift+F -> ଯ and Shift+V -> ଡ଼, and Shift+A + a -> ଆ
{
  let st = E.createState();
  st = E.applyKey(st, 'f', true);
  assert.strictEqual(st.out, '\u0B2F');
  st = E.createState();
  st = E.applyKey(st, 'v', true);
  assert.strictEqual(st.out, '\u0B21\u0B3C');
  st = E.createState();
  st = E.applyKey(st, 'a', true);
  st = E.applyKey(st, 'a', false);
  assert.strictEqual(st.out, '\u0B06');
}

// 8. Mobile applyInputDiff test (typing, backspace, newline)
{
  let st = E.createState();
  st = E.applyInputDiff(st, '', 'k', null, true);
  st = E.applyInputDiff(st, 'କ', 'କa', null, true);
  assert.strictEqual(st.out, 'କା');
  st = E.applyInputDiff(st, 'କା', 'କା\n', null, true);
  assert.strictEqual(st.out, 'କା\n');
  st = E.applyInputDiff(st, 'କା\n', 'କା', null, true);
  assert.strictEqual(st.out, 'କା');
}

console.log(`PASS: All ${E.ALL.length} lessons typable and engine unit tests passed.`);
