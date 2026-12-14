// Paletas de color del visor, elegibles por URL para comparar versiones:
// visor-uikit.html?tema=oculus, ?tema=apple, etc. Sin `?tema` (o con un
// nombre desconocido) queda la ámbar, la del sistema de diseño.
//
// Todas cumplen las normas de DESIGN.md (texto >= 4.5:1 aun sobre una pared
// blanca, borde >= 3:1 sobre un aula oscura, sin blanco puro), verificado en
// test/paletas.test.mjs. Por eso los azules de botón son más oscuros que el
// de cada marca: el original con texto claro encima no llega a 4.5:1.
//
// Este archivo no importa nada (ni three ni uikit) para poder testearlo en Node.

export const TEMA_POR_DEFECTO = 'ambar';

export const PALETAS = Object.freeze({
  ambar: {
    texto: '#e4d7c4',
    acento: '#ffb454',
    textoDetalle: '#ead3b0',
    fondoCartel: '#241a12',
    fondoCartelArriba: '#402a16',
    fondoBoton: '#63310d',
    rayo: '#ffa040',
  },
  // Horizon OS, el sistema actual de los Quest (ex Oculus): grises neutros.
  // Degradé #414141 -> #272727 tal cual el tema oscuro de @pmndrs/uikit-horizon.
  oculus: {
    texto: '#dadada',
    acento: '#c0c0c0',
    textoDetalle: '#d0d0d0',
    fondoCartel: '#272727',
    fondoCartelArriba: '#414141',
    fondoBoton: '#464646',
    rayo: '#dadada',
  },
  // Azul de marca de Meta (#0082fb) sobre su gris azulado (#1c2b33). Es marca,
  // no un sistema de tokens publicado: el de los lentes es `oculus`.
  meta: {
    texto: '#dadada',
    acento: '#0082fb',
    textoDetalle: '#b4d2f0',
    fondoCartel: '#1c2b33',
    fondoCartelArriba: '#263c48',
    fondoBoton: '#00449e',
    rayo: '#0082fb',
  },
  // Apple HIG, modo oscuro: systemBlue (0,145,255) y fondos #1c1c1e/#2c2c2e.
  apple: {
    texto: '#dadada',
    acento: '#0091ff',
    textoDetalle: '#c7c7cc',
    fondoCartel: '#1c1c1e',
    fondoCartelArriba: '#2c2c2e',
    fondoBoton: '#004a96',
    rayo: '#0091ff',
  },
  // Material 3 (Google / Android XR), esquema oscuro base.
  google: {
    texto: '#dcd6df',
    acento: '#d0bcff',
    textoDetalle: '#cac4d0',
    fondoCartel: '#211f26',
    fondoCartelArriba: '#2b2930',
    fondoBoton: '#4f378b',
    rayo: '#d0bcff',
  },
  // Fluent 2 (Microsoft), webDarkTheme.
  microsoft: {
    texto: '#dadada',
    acento: '#479ef5',
    textoDetalle: '#b4d6fa',
    fondoCartel: '#292929',
    fondoCartelArriba: '#333333',
    fondoBoton: '#0e4775',
    rayo: '#479ef5',
  },
});

/**
 * Paleta pedida en la URL.
 * @param {string} busqueda `location.search`, p. ej. "?tema=apple"
 */
export function elegirPaleta(busqueda) {
  const nombre = new URLSearchParams(busqueda).get('tema')?.trim().toLowerCase();
  return Object.hasOwn(PALETAS, nombre ?? '') ? PALETAS[nombre] : PALETAS[TEMA_POR_DEFECTO];
}
