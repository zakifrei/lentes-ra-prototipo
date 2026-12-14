import test from 'node:test';
import assert from 'node:assert/strict';
import { RED_CONCEPTUAL } from '../assets/mapa-conceptual/contenido-mapa.js';

const { nodos, enlaces } = RED_CONCEPTUAL;

test('los nodos no repiten id ni lugar', () => {
  assert.equal(new Set(nodos.map((n) => n.id)).size, nodos.length);
  assert.equal(new Set(nodos.map((n) => `${n.columna},${n.fila}`)).size, nodos.length);
});

test('cada enlace une dos nodos que existen y lleva palabra de enlace', () => {
  const ids = new Set(nodos.map((n) => n.id));
  for (const { desde, hasta, texto } of enlaces) {
    assert.ok(ids.has(desde) && ids.has(hasta) && desde !== hasta, `${desde} -> ${hasta}`);
    assert.ok(texto.length > 0);
  }
});

test('es una sola red: no quedan nodos sueltos', () => {
  const alcanzados = new Set([nodos[0].id]);
  for (let i = 0; i < nodos.length; i += 1) {
    for (const { desde, hasta } of enlaces) {
      if (alcanzados.has(desde) || alcanzados.has(hasta)) alcanzados.add(desde).add(hasta);
    }
  }
  assert.equal(alcanzados.size, nodos.length);
});
