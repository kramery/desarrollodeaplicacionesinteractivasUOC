// convierto la previsión en las mejores horas para caminar
const PASOS_POR_MINUTO = 100; // ritmo de una caminata ligera
const PRIMERA_HORA = 7;
const ULTIMA_HORA = 21;

export function minutosQueFaltan(pasos, objetivo) {
  return Math.ceil(Math.max(objetivo - pasos, 0) / PASOS_POR_MINUTO);
}

// parto de 100 puntos y resto por cada condición incómoda
export function puntuar(hora) {
  let puntos = 100;
  puntos -= hora.lluvia * 0.6;
  puntos -= Math.max(15 - hora.sensacion, 0) * 3;
  puntos -= Math.max(hora.sensacion - 24, 0) * 4;
  puntos -= Math.max(hora.viento - 20, 0) * 1.5;
  puntos -= Math.max(hora.uv - 5, 0) * 5;
  if (!hora.esDeDia) puntos -= 15;
  return Math.max(Math.round(puntos), 0);
}

export function valorar(puntos) {
  if (puntos >= 75) return { texto: 'Buena', clase: 'buena' };
  if (puntos >= 50) return { texto: 'Aceptable', clase: 'aceptable' };
  return { texto: 'Poco recomendable', clase: 'mala' };
}

// devuelvo hasta tres horas de hoy o de mañana si hoy ya es tarde
export function mejoresHoras(prevision, ahora = Date.now()) {
  const h = prevision.hourly;
  // calculo la fecha y la hora que son ahora mismo en la ciudad elegida
  const local = new Date(ahora + prevision.utc_offset_seconds * 1000).toISOString();
  const horaActual = local.slice(0, 13);
  const hoy = local.slice(0, 10);

  const horas = h.time
    .map((fecha, i) => ({
      fecha,
      sensacion: h.apparent_temperature[i],
      lluvia: h.precipitation_probability[i] ?? 0,
      viento: h.wind_speed_10m[i],
      uv: h.uv_index[i] ?? 0,
      esDeDia: h.is_day[i] === 1,
    }))
    .filter((hora) => {
      const reloj = Number(hora.fecha.slice(11, 13));
      return (
        hora.fecha.slice(0, 13) >= horaActual &&
        reloj >= PRIMERA_HORA &&
        reloj <= ULTIMA_HORA &&
        hora.sensacion != null
      );
    });

  const deHoy = horas.filter((hora) => hora.fecha.startsWith(hoy));
  const candidatas = deHoy.length ? deHoy : horas;

  return {
    esHoy: deHoy.length > 0,
    horas: candidatas
      .map((hora) => ({ ...hora, puntos: puntuar(hora) }))
      .sort((a, b) => b.puntos - a.puntos || a.fecha.localeCompare(b.fecha))
      .slice(0, 3),
  };
}
