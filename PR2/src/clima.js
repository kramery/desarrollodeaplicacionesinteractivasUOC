// manejo la sección del tiempo y pinto los resultados en pantalla
import { buscarCiudades, pedirPrevision } from './api.js';
import { mejoresHoras, minutosQueFaltan, valorar } from './recomendacion.js';

const formulario = document.getElementById('buscador');
const campo = document.getElementById('ciudad');
const botonBuscar = document.getElementById('botonBuscar');
const cargando = document.getElementById('cargando');
const aviso = document.getElementById('aviso');
const listaCiudades = document.getElementById('ciudades');
const resultado = document.getElementById('resultado');
const tituloResultado = document.getElementById('tituloResultado');
const listaHoras = document.getElementById('horas');
const textoFaltan = document.getElementById('faltan');

let consultaActual = 0;

// actualizo el tiempo de caminata cada vez que cambiann los pasos
export function mostrarFaltan(pasos, objetivo) {
  const minutos = minutosQueFaltan(pasos, objetivo);
  if (minutos === 0) {
    textoFaltan.textContent = '¡Objetivo cumplido! Si te apetece seguir, estas horas te sirven.';
    return;
  }
  const restantes = (objetivo - pasos).toLocaleString('es-ES');
  textoFaltan.textContent = `Te faltan ${restantes} pasos, unos ${minutos} minutos caminando.`;
}

function crear(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function nombreCompleto(ciudad) {
  return [ciudad.name, ciudad.admin1, ciudad.country].filter(Boolean).join(', ');
}

function limpiar() {
  aviso.hidden = true;
  resultado.hidden = true;
  listaCiudades.replaceChildren();
  listaHoras.replaceChildren();
}

function mostrarAviso(mensaje) {
  aviso.textContent = mensaje;
  aviso.hidden = false;
}

// muestro el indicador de carga e ignoro las respuestas que lleguen tarde
async function consultar(peticion, alTerminar) {
  const numero = ++consultaActual;
  cargando.hidden = false;
  botonBuscar.disabled = true;
  try {
    const datos = await peticion();
    if (numero === consultaActual) alTerminar(datos);
  } catch (error) {
    if (numero === consultaActual) mostrarAviso(error.message);
  } finally {
    if (numero === consultaActual) {
      cargando.hidden = true;
      botonBuscar.disabled = false;
    }
  }
}

function pintarCiudades(ciudades) {
  if (ciudades.length === 0) {
    mostrarAviso('No he encontrado ese lugar. Prueba con otro nombre.');
    return;
  }
  for (const ciudad of ciudades) {
    const boton = crear('button', nombreCompleto(ciudad), 'opcion');
    boton.type = 'button';
    boton.addEventListener('click', () => elegir(ciudad));
    const fila = document.createElement('li');
    fila.append(boton);
    listaCiudades.append(fila);
  }
}

function pintarHoras(ciudad, prevision) {
  const { esHoy, horas } = mejoresHoras(prevision);
  if (horas.length === 0) {
    mostrarAviso('No quedan horas con previsión para recomendar.');
    return;
  }
  tituloResultado.textContent = `${esHoy ? 'Hoy' : 'Mañana'} en ${ciudad.name}`;

  for (const hora of horas) {
    const nota = valorar(hora.puntos);
    const fila = document.createElement('li');
    fila.className = nota.clase;
    fila.append(
      crear('strong', hora.fecha.slice(11, 16), 'hora'),
      crear('span', nota.texto, 'nota'),
      crear(
        'span',
        `Sensación ${Math.round(hora.sensacion)} °C, lluvia ${hora.lluvia} %, ` +
          `viento ${Math.round(hora.viento)} km/h, UV ${Math.round(hora.uv)}`,
        'detalle'
      )
    );
    listaHoras.append(fila);
  }
  resultado.hidden = false;
}

function elegir(ciudad) {
  limpiar();
  consultar(
    () => pedirPrevision(ciudad),
    (prevision) => pintarHoras(ciudad, prevision)
  );
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nombre = campo.value.trim();
  limpiar();
  if (nombre.length < 2) {
    mostrarAviso('Escribe al menos dos letras.');
    return;
  }
  campo.blur(); // cierro el teclado del móvil para ver los resultados
  consultar(() => buscarCiudades(nombre), pintarCiudades);
});
