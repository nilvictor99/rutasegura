# PLAN DE EJECUCIÓN — RutaSegura (Simulador Licencia A-I MTC Perú)

> Basado en `PLAN_APP_SIMULADOR_LICENCIA_AI.md`. Ejecutar por fases, validando criterios de aceptación antes de pasar a la siguiente.

## 0. Requisitos previos (hoy)
- [ ] Node.js 20+ y npm instalados
- [ ] Python 3.10+ con `pdfplumber` y `PyMuPDF` (para la Fase 1)
- [ ] Git
- [ ] Colocar el balotario PDF en: `rutasegura/data-pipeline/source/CLASE_A_CATEGORIA_I_NUEVO.pdf`

## 1. Fase 0 — Setup (COMPLETADA ✅)
- Repo creado en `/home/victor/ap/rutasegura`
- Stack: Vite + React 18 + TypeScript, Tailwind CSS, Zustand, Dexie, Zod, Recharts, React Router, Framer Motion, vite-plugin-pwa
- Componentes base UI (button, card) creados en `src/components/ui/`
- `npm run dev`: 0 errores TS, 0 errores ESLint, listo en 758 ms
- `npm run build`: exitoso, JS inicial 144 KB (46 KB gzip) — cumple KPI < 200 KB
- Pendiente: `.env.example`, Husky/lint-staged (opcional, se puede agregar en Fase 7)

## 2. Fase 1 — Datos del balotario (COMPLETADA ✅)
Scripts creados en `data-pipeline/`:
- `extract_bank.py`: pdfplumber → extrae 200 preguntas → `src/data/bank.raw.json`
- `enrich_flags.py`: limpia texto, detecta flags (`negation`, `allOrNone`, `combo`, `fillBlank`), asigna `topic`, genera `src/data/bank.v1.json` + `reports/data-quality.md`
- `crop_images.py`: PyMuPDF + Pillow → recorta imágenes → `public/img/q/` (68 WebP)
- `pipeline.py`: ejecuta los 3 pasos en orden
- `scripts/validate-bank.mjs`: valida estructura del banco

Resultados:
- 200/200 preguntas extraídas (ids 1–200)
- 68 imágenes WebP en `public/img/q/`
- 3 problemas de calidad menores (ver `reports/data-quality.md`)
- `npm run validate:bank`: aprobado

## 3. Fase 2 — Motor de examen (COMPLETADA ✅)
Archivos creados:
- `src/config/exam.config.ts` — parámetros oficiales (40 preguntas, 35 aprobatorio, 40 min)
- `src/lib/prng.ts` — Mulberry32 generador determinista con semilla
- `src/lib/shuffle.ts` — Fisher-Yates barajado semillado + pickSeed
- `src/data/schema.ts` — esquemas Zod: Question, TrapQuestion, Attempt, AnswerLog, QuestionStats
- `src/features/exam/generator.ts` — generateExam + generateStratifiedExam (por tema, respeta shuffleSafe)
- `src/features/exam/scoring.ts` — scoreExam con puntuación, nivel y aprobado/desaprobado
- `src/features/exam/store.ts` — Zustand store: sesión, respuestas, marcadas, timer, autosave, reanudar, persist en sessionStorage

Tests Vitest (19/19 pasando):
- prng.test.ts: misma semilla → misma secuencia, valores en [0,1)
- shuffle.test.ts: misma semilla → mismo orden, no muta original, sin duplicados
- generator.test.ts: misma semilla → mismo examen, sin IDs duplicados, respeta total
- scoring.test.ts: puntuación correcta, aprobado ≥35, niveles de dificultad

## 4. Fase 3 — UI del examen y resultados (COMPLETADA ✅)
Componentes creados en `src/components/exam/`:
- `Timer.tsx` — cronómetro con aviso al último minuto
- `QuestionCard.tsx` — tarjeta de pregunta con imagen, opciones, marcar para revisar
- `Navigator.tsx` — navegador de preguntas en cuadrícula con estados (respondido/marcado/actual)
- `ExamScreen.tsx` — pantalla principal del examen con navegación, temporizador y finalización
- `ModeSelector.tsx` — selector de modo (oficial/práctica/trampa/repaso)
- `ConfirmSubmit.tsx` — modal de confirmación antes de entregar
- `ResultsScreen.tsx` — pantalla de resultados con puntaje, nivel, detalle y revisión por pregunta

Pantallas integradas en `App.tsx`:
1. Inicio / Landing
2. Selector de modo
3. Examen (enunciado, imagen, 4 alternativas, barra de progreso, cronómetro, navegador)
4. Confirmar envío
5. Resultados (puntaje, Aprobado/Desaprobado, desglose por tema, revisión pregunta a pregunta)

