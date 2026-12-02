const test = require('node:test');
const assert = require('node:assert/strict');
const { toMaterials, keepPrevious } = require('../tools/sync-canvas.js');

const BASE = 'https://canvas.unab.cl';
const item = (id, type, title, extra = {}) => ({ id, type, title, html_url: `${BASE}/courses/10/modules/items/${id}`, ...extra });
const modules = [
  { name: 'Unidad 1', items: [item(1, 'File', 'Guía 1.PDF'), item(2, 'SubHeader', 'Lecturas'), item(3, 'Page', 'Bienvenida'), item(4, 'File', 'Clase 2.pptx')] },
  { name: 'Unidad 2', items: [item(5, 'ExternalUrl', 'Video clase', { external_url: 'https://www.youtube.com/watch?v=x' }), item(6, 'Assignment', 'Informe'), item(7, 'File', 'datos.xlsx'), { id: 8, type: 'File', title: 'sin link' }] },
];

test('toMaterials turns module items into typed links and skips headers and items without a link', () => {
  const list = toMaterials(10, modules, null);
  assert.deepEqual(list.map(m => [m.id, m.module, m.type]), [
    [1, 'Unidad 1', 'pdf'], [3, 'Unidad 1', 'page'], [4, 'Unidad 1', 'slides'], [5, 'Unidad 2', 'video'], [6, 'Unidad 2', 'task'], [7, 'Unidad 2', 'sheet'],
  ]);
  assert.equal(list[0].url, `${BASE}/courses/10/modules/items/1`);
  assert.ok(list.every(m => m.courseId === 10 && m.isNew === false));
});

test('toMaterials marks as new only what was not there in the last sync', () => {
  const list = toMaterials(10, modules, new Set([1, 3, 4, 5, 6]));
  assert.deepEqual(list.filter(m => m.isNew).map(m => m.id), [7]);
});

test('a file whose title lost its extension takes its type from the real file name Canvas gives', () => {
  const mods = [{ name: 'U1', items: [
    item(1, 'File', 'Reglamento estudiantes', { content_details: { display_name: 'Reglamento-de-alumno.pdf' } }),
    item(2, 'File', 'Clase 3', { content_details: { display_name: 'clase3.PPTX' } }),
    item(3, 'File', 'Raro', { content_details: {} }),
  ] }];
  assert.deepEqual(toMaterials(10, mods, null).map(m => m.type), ['pdf', 'slides', 'file']);
});

test('keepPrevious keeps the last sync material of a course Canvas could not answer for', () => {
  const previous = [{ id: 1, courseId: 10, title: 'a' }, { id: 2, courseId: 11, title: 'b' }, { id: 3, courseId: 10, title: 'c' }];
  assert.deepEqual(keepPrevious(previous, 10).map(m => m.id), [1, 3]);
  assert.ok(keepPrevious(previous, 10).every(m => m.isNew === false));
  assert.deepEqual(keepPrevious([], 10), []);
});
