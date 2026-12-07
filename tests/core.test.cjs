const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

test('movement normalization keeps diagonal speed equal to straight speed', () => {
  const n = C.normalize(1, 1);
  assert.ok(Math.abs(Math.hypot(n.x, n.y) - 1) < 1e-10);
  assert.deepEqual(C.normalize(0, 0), { x: 0, y: 0 });
});

test('XP levels change at the exact evolution thresholds', () => {
  assert.equal(C.levelFromXp(179), 4);
  assert.equal(C.levelFromXp(180), 5);
  assert.equal(C.levelFromXp(599), 11);
  assert.equal(C.levelFromXp(600), 12);
  assert.equal(C.levelFromXp(99999), 12);
});

test('evolution unlocks only the matching form', () => {
  assert.equal(C.evolutionForLevel(4).id, 'baby');
  assert.equal(C.evolutionForLevel(5).id, 'forest');
  assert.equal(C.evolutionForLevel(11).id, 'forest');
  assert.equal(C.evolutionForLevel(12).id, 'fire');
});

test('circle collision includes tangency and rejects separated circles', () => {
  assert.equal(C.circleHit({ x: 0, y: 0, r: 5 }, { x: 10, y: 0, r: 5 }), true);
  assert.equal(C.circleHit({ x: 0, y: 0, r: 4 }, { x: 9, y: 0, r: 4 }), false);
});

test('save parser validates malformed and old save data safely', () => {
  assert.deepEqual(C.parseSave('{broken'), C.makeSave());
  assert.equal(C.parseSave({ version: 1, bestScore: 42 }).bestScore, 42);
  assert.equal(C.parseSave({ version: 1, bestScore: -9 }).bestScore, 0);
  assert.equal(C.parseSave({ version: 99, bestScore: 23 }).version, 1);
});

test('local progression keeps only the supported evolution forms', () => {
  const value = C.parseSave({ version: 1, unlockedForms: ['fire', 'fire', 'hacked', 'forest'] });
  assert.deepEqual(value.unlockedForms, ['baby', 'fire', 'forest']);
});
