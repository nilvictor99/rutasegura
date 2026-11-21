# PLAN MAESTRO — Simulador de Evaluación de Conocimientos para Licencia de Conducir (Clase A – Categoría I)

> **Nombre sugerido:** `RutaSegura` · **Tipo:** Web App (PWA) · **Idioma:** Español (Perú)
> **Fuente de contenido:** Balotario oficial MTC – Clase A Cat. I (M1, M2, N1) — **200 preguntas**
> **Referencia oficial:** https://portal.mtc.gob.pe/transportes/terrestre/licencias/evaluacion-de-conocimientos.html
> **Simulador oficial de referencia (solo para observar flujo):** https://sierdgtt.mtc.gob.pe
> **Normativa del balotario:** R.D. N.º 5980-2017-MTC/15 y Directiva de "Tópicos de la Evaluación de conocimientos" (ambas enlazadas en la página del MTC).

---

## 0. Resumen ejecutivo

Construir una aplicación web que **simule el examen de conocimientos** para licencia A-I usando el **balotario real**, con:

1. **Exámenes aleatorios** generados desde el banco de 200 preguntas.
2. **Puntuación dinámica** y corrección automática, con aprobado/desaprobado configurable.
3. **Dashboard analítico** que mide en qué preguntas, temas y tipos de señal se falla más.
4. **Modo "Preguntas Trampa"**: preguntas de alta dificultad/engañosas para entrenar atención (claramente marcadas como **no oficiales**).
5. **Interfaz estética, estable y rápida**, funcional en celular, sin necesidad de backend en el MVP (offline-first).

### Objetivos medibles (KPIs)

| KPI | Meta |
|---|---|
| Carga inicial (LCP) en 4G | < 2.0 s |
| Tamaño JS inicial (gzip) | < 200 KB |
| Lighthouse (Perf / A11y / Best Practices / PWA) | ≥ 90 / ≥ 95 / ≥ 95 / ✔ |
| Preguntas del banco cargadas y validadas | 200 / 200 |
| Funciona sin internet tras 1.ª carga | Sí |
| Tiempo para generar un examen | < 100 ms |

---

## 1. Alcance

### 1.1 MVP (Fases 1–4)
- Banco de 200 preguntas importadas, validadas y con imágenes de señales.
- Modos: **Simulacro oficial**, **Práctica libre por tema**, **Repaso de errores**, **Modo Trampa**.
- Cronómetro, navegación entre preguntas, marcar para revisar, resultados con explicación.
- Historial de intentos y **dashboard** de estadísticas.
- Persistencia local (IndexedDB), PWA instalable.

### 1.2 Post-MVP (Fase 5+)
- Cuentas de usuario y sincronización (Supabase/Firebase).
- Repetición espaciada (Leitner / SM-2).
- Ranking opcional, metas diarias y rachas.
- Otros balotarios (B-IIa, B-IIb, A-IIa, etc.) usando el mismo esquema de datos.
- Generación asistida de preguntas trampa con IA **con revisión humana**.

### 1.3 Fuera de alcance
- Reemplazar el examen oficial o emitir certificados.
- Contenido legal vinculante: la app es una **herramienta de estudio**.

---

## 2. Fuentes de datos y análisis del balotario (PDF subido)

### 2.1 Estructura del PDF
Tabla de 9 columnas por pregunta: `Nº · Tipo de materia · Clase/Categoría · Tema · Descripción · Alternativa 1–4 · Respuesta`.

- Total: **200 preguntas**, 21 páginas, 4 alternativas (a–d) cada una, respuesta en minúscula (`a|b|c|d`).
- Tipo de materia: `Materias generales`; clase/categoría: `AI`; tema único: *Reglamento de Tránsito y Manual de Dispositivos de Control de Tránsito*.
- **~67 preguntas dependen de imagen** (señales, marcas y gráficos).

### 2.2 Preguntas con imagen (a extraer del PDF)
`4, 9, 18, 28, 32, 33, 35, 50, 67, 93, 99, 100–148 (todas), 151, 181, 182, 187, 197, 199, 200`

> Algunas tienen más de una imagen (ej. 32 compara P-1A vs P-2A; 93, 99, 187, 197, 199, 200 son gráficos de situación).

### 2.3 Calidad de datos detectada (limpieza obligatoria)
| Problema | Dónde | Acción |
|---|---|---|
| Caracteres corruptos `¿…¿` en lugar de comillas | P3 (`¿prohibido voltear a la izquierda¿`), P194 (`¿U¿`) | Reemplazar por comillas “ ” |
| Alternativas **truncadas** | P87 (alt. c: "…a velocidad no mayor a"), P153 (alt. b: "…siempre y") | Marcar `dataQuality: "incompleta"`; **no inventar texto**; revisar contra el PDF original R.D. 5980-2017 |
| Pregunta con espacios en blanco `____` | P7, 72, 82, 154, 158, 162, 167, 179, 189, 198 | Conservar y renderizar como hueco visual |
| Enunciado que pide la **incorrecta** | P159 | Etiquetar `negation: true` |
| Alternativas "Todas / Ninguna / a y c" | decenas | Etiquetar `dependsOnOptions: true` → **no barajar opciones** |
| Analogía | P180 | Tipo `analogy` |
| Typos menores | P11 ("¿CEDA EL PASO?"), P198 ("Las ____canalizadoras"), P162 ("carretereras") | Corregir solo ortografía, guardar texto original en `rawText` |

