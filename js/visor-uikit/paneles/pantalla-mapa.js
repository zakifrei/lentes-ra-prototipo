// Pantalla de mapa conceptual: una red de conceptos unidos por flechas con
// palabras de enlace (contenido en assets/mapa-conceptual/contenido-mapa.js).
// Se puede mover entero, agarrándolo de cualquier parte.
//
// Los nodos flotan sueltos, sin un panel de fondo: entre ellos se sigue
// viendo la clase. Nodos y palabras de enlace son hijos de UN solo root de
// uikit (posición absoluta), no un root por nodo, para que la librería los
// dibuje agrupados. Las flechas son geometría propia de Three.js: uikit no
// tiene líneas en diagonal.

import * as THREE from '../../../vendor/three/three.module.js';
import { Container, Text } from '@pmndrs/uikit';
import {
  COLOR_TEXTO,
  COLOR_AMBAR,
  COLOR_AMBAR_TEXTO,
  COLOR_FONDO_CARTEL,
  GROSOR_BORDE,
  TIPO_DP,
  fuenteDesdeDp,
} from '../ui-kit/tema-uikit.js';
import { habilitarArrastre } from '../../visor/interaccion.js';
import { RED_CONCEPTUAL } from '../../../assets/mapa-conceptual/contenido-mapa.js';

// Todo en metros. Mismo ancho total (~2 m) y profundidad que las 3 columnas
// de antes; el borde de arriba queda por debajo de los ojos (1.6 m).
const ANCHO_MAPA = 2;
const ALTO_MAPA = 1.1;
const POSICION = { x: 0, y: 1.03, z: -1.8 };
const SEPARACION_COLUMNAS = 0.75;
const SEPARACION_FILAS = 0.31;
const Y_PRIMERA_FILA = 0.465; // respecto del centro del mapa

const NODO = { ancho: 0.5, alto: 0.135 };
const NODO_CENTRAL = { ancho: 0.58, alto: 0.165 };
const ALTO_ENLACE = 0.048;

const GROSOR_LINEA = 0.006;
const LARGO_PUNTA = 0.028;
const ANCHO_PUNTA = 0.026;
const Z_LINEAS = -0.004; // apenas detrás de los nodos
// Contorno oscuro de las flechas: sin él, un acento claro (el gris de
// `?tema=oculus`) se pierde contra una pared clara.
const GROSOR_CONTORNO = 0.004;
const Z_CONTORNO = -0.008;

const PIXELES = 1024; // resolución de referencia, ver panel-uikit.js
const PIXELES_POR_METRO = PIXELES / ANCHO_MAPA;
const px = (metros) => metros * PIXELES_POR_METRO;
const fuente = (dp) => fuenteDesdeDp(dp, ANCHO_MAPA);
// GROSOR_BORDE está calibrado para un panel de ~0.8 m de ancho.
const BORDE_NODO = GROSOR_BORDE * (0.8 / ANCHO_MAPA);
// Esquina apenas redondeada: se lee como nodo, sin parecer un botón (cápsula).
const RADIO_NODO = px(0.028);

const tamanoDe = (nodo) => (nodo.central ? NODO_CENTRAL : NODO);
const centroDe = (nodo) =>
  new THREE.Vector2(
    nodo.columna * SEPARACION_COLUMNAS,
    Y_PRIMERA_FILA - nodo.fila * SEPARACION_FILAS
  );

/** Propiedades para ubicar una caja por su centro (x, y en metros). */
function cajaCentrada(centro, ancho, alto) {
  return {
    positionType: 'absolute',
    positionLeft: px(ANCHO_MAPA / 2 + centro.x - ancho / 2),
    positionTop: px(ALTO_MAPA / 2 - centro.y - alto / 2),
    width: px(ancho),
    height: px(alto),
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  };
}

function crearNodo(nodo) {
  const { ancho, alto } = tamanoDe(nodo);
  const caja = new Container({
    ...cajaCentrada(centroDe(nodo), ancho, alto),
    paddingX: px(0.01),
    backgroundColor: COLOR_FONDO_CARTEL,
    borderColor: COLOR_AMBAR,
    borderWidth: nodo.central ? BORDE_NODO * 2 : BORDE_NODO,
    borderRadius: RADIO_NODO,
  });
  if (nodo.anio) {
    caja.add(
      new Text({
        text: nodo.anio,
        color: COLOR_AMBAR_TEXTO,
        fontSize: fuente(nodo.central ? TIPO_DP.titulo2 : TIPO_DP.cuerpo1),
        fontWeight: 'bold',
      })
    );
  }
  caja.add(
    new Text({
      text: nodo.texto,
      color: COLOR_TEXTO,
      fontSize: fuente(nodo.central ? TIPO_DP.titulo2 : TIPO_DP.cuerpo1),
      fontWeight: nodo.central ? 'bold' : 'normal',
      whiteSpace: 'pre-line', // respeta los \n del contenido
    })
  );
  return caja;
}

/** Punto donde la recta que sale del centro de un nodo cruza su borde. */
function puntoEnBorde(nodo, direccion) {
  const { ancho, alto } = tamanoDe(nodo);
  const distancia = Math.min(
    ancho / 2 / Math.max(Math.abs(direccion.x), 1e-6),
    alto / 2 / Math.max(Math.abs(direccion.y), 1e-6)
  );
  return centroDe(nodo).addScaledVector(direccion, distancia);
}

