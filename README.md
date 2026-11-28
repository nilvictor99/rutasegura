# RutaSegura

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/Offline-first-2f7d31?logo=pwa&logoColor=white)
![Tests](https://img.shields.io/badge/Vitest+%20Playwright-6d28d9?logo=vitest&logoColor=white)

> Simulador de evaluación para la **licencia de conducir Clase A – Categoría I** del MTC Perú.
> Estudia con el balotario oficial, practica por tema, entrena lectura atenta con trampas y
> revisa tu evolución. Funciona sin conexión y guarda tu progreso en el navegador.

---

## ¿Qué es y para qué sirve?

RutaSegura es una **PWA de estudio** que reproduce la experiencia de un examen de manejo sin
necesidad de backend ni conexión. Sirve para:

- **Simular el examen oficial** con tiempo configurable y umbral de 35/40 respuestas correctas.
- **Practicar por tema**, con la respuesta correcta visible apenas respondes.
- **Detectar descuidos** con preguntas trampa etiquetadas como entrenamiento no oficial.
- **Repasar fallos** registrados en el dashboard de estadísticas.
- **Medir tu progreso**: intentos, precisión por tema, evolución y errores por familia de señal (R/P/I).

No es una aplicación oficial del MTC y no garantiza la aprobación del examen real.

## ¿Qué tiene?

- Banco oficial de preguntas con opciones, tema, dificultad, etiquetas y banderas de calidad.
- Cuatro modos de estudio con generación determinista mediante semilla (PRNG Mulberry32).
- Cronómetro con anillo de progreso, avisos en el último minuto y entrega automática.
- Navegador de preguntas con estados: respondida, marcada, pendiente y actual.
- Reanudación de un examen en curso tras recargar (sessionStorage).
- Resultados con detalle por tema, revisión pregunta por pregunta y estadísticas de trampa.
- Dashboard con gráficas Recharts y métricas por familia de señal.
- Biblioteca de 15 señales de tránsito con filtro R/P/I.
- Tema claro, oscuro o del sistema, persistido y sin flash inicial.
- Instalable como PWA: precaché de assets y funcionamiento offline.

## ¿Cómo lo hace?

```mermaid
flowchart LR
  A[PDF del balotario MTC] -->|data-pipeline| B[bank.v1.json]
  B --> C[Zustand: sesión y respuestas]
  D[traps.v1.json] --> C
  C --> E[Examen / Trampa / Práctica / Repaso]
  E --> F[Resultados y dashboard]
  C --> G[(IndexedDB: intentos, respuestas y stats)]
  C --> H[(sessionStorage: sesión reanudable)]
  F --> G
```

1. **Datos:** el pipeline Python extrae el PDF, normaliza las preguntas y genera los JSON
   versionados. El runtime solo consume `bank.v1.json` y `traps.v1.json`; no hay APIs externas.
2. **Selección:** `generator`/`shuffleSeed` barajan con una semilla; el modo oficial estratifica
   por tema, el modo repaso filtra por preguntas falladas y las opciones con `shuffleSafe: false`
   se respetan.
3. **Respuesta:** cada respuesta actualiza el store, acumula tiempo por pregunta y avanza
   automáticamente (excepto en la última).
4. **Corrección:** `scoreExam` y `EXAM_CONFIG` aplican el umbral por modo; se guardan intento,
   respuestas y estadísticas en IndexedDB para alimentar el dashboard.
5. **Entrega:** el usuario confirma o el temporizador agota el tiempo; la pantalla de resultados
   muestra el puntaje y el detalle por tema.

### Modos y reglas

<!-- AUTO:modes -->
| Modo | Preguntas | Umbral | Tiempo | Feedback |
| --- | --- | --- | --- | --- |
| Oficial | 40 | 35 correctas | 40 min (configurable) | al finalizar |
| Práctica | 20 | 70% orientativo | sin límite | inmediato |
| Trampa | 10 | 70% orientativo | 20 min | al finalizar |
| Repaso | 20 | 70% orientativo | sin límite | al finalizar |

Temas con más preguntas: `general` (123), `definiciones_via` (21), `licencias_puntos_sanciones` (11), `semaforos` (10), `limites_velocidad` (9).
<!-- /AUTO:modes -->

### Estado real del banco

<!-- AUTO:metrics -->
| Métrica | Valor actual |
| --- | --- |
| Preguntas del balotario | 200 |
| Preguntas trampa | 10 (6 tipos) |
| Temas distintos | 14 |
| Preguntas con baraja segura | 97/200 |
| Preguntas con imagen | 0/200 |
| Preguntas marcadas como incompletas | 3/200 |
| Archivos de tests unitarios | 10 |
| Casos de test unitarios | 61 |
<!-- /AUTO:metrics -->

## Inicio rápido

Requisitos: **Node.js 20+** y npm.

```bash
npm ci
npm run dev
```

Abre <http://localhost:5173>. Para levantar con Docker:

```bash
docker compose up --build
```

También puedes usar `./scripts/start.sh normal dev` (detecta puertos libres y puede limpiar caché)
o `./scripts/start.sh docker build` para servir el build con Nginx.

## Comandos

<!-- AUTO:scripts -->
| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Vite, puerto 5173) |
| `npm run build` | Verificación de tipos + build de producción |
| `npm run preview` | Sirve `dist/` localmente |
| `npm run test` | Tests unitarios con Vitest |
| `npm run test:ui` | Interfaz interactiva de Vitest |
| `npm run lint` | ESLint con tipos y cero advertencias |
| `npm run lint:fix` | ESLint con correcciones automáticas |
| `npm run format` | Formatea `src/` con Prettier |
| `npm run format:check` | Verifica el formato de `src/` |
| `npm run validate:bank` | Valida integridad del banco de preguntas |
| `npm run docs:generate` | Regenera las secciones automáticas del README |
| `npm run docs:check` | Falla si el README está desactualizado |
| `npm run check:all` | Lint + formato + tests + documentación |
| `npm run prepare` | Instala los hooks de Husky |
<!-- /AUTO:scripts -->

