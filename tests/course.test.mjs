import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { assets, study } from './study.mjs';

const read = study();
const { course, dialogues, readings, words, voices, scenes } =
  read('({course, dialogues, readings, words, voices, scenes})');

test('all seven bands have distinct IDs, intact words and buildable sentences', () => {
  assert.equal(new Set(course.map(q => q.id)).size, 9926);
  assert.equal(new Set(course.map(q => q.zh)).size, 9926);
  assert.deepEqual(Array.from(read('Object.values(levelGroups).map(g => g.length)')),
    [281, 538, 727, 801, 963, 1039, 5577]);
  const build = read('q => lessonTurn(q, "build").tiles.map(t => t.zh).join("")');
  const han = read('cleanHan');
  for (const q of course) {
    assert.match(q.id, /^hsk[1-7]-\d{4}$/);
    assert.ok(q.zh && q.py && q.en && q.ids.length && q.lv);
    assert.equal(build(q), han(q.zh), q.id);
  }
});

test('scene prompts, replies, contrasts, chips and lesson lines have local audio', () => {
  const ids = new Map(course.map(q => [q.zh, q.id]));
  assert.equal(scenes.length, 25);
  assert.ok(scenes.every(s => s.cards.length === 3));
  assert.equal(words.length, 300);
  assert.equal(readings.length, 48);
  const lines = [...words, ...readings, ...dialogues].map(q => q.zh);
  for (const q of dialogues) {
    assert.equal(q.chunks.length, q.sounds.length, q.id);
    assert.equal(q.chunks.length, q.glosses.length, q.id);
    lines.push(q.reply.zh, q.contrast.zh, ...q.chunks.map(s => s.replace(/[，。！？]/g, '')));
  }
  for (const text of lines) assert.ok(voices[text] || ids.has(text), text);
  const files = new Set(readdirSync(new URL('audio/', assets)));
  const expected = new Set([...ids.values(), ...Object.values(voices)].map(id => id + '.mp3'));
  assert.deepEqual(files, expected);
  for (const file of files) assert.ok(statSync(new URL('audio/' + file, assets)).size > 0, file);
});

test('dictation recognises characters and pinyin and checks supplied tones', () => {
  const check = read("value => dictation({zh:'你好！', py:'nǐ hǎo'}, value)");
  for (const value of ['你好', 'nǐ hǎo', 'ni3hao3', 'ni hao']) assert.ok(check(value), value);
  for (const value of ['', '你', 'ni3hao4', '你好x']) assert.equal(check(value), false, value);
});

test('a missed skill stays scheduled after a correct answer in another skill', () => {
  read(`go('course'); begin('Test', [{q:course[0], skill:'write'}, {q:course[0], skill:'read'}]);
        score(false); advance(); score(true);`);
  assert.equal(read('pickSkill(course[0])'), 'write');
  read('p = JSON.parse(progressJSON()); lessonInit()');
  assert.equal(read('pickSkill(course[0])'), 'write');
  assert.equal(read('stat(course[0]).box'), 0);
});
