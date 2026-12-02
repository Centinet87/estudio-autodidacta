const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../js/store.js');
const Pool = require('../js/pool.js');

const DAY = '2026-11-30';

function withCards(n) {
  let [s, subj] = Store.addSubject(Store.emptyState(), 'Anatomía');
  s = Store.addCards(s, subj.id, Array.from({ length: n }, (_, i) => ({ front: `¿Pregunta ${i}?`, back: `Respuesta ${i}` })));
  return { s, subj };
}

test('turns cards into 4-option questions whose right option is the card answer', () => {
  const { s, subj } = withCards(5);
  const qs = Pool.generateQuestions(s, [subj.id], DAY, 20);
  assert.equal(qs.length, 5);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(q.subjectId, subj.id);
    const right = q.options.find(o => o.key === q.answer).text;
    assert.equal(right, `Respuesta ${q.text.match(/\d/)[0]}`);
  }
  assert.deepEqual(qs.map(q => q.n), [1, 2, 3, 4, 5]);
});

test('puts failed cards first when there is room for only one', () => {
  const { s } = withCards(6);
  const failed = { ...s.cards[4], lapses: 2, reps: 1, due: DAY };
  const state = Store.replaceIn(s, 'cards', failed);
  const [q] = Pool.generateQuestions(state, [failed.subjectId], DAY, 1);
  assert.equal(q.text, failed.front);
});

test('returns nothing when a subject has too few answers to make wrong options', () => {
  const { s, subj } = withCards(3);
  assert.deepEqual(Pool.generateQuestions(s, [subj.id], DAY, 20), []);
});

test('uses exam questions with their own options and skips the cards copied from them', () => {
  const { s, subj } = withCards(4);
  const parsed = { title: 'Parcial', questions: [{ n: 1, text: '¿Cuántos huesos?', options: [{ key: 'a', text: '206' }, { key: 'b', text: '100' }], answer: 'a', explanation: 'Adulto.' }] };
  const [state] = Store.addExam(s, subj.id, parsed);
  const qs = Pool.generateQuestions(state, [subj.id], DAY, 20);
  const fromExam = qs.filter(q => q.text === '¿Cuántos huesos?');
  assert.equal(fromExam.length, 1);
  assert.deepEqual(fromExam[0].options.map(o => o.text), ['206', '100']);
  assert.equal(fromExam[0].explanation, 'Adulto.');
  assert.equal(qs.length, 5);
});

test('a generated exam keeps each question subject through save and load', () => {
  const { s, subj } = withCards(4);
  const qs = Pool.generateQuestions(s, [subj.id], DAY, 20);
  const [state, exam] = Store.addGeneratedExam(s, subj.id, 'Examen generado', qs);
  assert.equal(exam.minutes, 8);
  assert.deepEqual(exam.passMark, { need: 3, total: 4 });
  assert.equal(state.cards.length, 4);
  const { state: loaded } = Store.load({ getItem: () => JSON.stringify(state) });
  assert.equal(loaded.exams[0].questions[0].subjectId, subj.id);
  assert.equal(loaded.exams[0].generated, true);
});
