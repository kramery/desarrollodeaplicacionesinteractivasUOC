import p5 from 'p5';
import { Motion } from '@capacitor/motion';
import { mostrarFaltan } from './clima.js';

// valores fijos de la aplicación
const OBJETIVO = 10000;
const UMBRAL = 11.5; // aceleración en ms2 que cuento como paso
const INTERVALO_MINIMO = 300; // milisegundos mínimos entre dos pasos
const CLAVE_GUARDADO = 'pasos';

let pasos = cargarPasos();
let escuchador = null;
let activo = false;
let aceleracionAnterior = 0;
let ultimoPaso = 0;
let avisoSensor = null;

const textoPasos = document.getElementById('numeroPasos');
const textoEstado = document.getElementById('estado');
const botonIniciar = document.getElementById('botonIniciar');
const botonDetener = document.getElementById('botonDetener');
const botonReiniciar = document.getElementById('botonReiniciar');

// leo los pasos guardados o empiezo en cero si no hay
function cargarPasos() {
  return Number(localStorage.getItem(CLAVE_GUARDADO)) || 0;
}

function guardarPasos() {
  localStorage.setItem(CLAVE_GUARDADO, String(pasos));
}

function mostrarPasos() {
  textoPasos.textContent = pasos.toLocaleString('es-ES');
  mostrarFaltan(pasos, OBJETIVO);
}

function mostrarEstado(activo) {
  textoEstado.textContent = activo ? 'Contador activo' : 'Contador detenido';
  botonIniciar.disabled = activo;
  botonDetener.disabled = !activo;
}

// analizo cada lectura del acelerómetro para ver si hay un paso
function procesarAceleracion(evento) {
  const a = evento.accelerationIncludingGravity;
  if (!activo || !a || a.x == null) return;

  // si llegan datos cancelo el aviso de sensor
  if (avisoSensor) {
    clearTimeout(avisoSensor);
    avisoSensor = null;
    textoEstado.textContent = 'Contador activo';
  }

  // calculo el módulo del vector para no depender de cómo se lleve el móvil
  const modulo = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
  const ahora = Date.now();

  // cuento un paso solo cuando el módulo cruza el umbral hacia arriba
  const cruzaUmbral = aceleracionAnterior < UMBRAL && modulo >= UMBRAL;
  if (cruzaUmbral && ahora - ultimoPaso > INTERVALO_MINIMO) {
    pasos++;
    ultimoPaso = ahora;
    guardarPasos();
    mostrarPasos();
  }

  aceleracionAnterior = modulo;
}

async function iniciar() {
  // evito tener dos escuchadores activos a la vez
  if (activo) return;
  activo = true;
  mostrarEstado(true);
  // aviso si pasan dos segundos sin recibir ninguna lectura
  avisoSensor = setTimeout(() => {
    textoEstado.textContent = 'No llegan datos del sensor de movimiento';
  }, 2000);
  escuchador = await Motion.addListener('accel', procesarAceleracion);
}

async function detener() {
  if (!activo) return;
  activo = false;
  clearTimeout(avisoSensor);
  avisoSensor = null;
  mostrarEstado(false);
  // quito el escuchador para dejar de leer el sensor
  if (escuchador) {
    await escuchador.remove();
    escuchador = null;
  }
}

function reiniciar() {
  pasos = 0;
  guardarPasos();
  mostrarPasos();
}

botonIniciar.addEventListener('click', iniciar);
botonDetener.addEventListener('click', detener);
botonReiniciar.addEventListener('click', reiniciar);

mostrarPasos();
mostrarEstado(false);

// dibujo el indicador circular de progreso con p5.js
new p5((p) => {
  const TAMANO = 260;
  const DIAMETRO = 220;
  let progresoVisible = 0;

  p.setup = () => {
    p.createCanvas(TAMANO, TAMANO);
  };

  p.draw = () => {
    p.clear();
    p.noFill();
    p.strokeWeight(18);
    p.strokeCap(p.ROUND);

    // círculo gris de fondo
    p.stroke('#e1e4e8');
    p.circle(TAMANO / 2, TAMANO / 2, DIAMETRO);

    // suavizo el avance y lo limito al círculo completo
    const progresoReal = Math.min(pasos / OBJETIVO, 1);
    progresoVisible = p.lerp(progresoVisible, progresoReal, 0.1);

    if (progresoVisible > 0.001) {
      p.stroke('#1e6fd9');
      const inicio = -p.HALF_PI;
      p.arc(TAMANO / 2, TAMANO / 2, DIAMETRO, DIAMETRO, inicio, inicio + p.TWO_PI * progresoVisible);
    }
  };
}, document.getElementById('lienzo'));
