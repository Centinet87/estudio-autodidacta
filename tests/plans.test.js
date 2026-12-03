const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../js/store.js');
const Plans = require('../js/planes.js');

const PLAN = { name: 'Derecho UNAB', kind: 'derecho', semesters: [['Derecho Romano', 'Inglés I'], ['Inglés II']] };

test('addPlan creates the career, its semesters and subjects', () => {
  const s = Store.addPlan(Store.emptyState(), PLAN);
  assert.equal(s.careers.length, 1);
  assert.equal(s.careers[0].kind, 'derecho');
  assert.deepEqual(s.semesters.map(x => x.name), ['Semestre 1', 'Semestre 2']);
  assert.deepEqual(s.subjects.map(x => x.name), ['Derecho Romano', 'Inglés I', 'Inglés II']);
  assert.ok(s.subjects.every(x => s.semesters.some(sem => sem.id === x.semesterId)));
});

test('addPlan twice adds nothing new', () => {
  const once = Store.addPlan(Store.emptyState(), PLAN);
  const twice = Store.addPlan(once, PLAN);
  assert.equal(twice.subjects.length, 3);
  assert.equal(twice.semesters.length, 2);
  assert.equal(twice.careers.length, 1);
});

test('addPlan keeps a same-named subject from another career apart', () => {
  let [s, other] = Store.addCareer(Store.emptyState(), 'Ingeniería');
  let sem;
  [s, sem] = Store.addSemester(s, other.id, 'Semestre 1');
  [s] = Store.addSubject(s, 'Inglés I', null, sem.id);
  s = Store.addPlan(s, PLAN);
  assert.equal(s.subjects.filter(x => x.name === 'Inglés I').length, 2);
});

test('the UNAB law plan has 10 semesters and 54 courses', () => {
  const plan = Plans.find(p => p.id === 'derecho-unab');
  assert.equal(plan.semesters.length, 10);
  assert.equal(plan.semesters.flat().length, 54);
});

test('a renamed plan career still counts as that plan and is not duplicated', () => {
  const plan = { ...PLAN, id: 'derecho-unab' };
  const added = Store.addPlan(Store.emptyState(), plan);
  const renamed = Store.replaceIn(added, 'careers', { ...added.careers[0], name: 'Mi Derecho' });
  const reloaded = Store.validate(JSON.parse(JSON.stringify(renamed)));
  assert.ok(Store.planCareer(reloaded, plan));
  const again = Store.addPlan(reloaded, plan);
  assert.equal(again.careers.length, 1);
  assert.equal(again.subjects.length, 3);
});

test('the UNAB medicine plan has 12 semesters and 54 courses', () => {
  const plan = Plans.find(p => p.id === 'medicina-unab');
  assert.equal(plan.kind, 'medicina');
  assert.equal(plan.semesters.length, 12);
  assert.equal(plan.semesters.flat().length, 54);
});

test('the UNAB computer engineering plan has 10 semesters and 48 courses', () => {
  const plan = Plans.find(p => p.id === 'civil-informatica-unab');
  assert.equal(plan.kind, 'tecnologia');
  assert.equal(plan.semesters.length, 10);
  assert.equal(plan.semesters.flat().length, 48);
  assert.ok(plan.semesters[3].includes('Electricidad y Magnetismo'));
});
