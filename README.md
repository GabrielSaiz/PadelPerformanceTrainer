# Padel Performance Trainer

Aplicación web mobile-first para planificar y registrar el entrenamiento complementario de pádel. Incluye las tres sesiones complementarias de la semana (lunes, miércoles y jueves) y guarda el progreso localmente, sin cuenta ni backend.

## Requisitos

- Node.js 20+ o 22.12+
- npm

## Desarrollo

```bash
npm install
npm run dev
```

## Comprobaciones

```bash
npm test
npm run build
```

## Instalación en Android (PWA)

La app es una Progressive Web App: tiene manifiesto, iconos y un service worker que precarga la interfaz y las ilustraciones, así que funciona sin conexión tras la primera visita.

1. En GitHub, ve a **Settings → Pages** y en **Source** elige **GitHub Actions** (solo la primera vez).
2. Cada push a `main` ejecuta `.github/workflows/deploy-pages.yml`: pasa los tests, compila con `BASE_PATH=/PadelPerformanceTrainer/` y publica en `https://<usuario>.github.io/PadelPerformanceTrainer/`.
3. En el móvil, abre esa URL en Chrome → menú **⋮** → **Instalar aplicación**.

Las actualizaciones se aplican automáticamente al abrir la app con conexión; la página se recarga una vez y el progreso guardado se conserva, aunque un cronómetro en curso se reinicia. Para probar la build de producción en local:

```bash
BASE_PATH=/PadelPerformanceTrainer/ npm run build
npx vite preview --base /PadelPerformanceTrainer/
```

Con Node 25 o superior, ejecuta los tests con `NODE_OPTIONS=--no-experimental-webstorage npm test`: el `localStorage` nativo de Node oculta el de jsdom.

Los datos de cada dispositivo son independientes: usa **Exportar/Importar historial** para trasladarlos.

## Datos y funcionamiento

### Movilidad

**Movilidad** tiene su propia entrada en la navegación, independiente del plan semanal, con cinco rutinas que puedes iniciar por separado: **Activación general** (5 ejercicios), **Movilidad torácica y escapular** (3), **Movilidad de cadera** (7), **Cadena posterior y movilidad general** (5) y **Movilidad lumbar** (4, unos 6 minutos). No hay una opción de rutina general completa. Las duraciones son estimaciones, incluyen cambios de posición y no imponen un límite a las repeticiones.

Puedes consultar la técnica antes de pulsar **Empezar rutina**. Cada ejercicio incluye posición inicial, objetivo, respiración, errores habituales y adaptaciones. Los ejercicios por lado tienen dos series, una para cada lado; en movimientos alternos, se cuentan las repeticiones hacia cada lado. Las inclinaciones en paloma combinan 10 repeticiones y 30 segundos de estiramiento en cada lado.

Los ejercicios por tiempo tienen un temporizador por serie, con pausa, continuación, reinicio y cancelación. Al iniciarlo, añade 5 segundos de preparación; un pitido marca el inicio del tiempo indicado y otro avisa al terminar. Las series se marcan manualmente y no generan descansos automáticos. Solo hay un temporizador de movilidad: iniciar otro sustituye al anterior. Salir de la sección o cambiar de rutina cancela el temporizador sin borrar las marcas. **Reiniciar rutina** borra únicamente las marcas de la rutina seleccionada.

El progreso de cada rutina se conserva solo en memoria al navegar por la app y se pierde al recargar o cerrar. No se guarda en LocalStorage, no modifica una sesión de entrenamiento en curso ni se añade al historial o a las exportaciones.

Las fichas están en `src/data/mobilityExercises.ts` y reutilizan el modelo `Exercise` con metadatos de movilidad. Cada ejercicio incluye un esquema textual breve de tres pasos en lugar de una ilustración. Las dosis, categorías y estimaciones están en `src/data/mobilityRoutines.ts`, reutilizando `WorkoutExercise` y `WorkoutBlock`. No forman parte de los entrenamientos semanales.

### Entrenamiento e historial

Las sesiones activas, cargas, notas e historial se guardan en LocalStorage en el navegador actual. No se sincronizan entre dispositivos. El plan deportivo está separado de los componentes en `src/data/`.

