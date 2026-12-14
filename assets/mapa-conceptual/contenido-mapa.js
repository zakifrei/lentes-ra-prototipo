/**
 * Contenido del mapa conceptual: causas, hitos y consecuencias de la caída
 * del Imperio romano de Occidente. Información histórica general y
 * creíble, mismo nivel de rigor que el guion de subtítulos (ver
 * js/common/subtitulos-guion.js) -- la prueba de usabilidad es sobre la
 * interfaz, no sobre el contenido histórico.
 *
 * Vive en assets/ (no en js/common/) porque es contenido editorial
 * específico de esta pantalla, no un módulo de lógica compartida. Aun así
 * es un módulo puro: no toca DOM, Three.js ni WebXR -- sólo datos.
 *
 * @type {{titulo: string, lineas: string[]}[]}
 */
export const MAPA_CONCEPTUAL = Object.freeze([
  {
    titulo: 'Causas',
    lineas: Object.freeze([
      'Crisis económica y devaluación de la moneda',
      'Presión de pueblos germánicos en las fronteras',
      'Luchas internas por el poder imperial',
    ]),
  },
  {
    titulo: 'Hitos',
    lineas: Object.freeze([
      '395: división en Oriente y Occidente',
      '410: saqueo de Roma por los visigodos',
      '476: cae el último emperador de Occidente',
    ]),
  },
  {
    titulo: 'Consecuencias',
    lineas: Object.freeze([
      'Fin del Imperio romano de Occidente',
      'Nuevos reinos germánicos en Europa',
      'Bizancio (Oriente) sigue en pie',
    ]),
  },
]);

/**
 * El mismo contenido como red: conceptos unidos por palabras de enlace, que
 * se leen "origen -> enlace -> destino" ("La crisis económica debilita al
 * ejército romano"). Lo usa visor-uikit; `MAPA_CONCEPTUAL` (columnas) sigue
 * siendo el del visor viejo.
 *
 * `columna` (-1, 0, 1) y `fila` (0 = arriba) son lugares en la grilla del
 * mapa, no metros: el tamaño físico lo decide pantalla-mapa.js.
 */
export const RED_CONCEPTUAL = Object.freeze({
  nodos: Object.freeze([
    { id: 'crisis', texto: 'Crisis económica', columna: -1, fila: 0 },
    { id: 'luchas', texto: 'Luchas por el poder', columna: 0, fila: 0 },
    { id: 'pueblos', texto: 'Pueblos germánicos', columna: 1, fila: 0 },
    { id: 'ejercito', texto: 'Ejército romano', columna: -1, fila: 1 },
    { id: 'division', anio: '395', texto: 'División del Imperio', columna: 0, fila: 1 },
    { id: 'saqueo', anio: '410', texto: 'Saqueo de Roma', columna: 1, fila: 1 },
    { id: 'caida', anio: '476', texto: 'Caída de Occidente', columna: 0, fila: 2, central: true },
    { id: 'bizancio', texto: 'Oriente: Bizancio', columna: -1, fila: 3 },
    { id: 'romulo', texto: 'Rómulo Augusto,\núltimo emperador', columna: 0, fila: 3 },
    { id: 'reinos', texto: 'Reinos germánicos', columna: 1, fila: 3 },
  ]),
  enlaces: Object.freeze([
    { desde: 'crisis', hasta: 'ejercito', texto: 'debilita al' },
    { desde: 'luchas', hasta: 'ejercito', texto: 'desgastan al' },
    { desde: 'luchas', hasta: 'division', texto: 'preceden a la' },
    { desde: 'pueblos', hasta: 'saqueo', texto: 'llegan al' },
    { desde: 'ejercito', hasta: 'caida', texto: 'no evita la' },
    { desde: 'division', hasta: 'caida', texto: 'precede a la' },
    { desde: 'saqueo', hasta: 'caida', texto: 'acelera la' },
    { desde: 'caida', hasta: 'bizancio', texto: 'no alcanza a' },
    { desde: 'caida', hasta: 'romulo', texto: 'destrona a' },
    { desde: 'caida', hasta: 'reinos', texto: 'abre paso a' },
  ]),
});
