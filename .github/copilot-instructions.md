# Instrucciones para Copilot

## Comandos

- Instalar dependencias: `npm ci`
- Desarrollo: `npm run dev`
- Build (incluye `tsc -b`): `npm run build`
- Suite de tests: `npm test`
- Un archivo: `npm test -- src/services/storage.test.ts`
- Un test por nombre: `npm test -- src/services/storage.test.ts -t "restores active sessions"`
- Modo watch: `npm run test:watch`

No hay un script de lint definido en `package.json`. Con Node 25 o superior, ejecuta los tests con `NODE_OPTIONS=--no-experimental-webstorage npm test` para que Node no oculte el `localStorage` de jsdom.

## Arquitectura

- Es una SPA mobile-first React 18 + TypeScript estricto, compilada con Vite. `src/App.tsx` coordina la navegación por páginas y conecta las vistas con `useTrainingSession`; no hay router ni backend.
- `src/types/` define los modelos compartidos. `src/data/exercises.ts` contiene el catálogo descriptivo de ejercicios y `src/data/trainingPlan.ts` define las tres sesiones semanales mediante referencias `exerciseId`; las dosis y el orden pertenecen al plan, no a las vistas.
- `src/hooks/useTrainingSession.ts` gestiona el ciclo de vida de una sesión y delega la persistencia a `src/services/storage.ts`. El estado persistido usa la clave `padel-performance-trainer` y el esquema `version: 1`; el almacenamiento valida los datos al leerlos.
- `src/services/historyTransfer.ts` valida copias JSON de historial y las combina con el historial local por identificador. La sesión activa no forma parte del historial importado ni exportado.
- Movilidad es una sección separada: comparte tipos y tarjetas de ejercicio, pero sus rutinas están en `src/data/mobilityRoutines.ts` y su progreso solo vive en memoria. Los temporizadores también son transitorios; no persistas su cuenta atrás.
- `vite.config.ts` configura Vitest con jsdom y el plugin PWA. `BASE_PATH` permite compilar para GitHub Pages; el workflow de Pages ejecuta `npm ci`, `npm test` y `npm run build`.

## Convenciones propias del proyecto

- Mantén el contenido visible en español y los identificadores de código en inglés. Sigue los tipos existentes; `WorkoutExercise.target.kind` distingue objetivos por repeticiones, duración o instrucciones.
- Conserva separadas las descripciones del catálogo (`exercises.ts`) y las prescripciones (`trainingPlan.ts` o `mobilityRoutines.ts`). Si añades un ejercicio, usa un `id` estable y actualiza cada catálogo y plan que lo referencie; añade imágenes solo cuando el recurso corresponda realmente al ejercicio.
- El plan de entrenamiento es contenido deportivo revisado, no una decisión de interfaz: no cambies ejercicios, dosis, objetivos ni progresiones sin aprobación explícita. Consulta `docs/Padel_Performance_Trainer_MVP_v1.md` para los criterios funcionales y de seguridad.
- Trata LocalStorage como entrada no confiable. Conserva la validación del esquema, los errores visibles y el estado anterior si una escritura falla; no reemplaces datos dañados ni incompatibles con un estado vacío de forma silenciosa. Si cambia el formato persistido o de exportación, considera compatibilidad y pruebas de migración.
- Los temporizadores y las marcas de movilidad tienen reglas de ciclo de vida propias; consulta la sección pertinente de `README.md` antes de cambiar cuándo se cancelan, qué progreso se conserva o qué datos llegan al historial.
- Los tests usan Vitest y React Testing Library; siguen junto al código o en el mismo subárbol. Para UI, usa queries accesibles (`getByRole`, `getByLabelText`) y prueba los flujos observables, incluidos los errores de persistencia cuando corresponda.
- La interfaz y estilos globales se encuentran en `src/pages/`, `src/components/` y `src/styles.css`. Mantén la navegación y el diseño responsive dentro de los patrones actuales.
