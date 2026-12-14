// Aula de referencia SOLO para la vista previa de escritorio: pizarrón,
// bancos, sillas, ventanas y una docente, para que los paneles no floten en
// el vacío y se parezca a la situación real de uso.
//
// Por qué sólo en la vista previa: en el Quest real ese lugar lo ocupa el
// passthrough (el aula y la docente de verdad). Los dos main.js ocultan este
// grupo en 'sessionstart' y lo vuelven a mostrar en 'sessionend'; las luces
// están adentro del grupo, así que tampoco afectan a la sesión de RA.
//
// No usa la paleta de la interfaz a propósito (esto es "el entorno"), y no
// toca la posición ni el tamaño de ningún panel: ya se calibraron en el casco.
import * as THREE from '../../vendor/three/three.module.js';
import { crearDocente } from './docente-preview.js';

const ANCHO = 9;
const ALTO = 3.2;
const Z_FRENTE = -4.5; // detrás de todos los paneles (el más lejano: z = -3.1)
const Z_FONDO = 5;
const LARGO = Z_FONDO - Z_FRENTE;
const Z_CENTRO = (Z_FONDO + Z_FRENTE) / 2;
const Z_DOCENTE = -2.9;

// Pasillo central libre: ahí están la persona que usa los lentes y los paneles.
const COLUMNAS_BANCOS = [-3.05, -1.45, 1.45, 3.05];
const FILAS_BANCOS = [-1.5, -0.1, 1.3, 2.7];

const mate = (color, opciones) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opciones });

function caja(material, [ancho, alto, largo], [x, y, z]) {
  const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, largo), material);
  malla.position.set(x, y, z);
  return malla;
}

function texturaDeCanvas(ancho, alto, dibujar) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  dibujar(canvas.getContext('2d'), ancho, alto);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

function crearTexturaPiso() {
  const textura = texturaDeCanvas(512, 512, (c, ancho) => {
    const lado = ancho / 4;
    for (let i = 0; i < 16; i += 1) {
      const x = (i % 4) * lado;
      const y = Math.floor(i / 4) * lado;
      c.fillStyle = ['#b3a48d', '#ad9e87', '#b8a992', '#b0a18a'][(i * 7 + (i >> 2)) % 4];
      c.fillRect(x, y, lado, lado);
      c.strokeStyle = '#978973';
      c.lineWidth = 2;
      c.strokeRect(x, y, lado, lado);
    }
  });
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(ANCHO / 1.6, LARGO / 1.6); // baldosas de 40 cm
  return textura;
}

// Planos de una sola cara mirando hacia adentro: si se aleja la cámara hasta
// salir del aula, las paredes de ese lado no tapan la vista.
function crearHabitacion() {
  const grupo = new THREE.Group();
  const plano = (ancho, alto, material, posicion, rotacion) => {
    const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), material);
    malla.position.set(...posicion);
    malla.rotation.set(...rotacion);
    grupo.add(malla);
  };
  const pared = mate('#d8d2c1', { roughness: 1 });
  plano(ANCHO, LARGO, mate('#ffffff', { map: crearTexturaPiso(), roughness: 0.7 }), [0, 0, Z_CENTRO], [-Math.PI / 2, 0, 0]);
  plano(ANCHO, LARGO, mate('#e6e3da', { roughness: 1 }), [0, ALTO, Z_CENTRO], [Math.PI / 2, 0, 0]);
  plano(ANCHO, ALTO, pared, [0, ALTO / 2, Z_FRENTE], [0, 0, 0]);
  plano(ANCHO, ALTO, pared, [0, ALTO / 2, Z_FONDO], [0, Math.PI, 0]);
  plano(LARGO, ALTO, pared, [-ANCHO / 2, ALTO / 2, Z_CENTRO], [0, Math.PI / 2, 0]);
  plano(LARGO, ALTO, pared, [ANCHO / 2, ALTO / 2, Z_CENTRO], [0, -Math.PI / 2, 0]);

  const zocalo = mate('#8d7a62');
  grupo.add(caja(zocalo, [ANCHO, 0.1, 0.03], [0, 0.05, Z_FRENTE + 0.015]));
  [-1, 1].forEach((lado) =>
    grupo.add(caja(zocalo, [0.03, 0.1, LARGO], [lado * (ANCHO / 2 - 0.015), 0.05, Z_CENTRO]))
  );

  const tubo = new THREE.MeshBasicMaterial({ color: '#fbf8ee' });
  [-2.2, 2.2].forEach((x) =>
    [-2.4, 0.4, 3.2].forEach((z) => grupo.add(caja(tubo, [0.3, 0.05, 1.4], [x, ALTO - 0.03, z])))
  );
  return grupo;
}