function calcularTramo(desde, hasta) {
  const direccion = centroDe(hasta).sub(centroDe(desde)).normalize();
  return {
    direccion,
    inicio: puntoEnBorde(desde, direccion),
    fin: puntoEnBorde(hasta, direccion.clone().negate()),
  };
}

function crearPalabraDeEnlace(texto, { inicio, fin }) {
  const tamano = fuente(TIPO_DP.cuerpo2);
  // Ancho estimado (Inter: ~0.52 em por letra) más un poco de aire.
  const ancho = (texto.length * tamano * 0.52) / PIXELES_POR_METRO + 0.024;
  const caja = new Container({
    ...cajaCentrada(inicio.clone().lerp(fin, 0.5), ancho, ALTO_ENLACE),
    backgroundColor: COLOR_FONDO_CARTEL,
    borderRadius: px(0.012),
  });
  caja.add(new Text({ text: texto, color: COLOR_AMBAR_TEXTO, fontSize: tamano, whiteSpace: 'pre' }));
  return caja;
}

/**
 * Todas las flechas en una sola geometría (un único draw call). `margen`
 * las engorda parejo hacia afuera, para dibujar su contorno.
 */
function crearFlechas(tramos, { color, z, margen = 0, nombre }) {
  const vertices = [];
  const agregar = (...puntos) => puntos.forEach((p) => vertices.push(p.x, p.y, 0));
  tramos.forEach(({ inicio, fin, direccion }) => {
    const normal = new THREE.Vector2(-direccion.y, direccion.x);
    const en = (punto, lado) => punto.clone().addScaledVector(normal, lado);
    const base = fin.clone().addScaledVector(direccion, -LARGO_PUNTA);
    const g = GROSOR_LINEA / 2 + margen;
    const atras = base.clone().addScaledVector(direccion, -margen);
    const punta = fin.clone().addScaledVector(direccion, margen * 2);
    const ala = ANCHO_PUNTA / 2 + margen * 1.6;
    agregar(en(inicio, -g), en(base, -g), en(base, g));
    agregar(en(inicio, -g), en(base, g), en(inicio, g));
    agregar(en(atras, -ala), punta, en(atras, ala));
  });
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const flechas = new THREE.Mesh(
    geometria,
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
  );
  flechas.name = nombre;
  flechas.position.z = z;
  return flechas;
}

/**
 * Crea la pantalla de mapa conceptual.
 * @param {THREE.WebGLRenderer} renderer
 * @returns {THREE.Object3D} grupo con `actualizarUikit(deltaMs)` y
 *   `alReiniciarTodo()`
 */
export function crearPantallaMapa(renderer) {
  const grupo = new THREE.Group();
  grupo.name = 'pantalla-mapa';

  // Subgrupo: main.js anima la escala del grupo de afuera.
  const mapa = new THREE.Group();
  mapa.position.set(POSICION.x, POSICION.y, POSICION.z);
  grupo.add(mapa);

  const raiz = new Container({
    pixelSize: 1 / PIXELES_POR_METRO,
    width: PIXELES,
    height: px(ALTO_MAPA),
  });
  raiz.name = 'pantalla-mapa-red';

  const nodoPorId = new Map(RED_CONCEPTUAL.nodos.map((nodo) => [nodo.id, nodo]));
  const tramos = RED_CONCEPTUAL.enlaces.map(({ desde, hasta }) =>
    calcularTramo(nodoPorId.get(desde), nodoPorId.get(hasta))
  );

  RED_CONCEPTUAL.enlaces.forEach(({ texto }, i) => raiz.add(crearPalabraDeEnlace(texto, tramos[i])));
  RED_CONCEPTUAL.nodos.forEach((nodo) => raiz.add(crearNodo(nodo)));
  mapa.add(
    crearFlechas(tramos, {
      // Sin el alfa (#rrggbbaa): THREE.Color sólo entiende #rrggbb.
      color: COLOR_FONDO_CARTEL.slice(0, 7),
      z: Z_CONTORNO,
      margen: GROSOR_CONTORNO,
      nombre: 'pantalla-mapa-contorno-flechas',
    }),
    crearFlechas(tramos, { color: COLOR_AMBAR, z: Z_LINEAS, nombre: 'pantalla-mapa-flechas' }),
    raiz
  );

  // Blanco invisible del tamaño del mapa: permite agarrarlo también del aire
  // entre nodos, no sólo acertándole a uno. Con `material.visible = false` no
  // se dibuja, pero el raycasting lo sigue encontrando.
  const zonaDeAgarre = new THREE.Mesh(
    new THREE.PlaneGeometry(ANCHO_MAPA, ALTO_MAPA),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
  );
  zonaDeAgarre.name = 'pantalla-mapa-zona-de-agarre';
  mapa.add(zonaDeAgarre);
  habilitarArrastre(renderer, zonaDeAgarre, mapa);

  grupo.alReiniciarTodo = function alReiniciarTodoPantallaMapa() {
    mapa.position.set(POSICION.x, POSICION.y, POSICION.z);
    mapa.rotation.y = 0;
  };

  grupo.actualizarUikit = (deltaMs) => raiz.update(deltaMs);
  return grupo;
}
