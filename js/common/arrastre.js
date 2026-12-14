/**
 * Limita una posición a los rangos permitidos de cada eje.
 * Función pura: no muta la posición de entrada.
 * @param {{x:number,y:number,z:number}} posicion
 * @param {{x:[number,number],y:[number,number],z:[number,number]}} limites
 * @returns {{x:number,y:number,z:number}}
 */
export function limitarPosicion(posicion, limites) {
  return {
    x: Math.min(Math.max(posicion.x, limites.x[0]), limites.x[1]),
    y: Math.min(Math.max(posicion.y, limites.y[0]), limites.y[1]),
    z: Math.min(Math.max(posicion.z, limites.z[0]), limites.z[1]),
  };
}

/**
 * Límites del arrastre libre: en vez de una caja fija adelante, un anillo
 * alrededor de la persona. No hay tope hacia los costados; sólo se evita que
 * un panel se meta en la cara, se pierda a lo lejos o termine en el piso o el
 * techo. En metros; `altura` es desde el piso.
 */
export const LIMITES_ALREDEDOR = Object.freeze({ distancia: [0.8, 3.5], altura: [0.3, 2.4] });

/** Giro (radianes, eje Y) con el que algo en `punto` mira de frente a `observador`. */
export function giroHacia(punto, observador) {
  return Math.atan2(observador.x - punto.x, observador.z - punto.z);
}

/**
 * Arrastre libre: lleva el punto agarrado a `punto` y gira el objeto lo mismo
 * que ese punto giró alrededor de la persona, así el panel la sigue mirando y
 * el lugar agarrado queda siempre bajo el rayo. Función pura.
 * @param {{x:number,y:number,z:number}} punto a dónde apunta ahora el rayo
 * @param {{x:number,y:number,z:number}} observador posición de la cabeza
 * @param {{desfase:{x:number,y:number,z:number}, giro:number, giroPunto:number}} agarre
 *   al agarrar: posición del objeto respecto del punto tocado, giro del objeto
 *   y `giroHacia` del punto tocado
 * @returns {{posicion:{x:number,y:number,z:number}, giro:number}}
 */
export function seguirAlrededor(punto, observador, agarre, limites = LIMITES_ALREDEDOR) {
  const delta = giroHacia(punto, observador) - agarre.giroPunto;
  const cos = Math.cos(delta);
  const sen = Math.sin(delta);
  const { desfase } = agarre;

  const dx = punto.x + desfase.x * cos + desfase.z * sen - observador.x;
  const dz = punto.z - desfase.x * sen + desfase.z * cos - observador.z;
  const distancia = Math.hypot(dx, dz) || 1e-6;
  const [minima, maxima] = limites.distancia;
  const factor = Math.min(Math.max(distancia, minima), maxima) / distancia;
  const [piso, techo] = limites.altura;

  return {
    posicion: {
      x: observador.x + dx * factor,
      y: Math.min(Math.max(punto.y + desfase.y, piso), techo),
      z: observador.z + dz * factor,
    },
    giro: agarre.giro + delta,
  };
}