> **Regla de oro:** la clave de respuesta oficial **nunca se modifica**. Si se sospecha un error, se registra en `notes` y se reporta; no se corrige en silencio.

### 2.4 Taxonomía temática propuesta (tentativa; refinar con script + revisión manual)

| Tema (`topic`) | Preguntas (aprox.) |
|---|---|
| Semáforos | 6, 7, 8, 10, 11, 12, 16, 71, 132, 184 |
| Señales reglamentarias (R) | 3, 4, 9, 18, 100, 101, 103–114, 148 |
| Señales preventivas (P) | 28, 32, 50, 67, 102, 115–139, 151, 181, 182 |
| Señales informativas (I) y guías | 140–147, 177 |
| Marcas en el pavimento | 5, 51, 72, 84, 90–93, 97, 99, 179, 183, 197–200 |
| Límites de velocidad | 20, 21, 33, 54–59, 74, 105, 160 |
| Preferencia de paso e intersecciones | 15, 25, 26, 30, 31, 35–37, 41, 70, 78, 80, 96, 187 |
| Adelantamiento y carriles | 13, 14, 38, 82, 89, 99 |
| Documentos, SOAT e inspección técnica | 19, 23, 24, 40, 62–64, 171, 172 |
| Licencias, puntos y sanciones | 45–47, 60, 61, 154–157, 174–176, 178 |
| Alcohol, drogas y somnolencia | 39, 60, 61, 94, 173, 186 |
| Luces, bocina y señales de maniobra | 22, 29, 34, 42, 44, 68, 69, 83, 98, 162, 168, 194, 195 |
| Estacionamiento y detención | 17, 52, 163, 164, 169 |
| Definiciones de la vía | 48, 49, 189–191, 198 |
| Conducción segura y factores humanos | 149, 150, 153, 185, 188, 193 |
| Accidentes y emergencias | 27, 65, 70, 170 |

> Cada pregunta puede tener **`topic` principal** y **`tags` secundarios** (ej. `["R-6","giro","prohibicion"]`).

---

## 3. Reglas del examen oficial (parametrizables)

> ⚠️ **No hardcodear.** Guardar en `config/exam.config.ts` y **verificar** contra la Directiva de Tópicos y el simulador oficial (`sierdgtt.mtc.gob.pe`) antes de publicar.

```ts
export const EXAM_CONFIG = {
  official: {
    totalQuestions: 40,      // VERIFICAR en Directiva MTC
    passingScore: 35,        // VERIFICAR en Directiva MTC
    timeLimitMinutes: 40,    // VERIFICAR; ajustable
    allowBackNavigation: true,
    allowMarkForReview: true,
  },
  practice: { totalQuestions: 20, timeLimitMinutes: null, showFeedbackImmediately: true },
  traps:    { totalQuestions: 15, timeLimitMinutes: 20,   showFeedbackImmediately: false },
  review:   { totalQuestions: 20, source: "failedQuestions" },
};
```

---

## 4. Stack tecnológico y decisiones (ADR)

### 4.1 Stack recomendado

| Capa | Tecnología | Motivo |
|---|---|---|
| Build / Framework | **Vite + React 18 + TypeScript** | Rápido, ligero, SPA/PWA simple |
| Estilos | **Tailwind CSS** | Base común de todas las librerías de UI elegidas |
| Componentes base | **shadcn/ui** (Radix) | Formularios, tablas, diálogos, tabs, accesibilidad probada |
| Microinteracciones | **Magic UI** + **Framer Motion (`motion`)** | Animaciones pulidas (números animados, confeti de aprobado, shimmer, bordes animados) |
| Componentes dinámicos extra | **FlyonUI** *(opcional, ver 4.2)* | +800 componentes Tailwind con plugins JS |
| Estado | **Zustand** | Mínimo, sin boilerplate, ideal para sesión de examen |
| Persistencia | **Dexie (IndexedDB)** | Historial grande, consultas, offline |
| Gráficos | **Recharts** (vía `shadcn/ui charts`) | Dashboard consistente con el tema |
| Validación | **Zod** | Validar el JSON del banco y los intentos |
| Ruteo | **React Router** | Rutas simples |
| PWA | **vite-plugin-pwa (Workbox)** | Instalable y offline |
| Testing | **Vitest + Testing Library + Playwright** | Unitario, componentes, E2E |
| Calidad | ESLint, Prettier, Husky, lint-staged | Estabilidad |
| Despliegue | **Vercel / Netlify / Cloudflare Pages** | Gratis, CDN |
| Extracción de datos (script único) | **Python + pdfplumber + PyMuPDF** | Tablas + recorte de imágenes |

