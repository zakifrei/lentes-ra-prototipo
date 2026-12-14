/**
 * Resumen rápido de la clase (Tarea 14): texto corto que se muestra en la
 * pantalla de "resumen" a la que se llega desde "Ver un resumen rápido"
 * (pantalla-vuelta.js). Coherente con el contenido real de
 * `GUION_SUBTITULOS` (js/common/subtitulos-guion.js) -- mismas fechas y
 * nombres (395, 410/Alarico/visigodos, 476/Rómulo Augusto, Bizancio) -- para
 * que un participante que ya vio los subtítulos no encuentre ninguna
 * contradicción acá.
 *
 * Módulo puro: no toca DOM, Three.js ni WebXR.
 */

/** @type {string} */
export const RESUMEN_CLASE =
  'En el siglo III, el Imperio romano empezó a mostrar grietas internas por ' +
  'las luchas de poder y una crisis económica profunda. A la vez, distintos ' +
  'pueblos de más allá del Rin y el Danubio presionaban cada vez más las ' +
  'fronteras, mientras Roma perdía la capacidad de sostener sus ejércitos. ' +
  'En el año 395 el imperio quedó dividido en Oriente y Occidente, y en el ' +
  '410 los visigodos de Alarico llegaron a saquear la ciudad de Roma. ' +
  'Reinos germánicos se asentaron dentro del territorio romano hasta que, ' +
  'en el 476, Rómulo Augusto, el último emperador de Occidente, fue ' +
  'depuesto. El Imperio romano de Oriente, en cambio, siguió en pie: nació ' +
  'lo que hoy conocemos como Bizancio.';

/**
 * El mismo resumen en ítems cortos, en orden cronológico: se lee de un
 * vistazo. Lo usa visor-uikit; el párrafo de arriba sigue siendo el del
 * visor viejo.
 * @type {ReadonlyArray<{momento: string, texto: string}>}
 */
export const RESUMEN_ITEMS = Object.freeze([
  { momento: 'Siglo III', texto: 'Crisis económica y luchas por el poder' },
  { momento: 'Fronteras', texto: 'Presionan los pueblos germánicos' },
  { momento: '395', texto: 'El Imperio se divide: Oriente y Occidente' },
  { momento: '410', texto: 'Los visigodos de Alarico saquean Roma' },
  { momento: '476', texto: 'Cae Rómulo Augusto: fin de Occidente' },
  { momento: 'Después', texto: 'Oriente sigue en pie: es Bizancio' },
]);
