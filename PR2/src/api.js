// reuno aquí las consultas a la api de open-meteo
const URL_CIUDADES = 'https://geocoding-api.open-meteo.com/v1/search';
const URL_PREVISION = 'https://api.open-meteo.com/v1/forecast';
const ESPERA_MAXIMA = 10000;

// pido un json y traduzco cualquier fallo a un mensaje comprensible
async function pedirJson(url, parametros) {
  let respuesta;
  try {
    respuesta = await fetch(`${url}?${new URLSearchParams(parametros)}`, {
      signal: AbortSignal.timeout(ESPERA_MAXIMA),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error('El servidor tarda demasiado en responder. Inténtalo de nuevo.');
    }
    throw new Error('No hay conexión. Revisa tu internet e inténtalo de nuevo.');
  }

  if (respuesta.status === 429) {
    throw new Error('Se ha alcanzado el límite de consultas. Inténtalo más tarde.');
  }
  if (!respuesta.ok) {
    throw new Error(`El servicio no está disponible (error ${respuesta.status}).`);
  }

  try {
    return await respuesta.json();
  } catch {
    throw new Error('La respuesta del servicio no es válida.');
  }
}

export async function buscarCiudades(nombre) {
  const datos = await pedirJson(URL_CIUDADES, {
    name: nombre,
    count: 5,
    language: 'es',
    format: 'json',
  });
  // cuando no hay coincidencias la api no envía el campo results
  return datos.results ?? [];
}

export async function pedirPrevision({ latitude, longitude }) {
  const datos = await pedirJson(URL_PREVISION, {
    latitude,
    longitude,
    hourly: 'apparent_temperature,precipitation_probability,wind_speed_10m,uv_index,is_day',
    timezone: 'auto',
    forecast_days: 2,
  });
  if (!datos.hourly?.time?.length) {
    throw new Error('No hay previsión disponible para este lugar.');
  }
  return datos;
}
