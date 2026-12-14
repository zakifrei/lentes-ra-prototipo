// Docente de la vista previa de escritorio: figura armada con geometría
// simple (sin modelo 3D externo). No representa a nadie en particular.
// Mira hacia +Z (hacia el estudiante) y apoya los pies en y = 0.
import * as THREE from '../../vendor/three/three.module.js';

const mate = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const PIEL = mate('#c99775', 0.65);
const PELO = mate('#3a261b', 0.6);
const SWEATER = mate('#4f6b70');
const CAMISA = mate('#e2ddd2');
const PANTALON = mate('#2f3542');
const ZAPATO = mate('#2a211c', 0.5);
const LIBRO = mate('#7b3430');
const OJO = mate('#eeeae4', 0.3);
const IRIS = mate('#35241a', 0.3);
const LABIOS = mate('#a3564c', 0.6);

const v = (x, y, z) => new THREE.Vector3(x, y, z);

function elipsoide(material, centro, rx, ry, rz) {
  const malla = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
  malla.position.copy(centro);
  malla.scale.set(rx, ry, rz);
  return malla;
}

/** Cilindro de `a` a `b`, con punta redondeada en `b` (codo, muñeca, etc.). */
function segmento(material, a, b, radioA, radioB) {
  const grupo = new THREE.Group();
  const eje = b.clone().sub(a);
  const malla = new THREE.Mesh(
    new THREE.CylinderGeometry(radioB, radioA, eje.length(), 20),
    material
  );
  malla.position.copy(a).addScaledVector(eje, 0.5);
  malla.quaternion.setFromUnitVectors(v(0, 1, 0), eje.normalize());
  grupo.add(malla, elipsoide(material, b, radioB, radioB, radioB));
  return grupo;
}

function crearMano(muneca, direccion) {
  const mano = new THREE.Group();
  mano.add(elipsoide(PIEL, v(0, 0.045, 0), 0.036, 0.05, 0.017));
  [-0.025, -0.009, 0.008, 0.024].forEach((x, i) => {
    const largo = [0.05, 0.064, 0.06, 0.045][i];
    mano.add(segmento(PIEL, v(x, 0.075, 0), v(x * 1.25, 0.075 + largo, 0.008), 0.0085, 0.007));
  });
  mano.add(segmento(PIEL, v(-0.026, 0.03, 0), v(-0.058, 0.072, 0.012), 0.011, 0.008));
  mano.position.copy(muneca);
  mano.quaternion.setFromUnitVectors(v(0, 1, 0), direccion.clone().normalize());
  return mano;
}

function crearBrazo(hombro, codo, muneca) {
  const grupo = new THREE.Group();
  grupo.add(elipsoide(SWEATER, hombro, 0.058, 0.056, 0.058));
  grupo.add(segmento(SWEATER, hombro, codo, 0.058, 0.045));
  grupo.add(segmento(SWEATER, codo, muneca, 0.045, 0.033));
  grupo.add(crearMano(muneca, muneca.clone().sub(codo)));
  return grupo;
}

// Una sola superficie (cráneo + mandíbula): una esfera afinada hacia el
// mentón, sin la costura que dejarían dos volúmenes superpuestos.
function crearCraneo() {
  const geometria = new THREE.SphereGeometry(1, 48, 36);
  const posicion = geometria.attributes.position;
  for (let i = 0; i < posicion.count; i += 1) {
    const y = posicion.getY(i);
    const bajada = Math.max(0, -y);
    posicion.setXYZ(
      i,
      posicion.getX(i) * 0.082 * (1 - 0.3 * bajada ** 1.6),
      y * 0.122 - 0.008,
      posicion.getZ(i) * 0.097 * (1 - 0.16 * bajada ** 1.6) + 0.012 * bajada
    );
  }
  geometria.computeVertexNormals();
  return new THREE.Mesh(geometria, PIEL);
}