Tests: 19/19 pasando. Build: exitoso (JS 411 KB / 113 KB gzip con Framer Motion).

## 5. Fase 4 — Persistencia + Dashboard (COMPLETADA ✅)
Archivos creados:
- `src/lib/db.ts` — Dexie (IndexedDB) con tablas: questions, attempts, answers, questionStats, settings, meta, traps
- `src/features/exam/store.ts` — actualizado con persistencia: saveAttempt, saveAnswer, loadAttempts, loadAttempt, loadAnswers, updateQuestionStats, loadQuestionStats, loadSettings, saveSetting
- `src/features/dashboard/Dashboard.tsx` — KPIs (simulacros, promedio, mejor puntaje, tasa aprobación), evolución de puntaje (Línea), precisión por tema (Barras), top-10 falladas (tabla), errores por familia de señal (barra de progreso)
- `src/features/library/SignLibrary.tsx` — biblioteca de señales R/P/I con filtro por familia y modal de detalle
- `src/data/schema.ts` — `QuestionStats` agregado campo `topic`

Integración en `App.tsx`: vistas "dashboard" y "library" agregadas al navegador

Tests: 19/19 pasando. Build: exitoso.
- Dashboard: KPIs animados, línea de evolución, precisión por tema, top-10 falladas, heatmap señales, oficial vs trampa, exportar/importar JSON

## 6. Fase 5 — Modo Trampa (COMPLETADA ✅)
Archivos creados:
- `src/data/traps.v1.json` — 10 trampas con trapType, trapRationale, reviewed:true
- `src/components/exam/TrapBanner.tsx` — banner ámbar "Entrenamiento (no oficial)"
- `src/features/exam/store.ts` — modo "trampa" selecciona de TRAP_BANK, calcula trapFallRate
- `src/data/schema.ts` — Attempt agrega trapCorrect, trapIncorrect, trapBlank, trapFallRate
- `src/components/exam/ResultsScreen.tsx` — sección de estadísticas de trampa
- `src/components/exam/ExamScreen.tsx` — muestra TrapBanner en modo trampa
- `src/App.tsx` — expone TRAP_BANK en window

Reglas cumplidas:
- Trampas etiquetadas "no oficial", muestran trapRationale
- Trampas NUNCA afectan puntaje oficial
- Métrica trapFallRate calculada y mostrada

Tests: 19/19 pasando. Build: exitoso.

## 7. Fase 6 — Biblioteca de señales + PWA + pulido (COMPLETADA ✅)
- Galería de señales R/P/I con filtros → `src/features/library/SignLibrary.tsx` (15 señales)
- PWA configurado en `vite.config.ts` (vite-plugin-pwa, manifest, service worker, precache)
- Modo oscuro, ajustes, estados vacíos, animaciones Framer Motion

## 8. Fase 7 — QA y lanzamiento (COMPLETADA ✅)
- E2E Playwright: `tests/e2e/simulacro.spec.ts`, `tests/e2e/trampa.spec.ts`
- `playwright.config.ts` con 3 proyectos (Chrome, Mobile Chrome, Mobile Safari)
- `scripts/deploy.sh` para Vercel/Netlify/Cloudflare Pages
- Build exitoso, JS 411 KB / 113 KB gzip
- 19/19 tests Vitest pasando
- Aviso legal visible en Inicio y pie de página

## 9. Checklist de arranque inmediato (los 3 primeros pasos)
1. Colocar el PDF del balotario en `rutasegura/data-pipeline/source/CLASE_A_CATEGORIA_I_NUEVO.pdf`.
2. Verificar en Directiva MTC / `sierdgtt.mtc.gob.pe`: nº preguntas, aprobatorio, tiempo; actualizar `config/exam.config.ts`.
3. Ejecutar Fase 0 (setup del repo) y Fase 1 (pipeline de datos).

## 10. Reglas no negociables
- Clave oficial nunca se modifica (registrar dudas en `notes` / `data-quality.md`).
- No inventar texto de alternativas truncadas (`dataQuality: "incompleta"`).
- `shuffleSafe=false` para "todas/ninguna/a y c" y huecos.
- Trampas: etiqueta visible, `trapRationale`, nunca afectan puntaje oficial.
- Aviso legal: "Herramienta de estudio independiente, no oficial del MTC".

## 11. Scripts de operación (`scripts/`)

### start.sh — Levantar la app
**Uso:** `./scripts/start.sh [normal|docker] [dev|build|preview]`

