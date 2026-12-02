const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../js/store.js');
const Canvas = require('../js/canvas.js');

const NOW = Date.parse('2026-12-01T12:00:00Z');
const raw = {
  syncedAt: '2026-12-01T10:00:00Z', baseUrl: 'https://canvas.unab.cl',
  courses: [{ id: 10, name: 'Química General' }, { id: 11, name: 'Cálculo I' }, { id: 'x', name: 'bad' }],
  tasks: [
    { courseId: 10, title: 'Informe', due: '2026-12-03T23:59:00Z', url: 'https://canvas.unab.cl/courses/10/assignments/1' },
    { courseId: 10, title: 'Phishing', due: '2026-12-02T23:59:00Z', url: 'https://evil.example/x' },
    { courseId: 11, title: 'Control', due: '2026-12-02T23:59:00Z', url: 'https://canvas.unab.cl/courses/11/quizzes/2' },
  ],
};

test('validate drops malformed courses and task links to other sites', () => {
  const data = Canvas.validate(raw);
  assert.deepEqual(data.courses.map(c => c.id), [10, 11]);
  assert.deepEqual(data.tasks.map(t => t.title), ['Informe', 'Control']);
  assert.equal(Canvas.validate({ ...raw, baseUrl: 'http://canvas.unab.cl' }), null);
});

test('mergeCourses links a subject with the same name instead of duplicating it', () => {
  const [base] = Store.addSubject(Store.emptyState(), 'quimica general');
  const [state, created] = Canvas.mergeCourses(base, Canvas.validate(raw).courses);
  assert.equal(created, 1);
  assert.equal(state.subjects.length, 2);
  assert.equal(state.subjects[0].canvasId, 10);
  const [again, createdAgain] = Canvas.mergeCourses(state, Canvas.validate(raw).courses);
  assert.equal(createdAgain, 0);
  assert.equal(again.subjects.length, 2);
});

test('canvasId survives a backup round trip', () => {
  const [state] = Canvas.mergeCourses(Store.emptyState(), [{ id: 10, name: 'Química' }]);
  assert.equal(Store.validate(JSON.parse(JSON.stringify(state))).subjects[0].canvasId, 10);
});

test('upcomingTasks hides done and far away tasks and sorts by due date', () => {
  const tasks = [
    { title: 'later', due: '2026-12-10T00:00:00Z', done: false },
    { title: 'soon', due: '2026-12-02T00:00:00Z', done: false },
    { title: 'done', due: '2026-12-02T00:00:00Z', done: true },
    { title: 'old', due: '2026-10-01T00:00:00Z', done: false },
    { title: 'undated', due: null, done: false },
  ];
  assert.deepEqual(Canvas.upcomingTasks(tasks, NOW).map(t => t.title), ['soon', 'later', 'undated']);
});

const material = (over = {}) => ({ id: 1, courseId: 10, module: 'Unidad 1', title: 'Guía 1.pdf', type: 'pdf', url: 'https://canvas.unab.cl/courses/10/modules/items/1', ...over });

test('validate keeps course material only with a known type and a link to the same Canvas site', () => {
  const data = Canvas.validate({ ...raw, materials: [
    material(), material({ id: 2, url: 'https://evil.example/x' }), material({ id: 3, type: 'exe' }), material({ id: 4, title: '' }),
    material({ id: 5, type: 'page', title: 'Bienvenida', isNew: true }),
  ] });
  assert.deepEqual(data.materials.map(m => m.id), [1, 5]);
  assert.equal(data.materials[1].isNew, true);
  assert.equal(data.materials[0].isNew, false);
  assert.deepEqual(Canvas.validate(raw).materials, []);
});

test('materialByModule groups a course material by module in Canvas order', () => {
  const list = [material(), material({ id: 2, courseId: 11 }), material({ id: 3, module: 'Unidad 2' }), material({ id: 4 })];
  const groups = Canvas.materialByModule(list, 10);
  assert.deepEqual(groups.map(g => [g.module, g.items.map(i => i.id)]), [['Unidad 1', [1, 4]], ['Unidad 2', [3]]]);
  assert.deepEqual(Canvas.materialByModule(list, 99), []);
});
