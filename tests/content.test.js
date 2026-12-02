const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../js/store.js');

const exam = { number: 1, title: 'Parte 1', minutes: 30, passMark: null, questions: [{ n: 1, text: '¿Unidad de carga?', options: [{ key: 'a', text: 'Coulomb' }, { key: 'b', text: 'Volt' }], answer: 'a', explanation: '' }] };
const pack = { cards: [{ front: 'k', back: '9·10⁹ N·m²/C²' }], exams: [exam] };

function subject() {
  return Store.addSubject(Store.emptyState(), 'Electricidad y Magnetismo');
}

test('addPack adds the cards, the exams and one card per exam question', () => {
  const [state, s] = subject();
  const [next, added] = Store.addPack(state, s.id, pack);
  assert.equal(next.exams.length, 1);
  assert.equal(next.cards.length, 2);
  assert.equal(added, 2);
});

test('addPack twice changes nothing', () => {
  const [state, s] = subject();
  const [once] = Store.addPack(state, s.id, pack);
  const [twice, added] = Store.addPack(once, s.id, pack);
  assert.equal(added, 0);
  assert.equal(twice, once);
});

test('addSeed files the example career once and marks it as loaded', () => {
  const seed = { name: 'Medicina autodidacta', subjects: [{ name: '00 · Base', semester: 'Semestre 1', exam: { number: 0, title: 'Base', questions: [] } }] };
  const once = Store.addSeed(Store.emptyState(), seed);
  assert.equal(once.seedLoaded, true);
  assert.equal(once.careers[0].name, 'Medicina autodidacta');
  assert.equal(once.subjects.length, 1);
  assert.ok(once.subjects[0].semesterId);
  const twice = Store.addSeed(once, seed);
  assert.equal(twice.subjects.length, 1);
  assert.equal(twice.exams.length, 1);
  assert.equal(Store.validate(JSON.parse(JSON.stringify(twice))).seedLoaded, true);
});

test('addPack rewrites a known card in LaTeX and keeps its review progress', () => {
  const [state, s] = subject();
  const [once] = Store.addPack(state, s.id, { cards: [{ front: '¿Qué dice la ley de Coulomb para q₁ y q₂?', back: 'F = k·q₁·q₂/r²' }], exams: [] });
  const studied = { ...once, cards: once.cards.map(c => ({ ...c, reps: 3, interval: 9 })) };
  const latex = { cards: [{ front: '¿Qué dice la ley de Coulomb para $q_1$ y $q_2$?', back: '$F = k\\frac{q_1 q_2}{r^2}$' }], exams: [] };
  const [next, added] = Store.addPack(studied, s.id, latex);
  assert.equal(added, 0);
  assert.equal(next.cards.length, 1);
  assert.deepEqual([next.cards[0].front, next.cards[0].back, next.cards[0].reps, next.cards[0].interval], [latex.cards[0].front, latex.cards[0].back, 3, 9]);
});

test('addPack updates the questions of a known exam and keeps its attempts', () => {
  const [state, s] = subject();
  const [once] = Store.addPack(state, s.id, pack);
  const tried = { ...once, exams: once.exams.map(e => ({ ...e, attempts: [{ date: '2026-11-01', score: 1, total: 1, passed: true }] })) };
  const edited = { ...exam, questions: [{ ...exam.questions[0], explanation: 'Se mide en $\\mathrm{C}$.' }] };
  const [next] = Store.addPack(tried, s.id, { cards: [], exams: [edited] });
  assert.equal(next.exams[0].questions[0].explanation, 'Se mide en $\\mathrm{C}$.');
  assert.equal(next.exams[0].attempts.length, 1);
});
