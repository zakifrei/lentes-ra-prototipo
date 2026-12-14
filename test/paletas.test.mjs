import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETAS, elegirPaleta } from '../js/visor-uikit/ui-kit/paletas.js';

const OPACIDAD_FONDO = 0.88; // misma que tema-uikit.js (no importable en Node)

const canales = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminancia = (rgb) =>
  rgb
    .map((c) => c / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((suma, c, i) => suma + c * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const sobreParedBlanca = (hex) =>
  canales(hex).map((c) => c * OPACIDAD_FONDO + 255 * (1 - OPACIDAD_FONDO));

test('elegirPaleta lee ?tema= y cae en ámbar si falta o no existe', () => {
  assert.equal(elegirPaleta('?tema=apple'), PALETAS.apple);
  assert.equal(elegirPaleta('?tema=Meta'), PALETAS.meta);
  for (const busqueda of ['', '?tema=', '?tema=nada', '?tema=constructor']) {
    assert.equal(elegirPaleta(busqueda), PALETAS.ambar);
  }
});

for (const [nombre, p] of Object.entries(PALETAS)) {
  test(`paleta ${nombre}: mismos campos y contraste según DESIGN.md`, () => {
    assert.deepEqual(Object.keys(p), Object.keys(PALETAS.ambar));
    for (const fondo of ['fondoCartel', 'fondoCartelArriba', 'fondoBoton']) {
      for (const texto of ['texto', 'textoDetalle']) {
        if (fondo === 'fondoBoton' && texto === 'textoDetalle') continue; // no se usa ahí
        const valor = contraste(canales(p[texto]), sobreParedBlanca(p[fondo]));
        assert.ok(valor >= 4.5, `${texto} sobre ${fondo}: ${valor.toFixed(2)}`);
      }
    }
    assert.ok(contraste(canales(p.acento), [0, 0, 0]) >= 3, 'borde sobre aula oscura');
    assert.ok(contraste(canales(p.texto), canales('#aa0a1e')) >= 4.5, 'texto sobre destructivo');
    assert.ok(luminancia(canales(p.texto)) <= luminancia(canales('#dadada')) + 0.005, 'texto muy claro');
  });
}