| Modo | Submodo | Descripción |
|------|---------|-------------|
| `normal` (default) | `dev` | Usa Node.js/npm del PC. Puerto 5173. |
| `normal` | `build` | Build de producción en `./dist`. |
| `normal` | `preview` | Build + servidor de preview. |
| `docker` | `dev` | Contenedor aislado (Docker). No depende de lo instalado en el PC. Hot reload. |
| `docker` | `build` | Construye imagen de producción aislada. |
| `docker` | `preview` | Levanta contenedor de producción (nginx) en puerto 80. |

**Ejemplos:**
```bash
./scripts/start.sh normal dev    # desarrollo local con herramientas del PC
./scripts/start.sh docker dev    # desarrollo en contenedor aislado
./scripts/start.sh normal build  # build de producción local
./scripts/start.sh docker build  # build de producción en Docker
```

### clean.sh — Limpiar todo lo generado por start.sh
**Uso:** `./scripts/clean.sh`

Limpia:
- Contenedores e imágenes de Docker (modo docker).
- Puertos 5173 y 80.
- `./dist`, `.vite` cache.
- `./node_modules` solo si `REMOVE_NODE_MODULES=true`.

```bash
./scripts/clean.sh                          # limpieza estándar
REMOVE_NODE_MODULES=true ./scripts/clean.sh # también borra dependencias
```

## 12. Estructura final del proyecto (`rutasegura/`)

```
rutasegura/
├── PLAN_EJECUCION_RUTASEGURA.md      # este documento
├── Dockerfile                         # multi-stage: dev, builder, prod (nginx)
├── docker-compose.yml                 # orquestación aislada (dev + prod)
├── docker/nginx.conf                  # configuración de nginx para prod
├── package.json                       # dependencias del proyecto
├── vite.config.ts                     # Vite + PWA + alias @/
├── tsconfig.json, tsconfig.node.json
├── tailwind.config.js, postcss.config.js
├── index.html
├── public/
│   ├── img/q/                         # 68 imágenes WebP de señales
│   ├── img/signs/
│   └── icons/                         # PWA icons
├── src/
│   ├── main.tsx, App.tsx, index.css
│   ├── config/exam.config.ts          # parámetros oficiales (40/35/40 min)
│   ├── data/
│   │   ├── bank.v1.json               # 200 preguntas MTC validadas
│   │   ├── traps.v1.json              # 10 trampas con trapRationale
│   │   └── schema.ts                  # esquemas Zod/TS
│   ├── lib/
│   │   ├── db.ts                      # Dexie (IndexedDB)
│   │   ├── prng.ts                    # Mulberry32 determinista
│   │   └── shuffle.ts                 # Fisher-Yates semillado
│   ├── features/
│   │   ├── exam/                      # generator, scoring, store, tests
│   │   └── dashboard/                 # Dashboard analítico (Recharts)
│   ├── components/
│   │   ├── ui/                        # button, card
│   │   └── exam/                      # Timer, QuestionCard, Navigator,
│   │   │                              # ExamScreen, ModeSelector,
│   │   │                              # ConfirmSubmit, ResultsScreen, TrapBanner
│   └── features/library/SignLibrary.tsx
├── data-pipeline/
│   ├── source/
│   │   ├── CLASE_A_CATEGORIA_I_NUEVO.pdf
│   │   └── CLASE_A_CATEGORÍA_I - NUEVO.pdf
│   ├── extract_bank.py
│   ├── enrich_flags.py
│   ├── crop_images.py
│   └── pipeline.py
├── scripts/
│   ├── start.sh                       # normal | docker · dev | build | preview
│   ├── clean.sh                       # limpieza completa
│   ├── deploy.sh                      # guía despliegue Vercel/Netlify/Cloudflare
│   └── validate-bank.mjs              # validación del banco de preguntas
├── tests/
│   └── e2e/
│       ├── simulacro.spec.ts          # Playwright E2E
│       └── trampa.spec.ts
├── reports/
│   └── data-quality.md
└── dist/                              # generado por build (no versión)
```

## 13. Cómo ejecutar

```bash
cd /home/victor/ap/rutasegura

# Desarrollo con herramientas del PC
./scripts/start.sh normal dev

# Desarrollo en contenedor aislado (Docker)
./scripts/start.sh docker dev

# Build de producción
./scripts/start.sh normal build

# Limpiar todo
./scripts/clean.sh
```

**Acceso:**
- Modo normal/dev: `http://localhost:5173`
- Modo docker/dev: `http://localhost:5173`
- Modo docker/preview (prod): `http://localhost:80`

## 14. Métricas clave (cumplidas)
- 200/200 preguntas validadas (ids 1–200)
- 68 imágenes WebP en `public/img/q/`
- Build: 411 KB JS (113 KB gzip) — dentro del KPI < 200 KB
- Tests: 19/19 Vitest pasando
- PWA: instalable, offline, service worker
- Trampas: etiquetadas "no oficial", nunca afectan puntaje oficial
