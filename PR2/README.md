# Contador de pasos (versión 2.0)

App para Android que cuenta tus pasos con el acelerómetro y te recomienda a qué horas salir a caminar según el tiempo de tu ciudad.

## Qué hace

- Cuenta pasos (Iniciar, Detener, Reiniciar) y muestra el avance hacia los 10.000 en un círculo dibujado con p5.js.
- Guarda el total en el móvil (LocalStorage).
- Calcula cuántos minutos de caminata te faltan (a 100 pasos por minuto).
- Busca tu ciudad y muestra las tres mejores horas entre las 7:00 y las 21:00 de hoy, o de mañana si hoy ya es tarde.

## Requisitos

- Node.js 24 o superior
- Android Studio 2026.1.4 o superior, con el SDK de Android 37
- Un móvil con Android 8.0 (API 26) o superior, o un emulador
- Conexión a internet para consultar el tiempo (el contador funciona sin ella)

## Instalación y ejecución

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

En Android Studio espera a que termine la sincronización de Gradle y pulsa **Run**.

Para probarla en el navegador usa `npm run dev`. La consulta del tiempo funciona igual, pero un ordenador no tiene acelerómetro y no cuenta pasos.

## Configuración

No hay que configurar nada, ni claves ni cuentas. El objetivo y la sensibilidad del contador se cambian en las constantes de `src/main.js`, y las horas y el ritmo de caminata en las de `src/recomendacion.js`.

## API utilizada

[Open-Meteo](https://open-meteo.com/en/docs), gratuita para uso no comercial y sin clave.

| Consulta | Dirección | Parámetros |
| Buscar ciudad | `https://geocoding-api.open-meteo.com/v1/search` | `name`, `count`, `language`, `format` |
| Previsión | `https://api.open-meteo.com/v1/forecast` | `latitude`, `longitude`, `hourly`, `timezone`, `forecast_days` |

Datos del tiempo de Open-Meteo.com con licencia CC BY 4.0. 

## Dependencias

`@capacitor/core`, `@capacitor/android`, `@capacitor/motion` y `p5`. En desarrollo, `@capacitor/cli` y `vite`.

## Estructura

```
index.html              pantalla
src/main.js             contador de pasos y círculo
src/clima.js            sección del tiempo
src/api.js              consultas y errores
src/recomendacion.js    cálculo de las mejores horas
src/style.css           estilos
public/fonts            tipografía Nunito
android                 proyecto de Android Studio
```

## Licencia

MIT (ver `LICENSE`). La tipografía Nunito se distribuye con la licencia SIL Open Font License 1.1 (ver `public/fonts/OFL.txt`).