### 4.2 ADR-001: Cómo combinar FlyonUI, Magic UI y shadcn/ui
- **shadcn/ui** y **Magic UI** son ambos **React + Tailwind (+ Framer Motion)**: se integran sin fricción (copiar componentes al repo).
- **FlyonUI** es un plugin de Tailwind con **clases propias y JS vanilla** (no componentes React nativos). Mezclarlo con shadcn puede duplicar estilos de botones/modales y complicar el theming.
- **Decisión recomendada:**
  1. **Base = shadcn/ui** (fuente única de verdad para tokens y componentes).
  2. **Acentos = Magic UI** (hero, contadores animados, resultados, badges).
  3. **FlyonUI = solo si falta un componente** concreto; usarlo detrás de un *wrapper* propio y con tokens alineados. Si en la Fase 2 no se necesita, **descartarlo** para mantener el bundle ligero.
  4. **Dummy.my** (https://dummy.my/) = **inspiración visual** antes de diseñar pantallas; no es dependencia.
- Todo componente copiado vive en `src/components/{ui,magic,ext}` para poder auditarlo.

### 4.3 ADR-002: Offline-first sin backend (MVP)
El banco es estático (200 preguntas) → se empaqueta como JSON versionado. Los intentos y estadísticas se guardan en IndexedDB. Backend solo en Fase 5.

---

## 5. Modelo de datos

### 5.1 Pregunta (`Question`)
```ts
type Option = { id: "a" | "b" | "c" | "d"; text: string };

type Question = {
  id: number;                       // N.º oficial 1..200
  statement: string;                // enunciado limpio
  rawStatement?: string;            // texto original del PDF
  options: Option[];                // 4 alternativas
  correct: "a" | "b" | "c" | "d";   // clave oficial (inmutable)
  topic: TopicId;                   // tema principal
  tags: string[];                   // ["R-6","giro-en-U",...]
  signCode?: string;                // "R-6", "P-33A", "I-14"...
  signFamily?: "R" | "P" | "I";
  images: { src: string; alt: string; role: "statement" | "option" }[];
  difficulty: 1 | 2 | 3;            // inicial heurística; luego dinámica
  shuffleSafe: boolean;             // false si hay "todas/ninguna/a y c"/huecos dependientes
  flags: {
    negation: boolean;              // "marque la incorrecta", "no es", "no está obligado"
    allOrNone: boolean;
    combo: boolean;                 // "a y c son correctas"
    fillBlank: boolean;
    similarTo?: number[];           // ids de preguntas/señales confundibles
  };
  explanation?: string;             // explicación didáctica (original, no oficial)
  dataQuality: "ok" | "incompleta" | "revisar";
  notes?: string;
  source: "MTC-balotario-AI";
};
```

### 5.2 Pregunta trampa (`TrapQuestion`) — **contenido original, no oficial**
```ts
type TrapQuestion = Omit<Question, "source"> & {
  source: "trampa-original";
  baseQuestionId: number;           // pregunta oficial de la que deriva
  trapType:
    | "negacion"            // invierte el enunciado ("¿cuál NO...?")
    | "casi-correcta"       // distractor con un solo detalle erróneo (número, plazo, lado)
    | "señal-gemela"        // confunde P-1A/P-2A, R-6/R-9, P-48/P-48A/P-48B
    | "todas-ninguna"       // la "d" es plausible pero falsa
    | "numero-engañoso"     // 30 vs 35 vs 40 km/h; 48 vs 72 vs 96 h; 12 vs 24 meses
    | "lectura-atenta"      // palabras clave: "únicamente", "siempre", "nunca", "salvo"
    | "contexto-visual";    // gráfico con detalle sutil
  trapRationale: string;            // por qué engaña (se muestra tras responder)
  reviewed: boolean;                // true solo si pasó revisión humana
};
```

### 5.3 Intento (`Attempt`) y respuesta (`AnswerLog`)
```ts
type Attempt = {
  id: string; mode: "oficial" | "practica" | "trampa" | "repaso";
  startedAt: number; finishedAt?: number; durationSec: number;
  total: number; correct: number; incorrect: number; blank: number;
  scorePct: number; passed: boolean | null;
  questionIds: number[]; configSnapshot: object; seed: string;
};

type AnswerLog = {
  attemptId: string; questionId: number; isTrap: boolean;
  selected: "a"|"b"|"c"|"d"|null; correct: boolean;
  timeMs: number; markedForReview: boolean; changedAnswer: number;
  topic: TopicId; at: number;
};

type QuestionStats = {   // agregado por pregunta
  questionId: number; seen: number; wrong: number; avgTimeMs: number;
  lastSeenAt: number; streakCorrect: number; box: 1|2|3|4|5; // Leitner
};
```

### 5.4 Tablas Dexie
`questions` (cache), `attempts`, `answers` (índices: `attemptId`, `questionId`, `topic`, `at`), `questionStats`, `settings`, `meta` (versión del banco).

---

## 6. Pipeline de extracción del balotario (Fase 1)

1. **Extraer tablas** con `pdfplumber` página por página → filas crudas.
2. **Unir** celdas partidas (alternativas multilínea) y normalizar espacios/saltos.
3. **Parsear alternativas** por regex `^[a-d]\)` → `options[]`.
4. **Limpiar** caracteres corruptos (`¿…¿`→“…”), conservando `rawStatement`.
5. **Detectar flags** automáticamente:
   - `negation`: /incorrecta|no es|no está|no debe|no está obligado|no constituye/i
   - `allOrNone`: /todas las alternativas|ninguna de las alternativas|todas son correctas/i
   - `combo`: /\b[a-d] y [a-d] son correctas\b/i
   - `fillBlank`: /_{3,}/
   - `shuffleSafe = !(allOrNone || combo || fillBlank)`
6. **Extraer código de señal** con regex `\b([RPI])-?\d+[A-Za-z]?(?:-\d)?\b` → `signCode`, `signFamily`.
7. **Recortar imágenes** con `PyMuPDF` (`page.get_images` o recorte por bounding box de la celda) → `public/img/q/{id}-{n}.webp` (WebP, ≤ 20 KB c/u, con `alt` descriptivo).
8. **Asignar `topic`/`tags`** con la tabla de §2.4 + revisión manual.
9. **Validar con Zod**: 200 ids únicos, 4 opciones, `correct ∈ {a,b,c,d}`, imágenes existentes para las 67 preguntas visuales.
10. **Generar** `src/data/bank.v1.json` + `reports/data-quality.md` (lista de pendientes: P87, P153, etc.).

**Criterios de aceptación:** `npm run validate:bank` pasa; reporte de calidad generado; 0 preguntas visuales sin imagen.

---

## 7. Lógica central

### 7.1 Generación de exámenes
- **PRNG con semilla** (`mulberry32`) + **Fisher–Yates** → reproducible (`seed` guardada en el intento para repetir examen).
- **Simulacro oficial:** 40 preguntas aleatorias **estratificadas** por tema (proporcional al peso del banco, mínimo 1 por tema grande) sin repetir.
- **Práctica por tema:** filtrar `topic`/`signFamily`.
- **Repaso de errores:** preguntas con `wrong > 0`, priorizando las de caja Leitner baja y las falladas recientemente.
- **Barajado de alternativas:** solo si `shuffleSafe === true`. Si no, orden original (las alternativas "Todas/Ninguna/a y c" perderían sentido).
- **Adaptativo (opcional):** peso de selección `w = 1 + 2·errorRate + recencyBoost − masteryPenalty`.

### 7.2 Puntuación
```
scorePct = correct / total * 100
passed   = correct >= passingScore          (solo en modo oficial)
```
- Configurable: puntos por acierto, penalización (por defecto **0**, el examen oficial no resta), tratamiento de en blanco = incorrecta.
- Nivel por rendimiento: *Crítico < 60 % · En riesgo 60–79 % · Casi listo 80–87 % · Listo ≥ 88 %*.
- **Índice de preparación** = media ponderada de los últimos 5 simulacros (peso mayor a los recientes) + cobertura del banco.

### 7.3 Repetición espaciada (Leitner simple)
Acierto → sube de caja (1→5); fallo → vuelve a caja 1. Intervalos sugeridos: 0 d · 1 d · 3 d · 7 d · 14 d.

### 7.4 Cronómetro
- Basado en `performance.now()` + timestamp absoluto (no se desfasa con pestañas inactivas).
- Se **guarda el progreso cada respuesta** (autosave) y permite **reanudar** tras recargar.
- Aviso a 5 min y 1 min; autoenvío al llegar a 0.

---

## 8. Modo "Preguntas Trampa"

### 8.1 Propósito
Entrenar **lectura atenta y discriminación fina** (señales parecidas, cifras, negaciones) para que el examen real se sienta más fácil.

### 8.2 Tres fuentes de trampas
1. **Trampas naturales del banco (automáticas):** preguntas ya marcadas por flags — `negation`, `allOrNone`, `combo`, `similarTo`. Ej.: P159 (afirmación incorrecta), P171 ("no está obligado a"), P95 ("no es una infracción"), P32/P133/P134 (señales gemelas), P54–P59/P74/P57 (cifras de velocidad: 30/35/40/60/80/100), P164/P175/P47/P61 (plazos y números).
2. **Trampas autoradas (manual, JSON versionado):** variantes escritas por ti, derivadas de una pregunta oficial. Ejemplos de patrones:
   - **Inversión:** "¿Cuál de las siguientes **NO** es una infracción?" a partir de P77.
   - **Casi correcta:** cambiar un solo dato en el distractor ("48 h" vs "72 h" vs "96 h").
   - **Señal gemela:** mostrar R-6 y R-9 (prohibido girar a la izquierda / giro en U permitido) y preguntar cuál corresponde.
   - **Cifra engañosa:** zona escolar 30 km/h con distractor 35 km/h (que aparece como opción en P74).
3. **Trampas generadas con IA (post-MVP, offline):** script que usa la API de Claude **en build time** para proponer variantes; **todas pasan revisión humana** (`reviewed: true`) antes de entrar al bundle. **Nunca** se llama a la IA en tiempo de ejecución del usuario.

### 8.3 Reglas de integridad
- Toda trampa lleva etiqueta visible **"Pregunta trampa · Entrenamiento (no oficial)"**.
- Las trampas **no cuentan** en el puntaje del simulacro oficial ni mezclan sus estadísticas (se registran con `isTrap: true`).
- Cada trampa muestra al final su **`trapRationale`** ("Te engañó porque…").
- La clave correcta de una trampa se deriva de la **norma/clave oficial**, nunca de suposiciones.
- Dificultad progresiva: Nivel 1 (negaciones) → Nivel 2 (cifras) → Nivel 3 (señales gemelas + gráficos).

### 8.4 Métrica propia: "Índice de caída en trampa"
`trapFallRate = trampasFalladas / trampasVistas`, desglosado por `trapType`.

---

## 9. Dashboard de analíticas

### 9.1 Tarjetas KPI (con números animados — Magic UI)
- Simulacros realizados · Promedio general · Mejor puntaje · Tasa de aprobación · Tiempo medio por pregunta · Racha de estudio · **Índice de preparación**.

### 9.2 Gráficos
| Gráfico | Tipo | Responde a |
|---|---|---|
| Evolución de puntaje por intento | Línea (con línea de aprobación) | ¿Estoy mejorando? |
| Precisión por tema | Barras horizontales / Radar | ¿Qué temas domino/debo reforzar? |
| **Top 10 preguntas más falladas** | Tabla ordenable + barras | ¿En qué preguntas más fallo? |
| Mapa de calor por familia de señal (R/P/I) y número | Heatmap | ¿Qué señales confundo? |
| Precisión Oficial vs Trampa | Barras agrupadas | ¿Caigo en trampas? |
| Caída en trampa por `trapType` | Radar | ¿Qué tipo de trampa me vence? |
| Tiempo por pregunta vs. acierto | Dispersión | ¿Fallo por apuro o por duda? |
| Distribución de cambios de respuesta | Histograma | ¿Cambio correctas por incorrectas? |
| Cobertura del banco | Anillo (vistas/200, dominadas/200) | ¿Cuánto me falta ver? |

### 9.3 Acciones desde el dashboard
- Botón **"Practicar mis 20 más falladas"**.
- Botón **"Reforzar tema débil"** (genera práctica filtrada).
- Filtros: rango de fechas, modo (oficial/práctica/trampa), tema.
- Tabla de falladas con enlace **"Ver pregunta + explicación"**.
- **Exportar/Importar** historial (JSON) como respaldo.

### 9.4 Consultas clave (Dexie)
```ts
// Más falladas
answers.where("correct").equals(0) → groupBy(questionId) → count → sort desc → top N
// Precisión por tema
answers.groupBy(topic) → correct/total
```

---

## 10. Pantallas y UX

| # | Pantalla | Contenido clave |
|---|---|---|
| 1 | **Inicio / Landing** | Hero animado, CTA "Empezar simulacro", estado (último puntaje, racha), aviso "no oficial" |
| 2 | **Selector de modo** | Tarjetas: Simulacro oficial · Práctica por tema · Modo Trampa · Repaso de errores |
| 3 | **Examen** | Enunciado, imagen (zoom), 4 alternativas, barra de progreso, cronómetro, navegador de preguntas (cuadrícula con estados), marcar, anterior/siguiente, finalizar |
| 4 | **Confirmar envío** | Resumen: respondidas / en blanco / marcadas |
| 5 | **Resultados** | Puntaje animado, Aprobado/Desaprobado, confeti si aprueba, desglose por tema, revisión pregunta a pregunta con explicación |
| 6 | **Dashboard** | Sección 9 |
| 7 | **Biblioteca de señales** | Galería filtrable R/P/I con significado (estudio previo) |
| 8 | **Historial** | Lista de intentos, reabrir resultados, repetir con misma semilla |
| 9 | **Ajustes** | Tema claro/oscuro, tamaño de texto, sonidos, parámetros del examen, exportar/importar, borrar datos |
| 10 | **Acerca de / Legal** | Fuentes, descargo, versión del banco |

### Principios de diseño
- **Mobile-first** (la mayoría estudiará desde el celular), botones ≥ 44 px.
- Imágenes de señales **grandes y con zoom**; `alt` descriptivo.
- Feedback inmediato solo en práctica; en oficial/trampa, al final.
- Modo oscuro por `prefers-color-scheme`; paleta sobria (azul institucional + ámbar de advertencia + verde/rojo con **icono además de color**).
- Microinteracciones con propósito (no saturar): transición entre preguntas, número animado en resultados, borde animado en CTA.

---

## 11. Arquitectura y estructura de carpetas

```
rutasegura/
├─ data-pipeline/                # scripts one-shot (Python)
│  ├─ extract_bank.py
│  ├─ crop_images.py
│  ├─ enrich_flags.py
│  └─ source/CLASE_A_CATEGORIA_I_NUEVO.pdf
├─ public/
│  ├─ img/q/                     # imágenes de preguntas (webp)
│  ├─ img/signs/                 # biblioteca de señales
│  └─ icons/                     # PWA
├─ src/
│  ├─ app/                       # rutas y layout
│  ├─ components/
│  │  ├─ ui/                     # shadcn
│  │  ├─ magic/                  # Magic UI
│  │  ├─ ext/                    # (opcional) FlyonUI envuelto
│  │  └─ exam/                   # QuestionCard, Timer, Navigator, ResultCard…
│  ├─ features/
│  │  ├─ exam/                   # store, generator, scoring
│  │  ├─ traps/                  # loader, rules, rationale
│  │  ├─ dashboard/              # queries, charts
│  │  ├─ library/                # biblioteca de señales
│  │  └─ settings/
│  ├─ data/
│  │  ├─ bank.v1.json
│  │  ├─ traps.v1.json
│  │  └─ schema.ts               # Zod
│  ├─ lib/                       # prng, shuffle, leitner, time, db (Dexie)
│  ├─ config/exam.config.ts
│  └─ styles/
├─ tests/ (unit, e2e)
└─ reports/data-quality.md
```

**Capas:** UI → *features* (casos de uso) → `lib` (puro, testeable) → `db`. La lógica de generación/puntuación **no importa React**.

---

## 12. Roadmap por fases (con entregables y criterios de aceptación)

### Fase 0 — Preparación (0.5 día)
- [ ] Repo, Vite+React+TS, Tailwind, shadcn/ui init, ESLint/Prettier, Husky.
- [ ] Tokens de tema (colores, radios, tipografía).
- [ ] Revisar Dummy.my y la UI del simulador MTC para decisiones de UX.
- ✅ *Aceptación:* `npm run dev` y `npm run build` limpios; CI básico.

### Fase 1 — Datos del balotario (2–3 días)
- [ ] Pipeline §6 completo, `bank.v1.json`, imágenes recortadas, Zod, reporte de calidad.
- [ ] Resolver P87 y P153 (alternativas truncadas) contra la R.D. 5980-2017.
- [ ] Marcar flags, topics, tags, `signCode`.
- ✅ *Aceptación:* 200/200 válidas; 67 visuales con imagen; tests de esquema pasan.

### Fase 2 — Motor de examen (3 días)
- [ ] PRNG + shuffle + generador estratificado + `shuffleSafe`.
- [ ] Store Zustand: sesión, respuestas, marcadas, timer, autosave, reanudar.
- [ ] Scoring configurable.
- ✅ *Aceptación:* tests unitarios ≥ 90 % en `lib/` y `features/exam`; mismo `seed` → mismo examen; sin duplicados.

### Fase 3 — UI del examen y resultados (4 días)
- [ ] Pantallas 1–5 con shadcn + acentos Magic UI.
- [ ] Zoom de imagen, navegador de preguntas, confirmación de envío.
- [ ] Resultados con revisión y explicación.
- ✅ *Aceptación:* flujo completo en móvil y desktop; teclado (1–4 / flechas) operativo; Lighthouse A11y ≥ 95.

### Fase 4 — Persistencia + Dashboard (4 días)
- [ ] Dexie + registro de `AnswerLog`/`QuestionStats`.
- [ ] Dashboard §9, filtros, "Practicar más falladas", exportar/importar.
- ✅ *Aceptación:* top-10 falladas y precisión por tema correctos contra datos sembrados de prueba.

### Fase 5 — Modo Trampa (3–4 días)
- [ ] Detección automática de trampas naturales.
- [ ] `traps.v1.json` con **mínimo 60 trampas revisadas** (≥ 8 por `trapType`).
- [ ] UI con etiqueta, niveles y `trapRationale`; métricas separadas.
- ✅ *Aceptación:* trampas nunca afectan el puntaje oficial; panel de "caída en trampa" funcional.

### Fase 6 — Biblioteca de señales, PWA y pulido (3 días)
- [ ] Galería de señales R/P/I con filtros.
- [ ] PWA offline, iconos, splash, actualización de versión del banco.
- [ ] Modo oscuro, ajustes, animaciones finales, estados vacíos/errores.
- ✅ *Aceptación:* instalable; funciona en modo avión; KPIs de §0 cumplidos.

### Fase 7 — QA y lanzamiento (2 días)
- [ ] E2E Playwright (simulacro completo, reanudar, trampa, dashboard).
- [ ] Pruebas en Android gama baja / iPhone / desktop.
- [ ] Textos legales, analítica de privacidad (opcional), despliegue.
- ✅ *Aceptación:* 0 bugs críticos; checklist de lanzamiento firmado.

### Fase 8 (opcional) — Nube y extensiones
Cuentas (Supabase), sincronización, ranking, más balotarios, generador IA de trampas con revisión humana.

---

## 13. Rendimiento, estabilidad y accesibilidad

**Rendimiento**
- Code-splitting por ruta; `lazy` para Dashboard y Recharts.
- Banco JSON cacheado (SW) y parseado una vez; imágenes WebP con `loading="lazy"` y `width/height`.
- Animaciones solo con `transform/opacity`; respetar `prefers-reduced-motion`.
- Evitar re-renders: selectores de Zustand, `memo` en tarjetas.

**Estabilidad**
- Autosave tras cada respuesta; *error boundaries*; migraciones Dexie versionadas.
- Validación Zod al cargar banco e importar historial (rechazar JSON corrupto).
- Versionado del banco (`bank.v1`, `v2`…) con migración de `QuestionStats`.

**Accesibilidad (WCAG 2.2 AA)**
- Navegación por teclado completa; foco visible; roles ARIA (`radiogroup`, `timer`, `progressbar`).
- Contraste ≥ 4.5:1; estados correcto/incorrecto con **icono + texto**, no solo color.
- Texto alternativo en cada señal; tamaño de fuente ajustable.
- Anuncios `aria-live` para cambios de tiempo crítico y resultado.

---

## 14. Estrategia de pruebas

| Nivel | Qué se prueba |
|---|---|
| Unitario | PRNG, shuffle, estratificación, `shuffleSafe`, scoring, Leitner, agregaciones del dashboard |
| Esquema | Todo el banco y las trampas contra Zod |
| Componentes | QuestionCard, Timer, Navigator, ResultCard |
| E2E | Simulacro completo → resultados → dashboard; reanudar tras recarga; modo trampa; offline |
| Contenido | Script que verifica que ninguna pregunta oficial fue alterada vs. el JSON original (hash por pregunta) |
| Manual | Revisión humana de las 67 imágenes y de cada trampa |

---

## 15. Legal, privacidad y ética de contenido

- Mostrar en Inicio y Acerca de: **"Herramienta de estudio independiente. No es una aplicación oficial del MTC ni garantiza la aprobación."**
- Citar la fuente (portal del MTC) y la versión/fecha del balotario; el balotario es publicado por el MTC para consulta pública.
- **Privacidad:** todos los datos quedan en el dispositivo (MVP). Sin cookies de terceros. Si se agrega analítica, que sea anónima y opcional.
- Las **preguntas trampa son contenido original** y deben distinguirse siempre de las oficiales.
- Revisar periódicamente el portal del MTC por **actualizaciones del balotario** (el archivo se identifica como "NUEVO") y actualizar `bank.vN`.

---

## 16. Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Extracción del PDF con errores (tablas partidas) | Alta | Alto | Validación Zod + revisión manual muestral (≥ 20 %) + reporte de calidad |
| Imágenes de baja resolución | Media | Medio | Extraer imagen embebida original; si falla, redibujar en SVG |
| Alternativas truncadas (P87, P153) | Cierta | Medio | Cotejar con R.D. 5980-2017; marcar `incompleta` hasta resolver |
| Mezclar demasiadas librerías de UI | Media | Medio | ADR-001: shadcn como base; FlyonUI opcional |
| Reglas oficiales distintas a las supuestas (40/35/tiempo) | Media | Alto | Parametrizar y verificar en Directiva antes de publicar |
| Trampas con clave errónea | Media | Alto | Revisión humana obligatoria + derivación de la clave oficial |
| Bundle pesado por animaciones | Media | Medio | Carga diferida, presupuesto de bundle en CI |
| Pérdida de datos locales | Baja | Medio | Exportar/importar JSON; sync en Fase 8 |

---

## 17. Definición de "Hecho" (DoD) global

- [ ] 200/200 preguntas validadas; 0 visuales sin imagen; pendientes documentados.
- [ ] Simulacro, práctica, repaso y trampa funcionando de punta a punta.
- [ ] Dashboard con top-10 falladas, precisión por tema y análisis de trampas.
- [ ] PWA offline instalable; KPIs de rendimiento cumplidos.
- [ ] A11y AA verificada; pruebas unitarias y E2E en verde.
- [ ] Avisos legales visibles; fuente y versión del banco indicadas.

---

## 18. PROMPT MAESTRO (listo para pegar en Claude Code / otro asistente de desarrollo)

```text
Actúa como arquitecto y desarrollador senior full-stack front-end.
Construye "RutaSegura", una PWA en español (Perú) que simula la evaluación de
conocimientos para licencia de conducir Clase A – Categoría I, usando el
balotario oficial del MTC (200 preguntas) que está en
/data-pipeline/source/CLASE_A_CATEGORIA_I_NUEVO.pdf.

STACK: Vite + React 18 + TypeScript, Tailwind, shadcn/ui como base de
componentes, Magic UI + Framer Motion para microinteracciones, Zustand,
Dexie (IndexedDB), Zod, Recharts, React Router, vite-plugin-pwa,
Vitest + Testing Library + Playwright. FlyonUI solo si falta un componente
(envuélvelo en /components/ext). No uses backend.

REGLAS NO NEGOCIABLES:
1. La clave de respuesta oficial nunca se modifica. Si dudas, registra en
   `notes` y en reports/data-quality.md.
2. No inventes texto de alternativas truncadas (P87, P153): márcalas
   dataQuality:"incompleta".
3. Las preguntas con "todas/ninguna/a y c" o huecos NO se barajan
   (shuffleSafe=false).
4. Los parámetros del examen (nº de preguntas, aprobatorio, tiempo) viven en
   config/exam.config.ts y deben poder cambiarse; no los hardcodees.
5. Las preguntas trampa son contenido original, llevan la etiqueta
   "Pregunta trampa · Entrenamiento (no oficial)", muestran trapRationale y
   NUNCA afectan el puntaje del simulacro oficial.
6. Mostrar siempre el aviso: "Herramienta de estudio independiente, no
   oficial del MTC".

ENTREGA POR FASES (haz una fase, valida criterios de aceptación y pide
confirmación antes de la siguiente):
F0 Setup → F1 Pipeline de datos (pdfplumber + PyMuPDF, bank.v1.json, imágenes
webp de ~67 preguntas visuales, validación Zod) → F2 Motor de examen (PRNG con
semilla, Fisher–Yates, estratificación por tema, scoring, timer con autosave y
reanudar) → F3 UI examen y resultados → F4 Persistencia + Dashboard (top-10
más falladas, precisión por tema, evolución, heatmap de señales, oficial vs
trampa, tiempo vs acierto) → F5 Modo Trampa (≥60 trampas revisadas, 7 tipos,
métricas propias) → F6 Biblioteca de señales + PWA offline + pulido →
F7 QA/E2E/despliegue.

CALIDAD: Lighthouse Perf≥90, A11y≥95, LCP<2s en 4G, JS inicial<200KB gzip,
WCAG 2.2 AA, teclado completo (1–4, flechas), respeta prefers-reduced-motion,
mobile-first, modo oscuro, estados vacíos y de error.

Antes de escribir código en cada fase: resume el plan de la fase, lista los
archivos que vas a crear/modificar y los tests que cubrirán el criterio de
aceptación. Al terminar: muestra cómo ejecutar, qué se probó y qué queda
pendiente.
```

### Mini-prompts por fase (para iterar)

**F1 – Datos**
```text
Lee el PDF del balotario y genera src/data/bank.v1.json con el tipo Question
del plan (§5.1). Extrae tablas con pdfplumber, limpia "¿…¿", detecta flags
(negation, allOrNone, combo, fillBlank), signCode/signFamily por regex y
recorta las imágenes de las preguntas 4, 9, 18, 28, 32, 33, 35, 50, 67, 93, 99,
100–148, 151, 181, 182, 187, 197, 199, 200. Valida con Zod (200 ids únicos,
4 opciones, correct ∈ a–d) y genera reports/data-quality.md.
```

**F2 – Motor**
```text
Implementa lib/prng.ts (mulberry32), lib/shuffle.ts (Fisher–Yates con semilla),
features/exam/generator.ts (estratificado por topic, sin repetidos,
respeta shuffleSafe) y features/exam/scoring.ts (configurable). Incluye tests
Vitest: misma semilla → mismo examen; sin duplicados; scoring correcto.
```

**F4 – Dashboard**
```text
Con Dexie guarda AnswerLog y QuestionStats. Construye el Dashboard con shadcn
charts: KPIs animados (Magic UI NumberTicker), línea de evolución con umbral
de aprobación, barras de precisión por tema, tabla top-10 falladas con botón
"Practicar mis 20 más falladas", heatmap por familia de señal, comparativa
oficial vs trampa. Siembra datos de prueba para validar los cálculos.
```

**F5 – Trampas**
```text
Crea traps.v1.json con el tipo TrapQuestion (§5.2). Genera ≥8 trampas por
trapType derivadas de preguntas oficiales (baseQuestionId), cada una con
trapRationale y reviewed:true tras revisión. Implementa la UI con etiqueta
"no oficial", niveles 1–3 y métrica trapFallRate por trapType. Las trampas no
deben contaminar el puntaje del modo oficial.
```

---

## 19. Checklist rápido de arranque (primeros 3 pasos)

1. Descargar/colocar el PDF en `data-pipeline/source/` y correr el **pipeline de extracción** (Fase 1) — todo el proyecto depende de la calidad del banco.
2. Verificar en la **Directiva de Tópicos** y en `sierdgtt.mtc.gob.pe` el **número de preguntas, mínimo aprobatorio y tiempo** reales; actualizar `exam.config.ts`.
3. Explorar **Dummy.my** y decidir paleta/estilo; inicializar **shadcn/ui** y agregar los primeros 3 componentes de **Magic UI** (número animado, borde animado, confeti).

---

*Documento generado para planificación. Versión 1.0 — basado en el balotario oficial MTC Clase A Cat. I (200 preguntas) y en la información publicada en el portal del MTC.*