Cualquier sesión puede hacerse cualquier día: si el lunes no pudiste entrenar, puedes hacerlo el martes, o saltarla y hacer la del miércoles. **Entrenar** muestra un selector con las tres sesiones y su estado (Hoy, Pendiente, Completada, En curso). Por defecto propone la sesión en curso; si no hay ninguna, la de hoy si está pendiente; después, la primera pendiente de la semana. **Semana** permite abrir cualquiera de ellas. Una sesión cuenta como completada si se ha registrado desde el lunes de la semana actual, sea cual sea el día. Solo puede haber una sesión en curso: hay que finalizarla antes de empezar otra.

Durante el entrenamiento, completar la última serie pliega automáticamente el ejercicio y deja visible su título. Pulsa el título para desplegarlo y revisar o corregir series, cargas y notas. Los ejercicios completados también aparecen plegados al reanudar la sesión; el progreso no se modifica al plegar o desplegar.

Los ejercicios con duración muestran **Empezar** y sus series se marcan manualmente. El temporizador añade 5 segundos de preparación: un pitido avisa al empezar el tiempo prescrito y otro al finalizarlo. Al marcar una serie con descanso, incluso la última, comienza automáticamente la cuenta atrás usando el máximo del rango indicado; los descansos mantienen su duración y no emiten esos pitidos. El descanso puede pausarse, reanudarse o reiniciarse; **Continuar** lo cierra en cualquier momento sin desmarcar la serie. Para corregirla, desmárcala manualmente: si su descanso sigue activo, también se cerrará. El cronómetro de ejercicio puede pausarse, reanudarse, reiniciarse o cancelarse. Hay un único cronómetro: iniciar otro sustituye al anterior sin modificar su serie. El tiempo sigue avanzando mientras la pestaña está en segundo plano, pero el cronómetro se cancela al salir de Entrenar o recargar; las series guardadas permanecen intactas.

En **Historial → Exportar historial** puedes descargar las sesiones completadas, incluidas sus series, cargas y notas, como JSON. **Importar historial** permite trasladarlas a otro navegador o recuperar una copia: combina por `id`, conserva las sesiones locales en caso de conflicto y omite identificadores repetidos en el archivo. También omite una sesión cuyo identificador coincida con la sesión en curso; esta nunca se modifica ni se exporta. Tras importar, el historial se ordena de más reciente a más antiguo.

El archivo usa `format: "padel-performance-trainer-history"`, `version: 1`, `exportedAt` (fecha ISO UTC) y `sessions` (lista de `WorkoutSession` completadas). Se valida el archivo completo antes de guardar: JSON o versiones inválidas, fechas o registros incompletos y entrenamientos o ejercicios desconocidos se rechazan sin modificar los datos locales. Si falla el guardado, se muestra un error y se conserva el historial previo. La copia contiene datos personales de entrenamiento: guárdala en un lugar de confianza.

Las 35 ilustraciones del catálogo se muestran tanto antes de empezar como durante una sesión en curso. Pulsa una imagen para verla completa en otra pestaña. Las imágenes son orientativas, no una validación profesional de la técnica: si su texto indica otra dosis, prevalecen las series, repeticiones y descansos de la app.

La sección **Ejercicios** permite consultar el catálogo completo, buscar por nombre, capacidad o material y desplegar la técnica y las recomendaciones de seguridad. Los ejercicios sin imagen se muestran como «Ilustración pendiente». Para ampliar la biblioteca, añade un registro en `src/data/exercises.ts` y, si tiene ilustración, indica su `imageFileName` y guarda el WebP en `public/images/exercises/`; aparecerá automáticamente en el catálogo. Las dosis y los bloques de cada sesión se definen por separado en `src/data/trainingPlan.ts`.

La sesión del jueves incluye descansos automáticos de 30–45 s entre series de activación y core. La movilidad final no lleva descanso entre series.

En **Señal visual izquierda/derecha**, cada serie dura 30 segundos. Pulsa **Empezar** para iniciar la cuenta atrás; tras los 5 segundos de preparación, la primera señal aparece al comenzar los 30 segundos efectivos. Las siguientes aparecen a intervalos aleatorios de 1,2 a 2,2 segundos, verde para desplazarse a la derecha y rojo para ir a la izquierda. Las señales se detienen al pausar y continúan con una nueva señal al reanudar.

En **Señal auditiva y desplazamiento**, pulsa **Empezar señales** y espera el pitido para salir hacia delante. Vuelve al inicio y pulsa **Preparar siguiente señal** cuando estés listo: el siguiente pitido llegará tras una espera aleatoria de 1,2 a 2,2 segundos. Tras las cinco señales, marca la serie para iniciar el descanso. Mantén el sonido activado; cancelar, plegar el ejercicio o iniciar otro cronómetro detiene las señales pendientes.
