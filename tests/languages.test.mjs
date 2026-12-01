import assert from 'node:assert/strict';
import test from 'node:test';
import * as zh from '../dist/simulation.js';
import * as en from '../dist/simulation.en.js';
import {hatchStatus} from '../dist/hud.en.js';

test('both languages can resume the same tank and active egg', () => {
  const tank = zh.initialState();
  tank.egg = {species: 'cardinal', started: Date.now() - 30000};
  const restored = en.loadState(JSON.stringify(tank));
  assert.deepEqual(restored, tank);
  assert.deepEqual(zh.loadState(JSON.stringify(restored)), tank);
  assert.deepEqual(en.SPECIES.map(s => s.id), zh.SPECIES.map(s => s.id));
  assert.equal(hatchStatus(restored.egg, tank.egg.started + 30000).species.name, 'Cardinal tetra');
  assert.equal(hatchStatus(restored.egg, tank.egg.started + 30000).percent, 50);
});
