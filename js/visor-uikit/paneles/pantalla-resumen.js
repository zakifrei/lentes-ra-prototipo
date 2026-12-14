// Pantalla de "resumen rápido": título + ítems cortos en orden cronológico
// (`RESUMEN_ITEMS`, js/common/resumen-clase.js) y un botón "Volver a la
// clase". Era un párrafo corrido de ~770 caracteres; pasó a ítems a pedido
// del dueño del proyecto, para leerse de un vistazo al volver de la pausa.

import * as THREE from '../../../vendor/three/three.module.js';
import { Container, Text } from '@pmndrs/uikit';
import { crearContenedorUikit, crearPanelUikit } from '../ui-kit/panel-uikit.js';
import { COLOR_TEXTO, COLOR_AMBAR_TEXTO, TIPO_DP, fuenteDesdeDp } from '../ui-kit/tema-uikit.js';
import { RESUMEN_ITEMS } from '../../common/resumen-clase.js';
import { enEventoSeleccion, habilitarArrastre } from '../../visor/interaccion.js';

const ANCHO_PANEL_MENSAJE = 1.3;
const ALTO_PANEL_MENSAJE = 0.7;
const POSICION_MENSAJE = { x: 0, y: 1.27, z: -1.8 };

const TEXTO_TITULO = 'Resumen de la clase';
const TAMANO_FUENTE_TITULO = fuenteDesdeDp(TIPO_DP.titulo2, ANCHO_PANEL_MENSAJE);
const TAMANO_FUENTE_ITEM = fuenteDesdeDp(TIPO_DP.cuerpo1, ANCHO_PANEL_MENSAJE);
// Columna fija para el momento ("Siglo III", "395"...): así todos los textos
// arrancan alineados. Entra "Fronteras", el más largo.
const ANCHO_MOMENTO = TAMANO_FUENTE_ITEM * 5.6;

const ANCHO_BOTON = 0.5;
const ALTO_BOTON = 0.21;
// Posición LOCAL al contenedor arrastrable (ver más abajo): justo debajo
// del panel de mensaje, igual que antes (y = 0.8 en el mundo).
const POSICION_BOTON_LOCAL = { x: 0, y: 0.8 - POSICION_MENSAJE.y, z: 0 };
const TAMANO_FUENTE_BOTON = fuenteDesdeDp(TIPO_DP.cuerpo1, ANCHO_BOTON);

const TEXTO_BOTON_VOLVER = 'Volver a la clase';

// Pedido del dueño del proyecto (2026-11-25): el resumen se puede mover,
// igual que los subtítulos. Mismos límites que pantalla-subtitulos.js, con
// un poco más de altura porque este panel es más alto.
const LIMITES_ARRASTRE = {
  x: [-0.8, 0.8],
  y: [0.6, 1.8],
  z: [-2.8, -1.2],
};

const raycaster = new THREE.Raycaster();
const vectorOrigen = new THREE.Vector3();
const vectorDireccion = new THREE.Vector3();

// Alineada a la izquierda (no centrada como los demás carteles): en una
// lista, el ojo necesita que todos los renglones arranquen en el mismo lugar.
function crearListaDeItems() {
  const lista = new Container({
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    gap: TAMANO_FUENTE_ITEM * 0.6,
  });
  RESUMEN_ITEMS.forEach(({ momento, texto }) => {
    const fila = new Container({ flexDirection: 'row', alignItems: 'flex-start' });
    fila.add(
      new Text({
        text: momento,
        color: COLOR_AMBAR_TEXTO,
        fontSize: TAMANO_FUENTE_ITEM,
        fontWeight: 'bold',
        width: ANCHO_MOMENTO,
      }),
      new Text({ text: texto, color: COLOR_TEXTO, fontSize: TAMANO_FUENTE_ITEM, fontWeight: 'normal' })
    );
    lista.add(fila);
  });
  return lista;
}

/**
 * Crea la pantalla de "resumen rápido".
 * @param {THREE.WebGLRenderer} renderer
 * @param {() => void} onVolverClase llamado al tocar "Volver a la clase"
 * @returns {THREE.Object3D} grupo con `actualizarUikit(deltaMs)` (misma
 *   convención que pantalla-menu.js)
 */
export function crearPantallaResumen(renderer, onVolverClase) {
  const grupo = new THREE.Group();
  grupo.name = 'pantalla-resumen';

  // `contenedor` agrupa el panel y el botón para que se muevan juntos --
  // mismo patrón que pantalla-subtitulos.js: se AGARRA sólo el panel de
  // texto (así tocar el botón no arrastra nada) y se MUEVE el grupo.
  const contenedor = new THREE.Group();
  contenedor.name = 'pantalla-resumen-contenedor';
  contenedor.position.set(POSICION_MENSAJE.x, POSICION_MENSAJE.y, POSICION_MENSAJE.z);
  grupo.add(contenedor);

  const { contenedor: panelMensaje } = crearContenedorUikit({
    posicion: { x: 0, y: 0, z: 0 },
    ancho: ANCHO_PANEL_MENSAJE,
    alto: ALTO_PANEL_MENSAJE,
    nombre: 'pantalla-resumen-mensaje',
    gap: TAMANO_FUENTE_ITEM * 0.9,
  });
  panelMensaje.add(
    new Text({ text: TEXTO_TITULO, color: COLOR_TEXTO, fontSize: TAMANO_FUENTE_TITULO, fontWeight: 'bold' }),
    crearListaDeItems()
  );
  contenedor.add(panelMensaje);
  habilitarArrastre(renderer, panelMensaje, contenedor, LIMITES_ARRASTRE);

  const botonVolver = crearPanelUikit([TEXTO_BOTON_VOLVER], {
    posicion: POSICION_BOTON_LOCAL,
    ancho: ANCHO_BOTON,
    alto: ALTO_BOTON,
    tamanoFuente: TAMANO_FUENTE_BOTON,
    nombre: 'pantalla-resumen-boton-volver',
    icono: 'flecha',
    interactivo: true,
  });
  contenedor.add(botonVolver);

  const botones = [botonVolver];
  const paneles = [panelMensaje, botonVolver];

  enEventoSeleccion(renderer, (origen, direccion) => {
    if (!grupo.visible) return;

    vectorOrigen.set(origen.x, origen.y, origen.z);
    vectorDireccion.set(direccion.x, direccion.y, direccion.z).normalize();
    raycaster.set(vectorOrigen, vectorDireccion);

    const impactos = raycaster.intersectObjects(botones, false);
    if (impactos.length === 0) return;

    onVolverClase();
  });

  grupo.actualizarUikit = (deltaMs) => {
    paneles.forEach((panel) => panel.update(deltaMs));
  };

  return grupo;
}
