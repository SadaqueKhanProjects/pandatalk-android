import assert from 'node:assert/strict';
import test from 'node:test';
import { study } from './study.mjs';

test('each band offers two distinct questions per marked skill across topics', () => {
  const read = study();
  assert.equal(read('p.course.lv'), 1);
  for (let band = 1; band <= 7; band++) {
    read(`go('course'); act('band:${band}'); act('route:check'); act('checkLevel')`);
    const list = read('run.list');
    assert.equal(list.length, 10);
    assert.equal(new Set(list.map(item => item.q.id)).size, 10);
    assert.ok(list.every(item => item.q.lv === band));
    for (const skill of ['read', 'listen', 'gap', 'build', 'write']) {
      assert.equal(list.filter(item => item.skill === skill).length, 2);
    }
  }
});

test('checking, retrying and focusing preserve a partially completed guided round', () => {
  const read = study();
  read(`go('course'); act('startCourse'); score(true); act('exit')`);
  const queue = read('JSON.stringify(p.course.queue)');
  assert.equal(JSON.parse(queue).length, 9);
  read(`act('route:check'); act('checkLevel')`);
  assert.ok(read('run.list.every(({q}) => !p.course.queue.some(([id]) => id === q.id))'));
  read(`while (!run.finished) {score(turn.skill !== 'listen'); advance()}`);
  assert.deepEqual(Array.from(read('p.checks[1].marks')), [2,0,2,2,2]);
  assert.equal(read('p.checks[1].hits'), 8);
  assert.match(read('checkResults()'), /focus:listen/);
  read("act('retry')");
  assert.equal(read('run.list.length'), 2);
  assert.ok(read("run.list.every(item => item.skill === 'listen')"));
  read(`while (!run.finished) {score(true); advance()}
        act('exit'); act('focus:listen')`);
  assert.equal(read('run.list.length'), 5);
  assert.ok(read("run.list.every(item => item.skill === 'listen')"));
  read(`while (!run.finished) {score(true); advance()}
        p=JSON.parse(progressJSON()); lessonInit(); act('exit')`);
  assert.equal(read('p.checks[1].hits'), 8);
  assert.equal(read('JSON.stringify(p.course.queue)'), queue);
  read("act('resumeCourse'); score(true)");
  assert.equal(read('p.course.queue.length'), 8);
});

test('abandoned checks leave no grade and later attempts preserve the best by band', () => {
  const read = study();
  read("go('course'); act('checkLevel'); score(true); act('exit')");
  assert.equal(read('p.checks[1]'), undefined);
  read("act('checkLevel'); while (!run.finished) {score(true); advance()}");
  assert.equal(read('p.checks[1].best'), 10);
  assert.doesNotMatch(read('checkResults()'), /focus:|data-do="retry"/);
  read("act('exit'); act('checkLevel'); while (!run.finished) {score(false); advance()}");
  assert.equal(read('p.checks[1].hits'), 0);
  assert.equal(read('p.checks[1].best'), 10);
  read("act('exit'); act('band:7'); act('checkLevel'); while (!run.finished) {score(run.index < 4); advance()}");
  assert.equal(read('p.checks[7].best'), 4);
  assert.equal(read('p.checks[1].best'), 10);
  assert.match(read('checkResults()'), /HSK 7–9/);
});

test('a correct listening choice with a hint still needs an unaided retry', () => {
  const read = study();
  read(`go('course'); act('checkLevel'); score(true); advance();
        turn.hinted=true; act('pick:'+turn.options.indexOf(turn.answer));`);
  assert.ok(read('turn.matched && !turn.ok'));
  assert.equal(read('run.hits'), 1);
  assert.equal(read('run.wrong.length'), 1);
});
