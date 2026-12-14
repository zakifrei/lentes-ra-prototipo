import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  limitarPosicion,
  giroHacia,
  seguirAlrededor,
  LIMITES_ALREDEDOR,
} from '../js/common/arrastre.js';

test('posicion dentro de los limites no cambia', () => {
  const limites = { x: [-1, 1], y: [-1, 1], z: [-2, -0.5] };
  assert.deepEqual(limitarPosicion({ x: 0, y: 0.3, z: -1 }, limites), { x: 0, y: 0.3, z: -1 });
});

test('posicion fuera de los limites se clampa a cada eje', () => {
  const limites = { x: [-1, 1], y: [-1, 1], z: [-2, -0.5] };
  assert.deepEqual(limitarPosicion({ x: 5, y: -5, z: 10 }, limites), { x: 1, y: -1, z: -0.5 });
});

const CABEZA = { x: 0, y: 1.6, z: 0 };
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('arrastre libre: sin mover el rayo, el objeto no salta ni gira', () => {
  const punto = { x: 0.5, y: 1.2, z: -2 };
  const agarre = { desfase: { x: -0.5, y: -0.1, z: 0 }, giro: 0, giroPunto: giroHacia(punto, CABEZA) };
  const { posicion, giro } = seguirAlrededor(punto, CABEZA, agarre);
  cerca(posicion.x, 0);
  cerca(posicion.y, 1.1);
  cerca(posicion.z, -2);
  cerca(giro, 0);
});

test('arrastre libre: se puede llevar al costado y queda mirando a la persona', () => {
  const inicial = { x: 0, y: 1.2, z: -2 };
  const agarre = { desfase: { x: 0, y: 0, z: 0 }, giro: 0, giroPunto: giroHacia(inicial, CABEZA) };
  const derecha = seguirAlrededor({ x: 2, y: 1.2, z: 0 }, CABEZA, agarre);
  cerca(derecha.posicion.x, 2);
  cerca(derecha.posicion.z, 0);
  // Su frente (+Z local, girado en Y) apunta hacia la persona: -X.
  cerca(Math.sin(derecha.giro), -1);
});

test('arrastre libre: el punto agarrado queda bajo el rayo aunque sea una punta', () => {
  const inicial = { x: 0.9, y: 1.2, z: -2 };
  const agarre = { desfase: { x: -0.9, y: 0, z: 0 }, giro: 0, giroPunto: giroHacia(inicial, CABEZA) };
  const rayo = { x: 1.8, y: 1.2, z: -1.2 };
  const { posicion, giro } = seguirAlrededor(rayo, CABEZA, agarre);
  // El punto tocado está en (0.9, 0, 0) local.
  cerca(posicion.x + 0.9 * Math.cos(giro), rayo.x);
  cerca(posicion.z - 0.9 * Math.sin(giro), rayo.z);
});

test('arrastre libre: respeta distancia y altura, con tope en todas las direcciones', () => {
  const inicial = { x: 0, y: 1.2, z: -2 };
  const agarre = { desfase: { x: 0, y: 0, z: 0 }, giro: 0, giroPunto: giroHacia(inicial, CABEZA) };
  const lejos = seguirAlrededor({ x: 9, y: 9, z: 9 }, CABEZA, agarre).posicion;
  cerca(Math.hypot(lejos.x, lejos.z), LIMITES_ALREDEDOR.distancia[1]);
  cerca(lejos.y, LIMITES_ALREDEDOR.altura[1]);
  const encima = seguirAlrededor({ x: 0.1, y: -3, z: 0 }, CABEZA, agarre).posicion;
  cerca(Math.hypot(encima.x, encima.z), LIMITES_ALREDEDOR.distancia[0]);
  cerca(encima.y, LIMITES_ALREDEDOR.altura[0]);
});