function crearPizarron() {
  const grupo = new THREE.Group();
  const ancho = 4.4;
  const alto = 1.35;
  const textura = texturaDeCanvas(2048, 628, (c, w, h) => {
    c.fillStyle = '#2c4a3c';
    c.fillRect(0, 0, w, h);
    // Restos de tiza borrada.
    c.strokeStyle = 'rgba(225, 235, 225, 0.035)';
    c.lineWidth = 46;
    for (let i = 0; i < 16; i += 1) {
      c.beginPath();
      c.moveTo((i * 331) % w, (i * 97) % h);
      c.lineTo(((i * 331) % w) + 420, ((i * 97) % h) + 70);
      c.stroke();
    }
    c.fillStyle = 'rgba(236, 236, 224, 0.88)';
    c.strokeStyle = c.fillStyle;
    c.textAlign = 'center';
    const letra = '"Chalkboard SE", "Comic Sans MS", "Segoe Print", cursive';
    c.font = `76px ${letra}`;
    c.fillText('La caída del Imperio romano de Occidente', w / 2, 110);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(260, 142);
    c.lineTo(w - 260, 138);
    c.stroke();
    // A los costados: el centro lo tapan la docente y los paneles.
    c.textAlign = 'left';
    c.font = `58px ${letra}`;
    ['395  División del Imperio', '410  Saqueo de Roma', '476  Rómulo Augusto', '        es depuesto'].forEach(
      (linea, i) => c.fillText(linea, 90, 250 + i * 92)
    );
    ['Causas:', '- crisis económica', '- invasiones', '- división política'].forEach((linea, i) =>
      c.fillText(linea, 1470, 250 + i * 92)
    );
  });
  grupo.add(caja(mate('#8a633f'), [ancho + 0.14, alto + 0.14, 0.04], [0, 0, 0]));
  const superficie = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    mate('#ffffff', { map: textura, roughness: 0.95 })
  );
  superficie.position.z = 0.022;
  grupo.add(superficie);
  grupo.add(caja(mate('#8a633f'), [ancho, 0.03, 0.1], [0, -alto / 2 - 0.06, 0.06]));
  grupo.add(caja(mate('#f2efe6'), [0.08, 0.014, 0.014], [0.9, -alto / 2 - 0.038, 0.07]));
  grupo.add(caja(mate('#4a4f58'), [0.15, 0.04, 0.05], [1.3, -alto / 2 - 0.025, 0.07]));
  grupo.position.set(0, 1.68, Z_FRENTE + 0.03);
  return grupo;
}

const MADERA = mate('#b98d5c', { roughness: 0.6 });
const METAL = mate('#4b5157', { roughness: 0.45, metalness: 0.3 });

function crearSilla(x, z) {
  const silla = new THREE.Group();
  silla.add(caja(MADERA, [0.4, 0.025, 0.38], [0, 0.45, 0]));
  const respaldo = caja(MADERA, [0.4, 0.2, 0.02], [0, 0.76, 0.21]);
  respaldo.rotation.x = 0.12;
  silla.add(respaldo);
  [-0.17, 0.17].forEach((px) => {
    silla.add(caja(METAL, [0.025, 0.44, 0.025], [px, 0.22, -0.16]));
    silla.add(caja(METAL, [0.025, 0.85, 0.025], [px, 0.425, 0.185]));
  });
  silla.position.set(x, 0, z);
  return silla;
}

/** Banco doble con sus dos sillas, mirando al pizarrón (-Z). */
function crearBancoConSillas() {
  const banco = new THREE.Group();
  banco.add(caja(MADERA, [1.2, 0.03, 0.5], [0, 0.74, 0]));
  banco.add(caja(METAL, [1.1, 0.02, 0.36], [0, 0.6, 0]));
  [-0.55, 0.55].forEach((x) =>
    [-0.2, 0.2].forEach((z) => banco.add(caja(METAL, [0.035, 0.73, 0.035], [x, 0.365, z])))
  );
  banco.add(crearSilla(-0.29, 0.46), crearSilla(0.29, 0.46));
  return banco;
}