function crearCabeza() {
  const cabeza = new THREE.Group();
  cabeza.add(crearCraneo());

  // Pelo: casquete inclinado hacia atrás + melena hasta los hombros.
  const casquete = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5),
    PELO
  );
  casquete.scale.set(0.094, 0.112, 0.112);
  casquete.position.set(0, 0.026, -0.006);
  casquete.rotation.x = -0.5;
  cabeza.add(casquete, elipsoide(PELO, v(0, -0.045, -0.052), 0.094, 0.135, 0.06));

  [-1, 1].forEach((lado) => {
    cabeza.add(elipsoide(PELO, v(lado * 0.077, -0.032, -0.002), 0.021, 0.112, 0.046));
    cabeza.add(elipsoide(OJO, v(lado * 0.031, 0.012, 0.0835), 0.0135, 0.0075, 0.008));
    cabeza.add(elipsoide(IRIS, v(lado * 0.031, 0.012, 0.0895), 0.006, 0.0065, 0.003));
    const ceja = elipsoide(PELO, v(lado * 0.032, 0.037, 0.0875), 0.017, 0.0028, 0.004);
    ceja.rotation.z = -lado * 0.06;
    cabeza.add(ceja);
  });
  cabeza.add(segmento(PIEL, v(0, 0.014, 0.089), v(0, -0.018, 0.1), 0.005, 0.0095)); // nariz
  // Sonrisa leve: un arco de toro con las puntas hacia arriba.
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0036, 10, 24, 1.25), LABIOS);
  boca.position.set(0, -0.021, 0.0925);
  boca.rotation.set(0.12, 0, -Math.PI / 2 - 0.625);
  cabeza.add(boca);
  return cabeza;
}

export function crearDocente() {
  const docente = new THREE.Group();
  docente.name = 'preview-docente';

  [-1, 1].forEach((lado) => {
    docente.add(segmento(PANTALON, v(lado * 0.085, 0.9, 0), v(lado * 0.095, 0.5, 0.01), 0.088, 0.066));
    docente.add(segmento(PANTALON, v(lado * 0.095, 0.5, 0.01), v(lado * 0.1, 0.07, -0.01), 0.066, 0.052));
    docente.add(elipsoide(ZAPATO, v(lado * 0.105, 0.035, 0.045), 0.046, 0.036, 0.12));
  });

  // Torso: perfil girado y achatado en profundidad.
  const perfil = [
    [0, 0.84], [0.192, 0.84], [0.19, 0.9], [0.17, 0.99], [0.15, 1.08], [0.158, 1.18],
    [0.178, 1.28], [0.183, 1.35], [0.165, 1.41], [0.11, 1.445], [0.052, 1.46],
  ].map(([radio, y]) => new THREE.Vector2(radio, y));
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry(new THREE.SplineCurve(perfil.slice(1)).getPoints(40), 40),
    SWEATER
  );
  torso.scale.z = 0.68;
  docente.add(torso);

  docente.add(segmento(PIEL, v(0, 1.42, -0.005), v(0, 1.54, 0.008), 0.05, 0.044)); // cuello
  const cuelloCamisa = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 12, 32), CAMISA);
  cuelloCamisa.rotation.x = Math.PI / 2 + 0.2;
  cuelloCamisa.position.set(0, 1.458, 0.002);
  docente.add(cuelloCamisa);

  const cabeza = crearCabeza();
  cabeza.position.set(0, 1.62, 0.015);
  cabeza.rotation.y = 0.12;
  docente.add(cabeza);

  // Un brazo señala hacia el pizarrón, el otro sostiene un libro.
  docente.add(crearBrazo(v(0.16, 1.375, 0), v(0.33, 1.17, 0.03), v(0.5, 1.36, 0.06)));
  docente.add(crearBrazo(v(-0.16, 1.375, 0), v(-0.255, 1.12, 0.03), v(-0.12, 1.06, 0.2)));
  const libro = new THREE.Group();
  libro.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.235, 0.028), LIBRO));
  const hojas = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.228, 0.02), CAMISA);
  hojas.position.x = 0.004;
  libro.add(hojas);
  libro.position.set(-0.06, 1.13, 0.165);
  libro.rotation.set(-0.15, 0.1, 0.12);
  docente.add(libro);

  return docente;
}
