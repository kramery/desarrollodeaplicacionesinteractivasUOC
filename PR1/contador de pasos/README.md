# Contador de pasos

Es una app muy sencilla para Android que cuenta tus pasos mientras caminas con el móvil.

Pulsas **Iniciar**, te guardas el móvil y echas a andar. La app nota el movimiento y va sumando pasos. En pantalla ves cuántos llevas y un círculo que se va llenando hasta llegar a la meta de 10.000 pasos. Si cierras la app y la vuelves a abrir, tus pasos siguen ahí.

## Qué puedes hacer con ella

- **Iniciar**: empieza a contar.
- **Detener**: deja de contar y se queda con el número que llevas.
- **Reiniciar**: vuelve a poner el contador a cero.

Debajo de los botones, un pequeño texto te dice si el contador está activo o detenido.

## Cómo está hecha

La app está hecha con tecnologías web, las mismas que se usan para crear una página:

- **HTML, CSS y JavaScript**.
- **Vite**, que prepara el código para que funcione.
- **Capacitor**, que convierte esa página en una app de Android de verdad y le da acceso al sensor de movimiento del móvil.
- **p5.js**, que dibuja el círculo de progreso.
- **LocalStorage**, una pequeña memoria del propio móvil donde se guardan los pasos.
- **Nunito**, la tipografía de Google Fonts. Va incluida dentro de la app, así que se ve bien aunque no haya internet.

## Qué necesitas para probarla

- **Node.js** versión 22 o más reciente.
- **Android Studio**, que ya trae lo necesario para crear apps de Android y un móvil virtual para probarlas.
- Un móvil Android o el emulador de Android Studio.

## Ponerla en marcha

Abre una terminal en la carpeta del proyecto y escribe estos comandos, uno detrás de otro:

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

Esto es lo que hace cada uno:

1. `npm install` descarga todo lo que la app necesita. Solo hace falta la primera vez.
2. `npm run build` prepara la app.
3. `npx cap sync android` pasa la app al proyecto de Android.
4. `npx cap open android` abre el proyecto en Android Studio.

Cuando se abra Android Studio, pulsa el botón verde **Run** y la app se instalará en el móvil o en el emulador.


## Verla en el navegador

Si solo quieres ver cómo queda la pantalla, puedes abrirla en el navegador con:

```bash
npm run dev
```

Eso sí, en el ordenador no contará pasos porque no hay sensor de movimiento.

## Crear el archivo para instalar (APK)

En Android Studio, ve al menú **Build**, entra en **Generate App Bundles or APKs** y elige **Generate APKs**. El archivo aparece en:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

Puedes pasar ese archivo a un móvil Android e instalarlo.

## Cómo sabe la app que has dado un paso

Todos los móviles llevan dentro un sensor, el acelerómetro, que nota cuándo el móvil se mueve y con qué fuerza.

Cuando el móvil está quieto, el sensor solo nota la gravedad, que siempre tira hacia abajo con la misma fuerza. Cada vez que das un paso, el móvil da un pequeño golpe y esa fuerza sube un momento.

La app vigila esa fuerza y sigue dos reglas sencillas:

1. Cuenta un paso cuando el golpe supera un límite, algo más fuerte que la gravedad normal.
2. Después de contar un paso, espera al menos 3 décimas de segundo antes de contar el siguiente. Así no cuenta dos veces el mismo golpe.



## Licencia

Puedes usar, copiar y modificar este proyecto libremente. Tiene licencia MIT, y los detalles están en el archivo `LICENSE`.