// Una sola InstancedMesh por pieza: 16 bancos cuestan lo mismo que uno en
// cantidad de draw calls.
function crearBancos() {
  const grupo = new THREE.Group();
  const modelo = crearBancoConSillas();
  modelo.updateMatrixWorld(true);
  const lugares = FILAS_BANCOS.flatMap((z) =>
    COLUMNAS_BANCOS.map((x, i) =>
      // Leve desorden, siempre el mismo.
      new THREE.Matrix4()
        .makeRotationY(Math.sin(z * 5 + i * 3) * 0.035)
        .setPosition(x, 0, z)
    )
  );
  modelo.traverse((pieza) => {
    if (!pieza.isMesh) return;
    const copias = new THREE.InstancedMesh(pieza.geometry, pieza.material, lugares.length);
    lugares.forEach((lugar, i) =>
      copias.setMatrixAt(i, lugar.clone().multiply(pieza.matrixWorld))
    );
    grupo.add(copias);
  });
  return grupo;
}

function crearEscritorio() {
  const grupo = new THREE.Group();
  const madera = mate('#7d5a3c', { roughness: 0.6 });
  grupo.add(caja(madera, [1.4, 0.04, 0.65], [0, 0.76, 0]));
  grupo.add(caja(madera, [1.3, 0.5, 0.03], [0, 0.5, 0.25]));
  [-0.64, 0.64].forEach((x) => grupo.add(caja(madera, [0.04, 0.75, 0.6], [x, 0.375, 0])));
  ['#7b3430', '#3d5a6c', '#b08a3e'].forEach((color, i) => {
    const libro = caja(mate(color), [0.24, 0.035, 0.17], [-0.4, 0.798 + i * 0.036, 0]);
    libro.rotation.y = i * 0.18;
    grupo.add(libro);
  });
  grupo.add(caja(mate('#f0ede4'), [0.21, 0.008, 0.297], [0.1, 0.785, 0.05]));
  grupo.position.set(2.5, 0, -3.3);
  grupo.rotation.y = -0.15;
  return grupo;
}

function crearVentanas() {
  const grupo = new THREE.Group();
  const cielo = new THREE.MeshBasicMaterial({
    map: texturaDeCanvas(16, 256, (c, w, h) => {
      const degrade = c.createLinearGradient(0, 0, 0, h);
      degrade.addColorStop(0, '#a9cbe2');
      degrade.addColorStop(0.7, '#dce9ec');
      degrade.addColorStop(0.72, '#93a886');
      degrade.addColorStop(1, '#7c9470');
      c.fillStyle = degrade;
      c.fillRect(0, 0, w, h);
    }),
  });
  const marco = mate('#efece4');
  const x = -ANCHO / 2 + 0.03;
  [-2.7, 0, 2.7].forEach((z) => {
    const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.5), cielo);
    vidrio.rotation.y = Math.PI / 2;
    vidrio.position.set(x, 1.75, z);
    grupo.add(vidrio);
    [-0.9, 0, 0.9].forEach((dz) => grupo.add(caja(marco, [0.06, 1.56, 0.06], [x, 1.75, z + dz])));
    [-0.75, 0.3, 0.75].forEach((dy) => grupo.add(caja(marco, [0.06, 0.06, 1.86], [x, 1.75 + dy, z])));
    grupo.add(caja(marco, [0.2, 0.04, 1.96], [x + 0.07, 0.96, z]));
  });
  return grupo;
}

