const test = require('node:test');
const assert = require('node:assert/strict');
const {EDGES, EDGE_CRITERIA, FACES, FACE_CRITERION, render} = require('../src/assets/tesseract');

test('o tesseract tem 32 arestas e 24 faces, 6 por critério', () => {
  assert.equal(EDGES.length, 32);
  assert.equal(FACES.length, 24);
  assert.equal(FACE_CRITERION.length, 24);
  [0, 1, 2, 3].forEach((criterion) => {
    assert.equal(FACE_CRITERION.filter((item) => item === criterion).length, 6);
  });
});

test('toda aresta acende com ao menos um critério', () => {
  assert.ok(EDGE_CRITERIA.every((criteria) => criteria.length > 0));
});

test('o SVG gerado no build é decorativo e só o animado recebe o gancho do script', () => {
  assert.match(render(2), /data-active="2"/);
  assert.match(render(2), /aria-hidden="true"/);
  assert.doesNotMatch(render(2), /data-tesseract/);
  assert.match(render('all', true), /data-tesseract/);
});
