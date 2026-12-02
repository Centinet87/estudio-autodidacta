const test = require('node:test');
const assert = require('node:assert/strict');
const Srs = require('../js/srs.js');
const Store = require('../js/store.js');

const DAY = '2026-12-01';
const EXAM = {
  title: 'Bio', number: 1, minutes: 10, passMark: null,
  questions: [
    { n: 1, text: '¿Dónde se produce ATP?', options: [{ key: 'a', text: 'Núcleo' }, { key: 'c', text: 'Mitocondria' }], answer: 'c', explanation: 'Fosforilación oxidativa' },
    { n: 2, text: 'Explica la transcripción.', explanation: 'ADN a ARN' },
  ],
};

function withExam() {
  const [base, subject] = Store.addSubject(Store.emptyState(), 'Bio');
  const [state, exam] = Store.addExam(base, subject.id, EXAM);
  return { state, subject, exam };
}

test('adding an exam turns each question into a card with its answer', () => {
  const { state } = withExam();
  assert.deepEqual(state.cards.map(c => [c.front, c.back]), [
    ['¿Dónde se produce ATP?', 'c) Mitocondria. Fosforilación oxidativa'],
    ['Explica la transcripción.', 'ADN a ARN'],
  ]);
});

test('exams saved before this change get their cards once, without duplicates', () => {
  const { state } = withExam();
  const old = { ...state, cards: state.cards.slice(0, 1), exams: state.exams.map(({ cardsMade, ...e }) => e) };
  const [filled, added] = Store.fillExamCards(old);
  assert.equal(added, 1);
  assert.equal(filled.cards.length, 2);
  assert.equal(Store.fillExamCards(filled)[1], 0);
  assert.equal(Store.validate(JSON.parse(JSON.stringify(filled))).exams[0].cardsMade, true);
});

test('a missed question sends its studied card back to today and recreates a deleted one', () => {
  const { state, exam } = withExam();
  const studied = Srs.review(state.cards[0], Srs.GRADE.GOOD, '2026-11-20');
  const s = { ...state, cards: [studied] };
  const next = Store.markMissed(s, exam.subjectId, exam.questions, DAY);
  assert.equal(next.cards.length, 2);
  assert.equal(next.cards[0].due, DAY);
  assert.equal(next.cards[0].lapses, 1);
  assert.equal(next.cards[1].front, 'Explica la transcripción.');
});