function crearDetalles() {
  const grupo = new THREE.Group();
  const x = ANCHO / 2 - 0.03;
  // Puerta
  grupo.add(caja(mate('#efece4'), [0.05, 2.15, 1.04], [x, 1.075, -3.2]));
  grupo.add(caja(mate('#8a633f', { roughness: 0.6 }), [0.07, 2.05, 0.92], [x, 1.025, -3.2]));
  grupo.add(caja(METAL, [0.14, 0.025, 0.12], [x - 0.02, 1.02, -3.55]));
  // Cartelera con hojas
  grupo.add(caja(mate('#8a633f'), [0.04, 1.1, 2], [x, 1.65, 0]));
  grupo.add(caja(mate('#b7905f', { roughness: 1 }), [0.05, 1.02, 1.92], [x, 1.65, 0]));
  ['#eeeadd', '#c9d6dc', '#e6d7a8', '#eeeadd', '#d9c3bb'].forEach((color, i) => {
    const hoja = caja(mate(color), [0.06, 0.3, 0.22], [x, 1.72 + (i % 2 ? -0.16 : 0.1), -0.72 + i * 0.36]);
    hoja.rotation.x = Math.sin(i * 4) * 0.06;
    grupo.add(hoja);
  });
  // Reloj
  const reloj = new THREE.Group();
  const disco = (radio, color, z) => {
    const malla = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, 0.03, 40), mate(color));
    malla.rotation.x = Math.PI / 2;
    malla.position.z = z;
    return malla;
  };
  reloj.add(disco(0.17, '#33373c', 0), disco(0.15, '#f2efe6', 0.006));
  const agujaHora = caja(mate('#33373c'), [0.014, 0.08, 0.005], [0.03, 0.022, 0.025]);
  agujaHora.rotation.z = -0.95;
  reloj.add(agujaHora, caja(mate('#33373c'), [0.009, 0.12, 0.005], [0, 0.055, 0.025]));
  reloj.position.set(0, 2.78, Z_FRENTE + 0.02);
  grupo.add(reloj);
  return grupo;
}

function crearLuces() {
  const grupo = new THREE.Group();
  grupo.add(new THREE.HemisphereLight('#f6f7f5', '#cdc0aa', 1.8));
  // Sol suave que entra por las ventanas (izquierda) y cae hacia el frente.
  const sol = new THREE.DirectionalLight('#fff1dc', 1.5);
  sol.position.set(-3.2, 5.5, 3);
  sol.target.position.set(0.4, 0, -1.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 5;
  sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 16 });
  grupo.add(sol, sol.target);
  return grupo;
}

// En el Quest la interfaz siempre se dibuja por delante del passthrough. Para
// que la vista previa se comporte igual (y ningún banco tape un panel), el
// aula se dibuja primero y después se borra la profundidad que dejó.
const ORDEN_AULA = -1000;

function crearSeparadorDeProfundidad() {
  const separador = new THREE.Mesh(
    new THREE.PlaneGeometry(0.001, 0.001),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
  );
  separador.name = 'preview-separador-profundidad';
  separador.frustumCulled = false;
  separador.renderOrder = ORDEN_AULA + 1;
  separador.onAfterRender = (renderizador) => renderizador.clearDepth();
  return separador;
}

/**
 * Crea el aula de la vista previa de escritorio. Quien llama la agrega a la
 * escena una sola vez y alterna su `.visible` con 'sessionstart'/'sessionend'.
 * @param {THREE.WebGLRenderer} renderizador se le activan las sombras
 * @returns {THREE.Group}
 */
export function crearEntornoPreview(renderizador) {
  const grupo = new THREE.Group();
  grupo.name = 'preview-entorno';

  const docente = crearDocente();
  docente.position.z = Z_DOCENTE;
  const habitacion = crearHabitacion();
  const ventanas = crearVentanas();
  grupo.add(
    habitacion, crearPizarron(), ventanas, crearDetalles(),
    crearBancos(), crearEscritorio(), docente, crearLuces()
  );
  grupo.traverse((objeto) => {
    if (!objeto.isMesh) return;
    objeto.renderOrder = ORDEN_AULA;
    objeto.receiveShadow = true;
    objeto.castShadow = true;
  });
  // Paredes, techo y ventanas no proyectan: si no, taparían el sol.
  [habitacion, ventanas].forEach((parte) =>
    parte.traverse((objeto) => { objeto.castShadow = false; })
  );
  grupo.add(crearSeparadorDeProfundidad());

  // Nada se mueve en el aula: las sombras se calculan una sola vez.
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFShadowMap;
  renderizador.shadowMap.autoUpdate = false;
  renderizador.shadowMap.needsUpdate = true;
  return grupo;
}