## Stack

<!-- AUTO:stack -->
| Capa | Tecnologías |
| --- | --- |
| Interfaz | React 18.3.1, TypeScript 5.5.4, Vite 5.4.2, Tailwind CSS 3.4.7 |
| Estado y datos | Zustand 4.5.5, Dexie/IndexedDB 3.2.7, Zod 3.23.8 |
| Visualización | Recharts 2.12.7, Framer Motion 11.3.8, Lucide 0.408.0 |
| Offline | vite-plugin-pwa 0.20.0 (Service Worker) |
| Calidad | Vitest 2.0.5, Playwright 1.65.1, ESLint, Prettier, Husky |
<!-- /AUTO:stack -->

## Estructura

```text
src/
├── components/       # UI reutilizable (botones, diálogos, timer, tarjetas)
│   └── exam/         # Pantallas y piezas del examen
├── config/           # Reglas de cada modo (EXAM_CONFIG)
├── data/             # Esquemas Zod + bancos JSON versionados
├── features/
│   ├── dashboard/    # KPIs y gráficas
│   ├── exam/         # Store Zustand, scoring y persistencia
│   ├── library/      # Biblioteca de señales
│   └── settings/     # Tema y tiempo límite
├── lib/              # Dexie, PRNG, barajado y validadores
└── App.tsx           # Navegación por vistas y layout
data-pipeline/        # Extracción y limpieza del PDF (Python)
scripts/              # Arranque, validación, README dinámico e iconos PWA
tests/e2e/            # Flujos con Playwright
```

## Tests y calidad

<!-- AUTO:tests -->
**61 casos unitarios** (Vitest + Testing Library) y **2 flujos E2E** (Playwright).

| Archivo | Casos |
| --- | --- |
| `src/components/exam/ProgressIndicator.test.tsx` | 4 |
| `src/components/exam/QuestionNavigator.test.tsx` | 6 |
| `src/components/exam/QuestionOption.test.tsx` | 6 |
| `src/components/exam/Timer.test.tsx` | 2 |
| `src/features/exam/generator.test.ts` | 6 |
| `src/features/exam/persistence.test.ts` | 3 |
| `src/features/exam/scoring.test.ts` | 6 |
| `src/lib/exam-validator.test.ts` | 19 |
| `src/lib/prng.test.ts` | 4 |
| `src/lib/shuffle.test.ts` | 5 |

Ejecuta `npm test` para la suite unitaria y `npx playwright test` para la suite E2E.
<!-- /AUTO:tests -->

`./scripts/start.sh` y los workflows de CI pueden usar `npm run check:all` como puerta única.

## Privacidad y descargo legal

- Todo se procesa **localmente**: no hay cuentas, telemetría ni servidores propios.
- El progreso vive en IndexedDB y sessionStorage del navegador; limpiar los datos del sitio lo borra.
- Herramienta de estudio independiente, **no afiliada al MTC**. El umbral oficial debe
  confirmarse siempre con la normativa vigente.

---

> ¿Cambiaste el banco, los scripts o las dependencias? Ejecuta `npm run docs:generate` para
> actualizar este README. `npm run docs:check` falla si las secciones automáticas quedaron viejas.
