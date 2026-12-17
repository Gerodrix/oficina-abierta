import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, transition } from './web/simulation.js';

const run = (...actions) => actions.reduce(transition, initial());

test('No hay intentos sin aprobación', () => {
  assert.deepEqual(run('receipt','missing'), initial());
});
test('Cambiar el CV invalida el permiso y exige revisar la nueva versión', () => {
  assert.deepEqual(run('approve','edit','receipt'), {
    version: 2, approved: null, status: 'changed', attempts: 0
  });
  assert.equal(run('approve','edit','approve','receipt').status, 'confirmed');
});
test('Un resultado incierto no se reintenta automáticamente', () => {
  const pending = run('approve','missing');
  assert.equal(pending.status, 'review');
  assert.equal(pending.attempts, 1);
  assert.deepEqual(run('approve','missing','approve','receipt'), pending);
});
test('Una confirmación no se puede enviar dos veces', () => {
  const done = run('approve','receipt','approve','receipt');
  assert.equal(done.status, 'confirmed');
  assert.equal(done.attempts, 1);
});
