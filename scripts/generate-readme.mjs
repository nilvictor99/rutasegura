import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(process.cwd())
const read = (file) => readFileSync(join(root, file), 'utf8')
const json = (file) => JSON.parse(read(file))

const pkg = json('package.json')
const bank = Object.values(json('src/data/bank.v1.json'))
const traps = Object.values(json('src/data/traps.v1.json'))
const configSource = read('src/config/exam.config.ts')
const checkOnly = process.argv.includes('--check')

function listTestFiles(dir = 'src') {
  const result = []
  for (const entry of readdirSync(join(root, dir))) {
    const relative = join(dir, entry)
    if (statSync(join(root, relative)).isDirectory()) {
      result.push(...listTestFiles(relative))
    } else if (/\.test\.(ts|tsx)$/.test(entry)) {
      result.push(relative)
    }
  }
  return result.sort()
}

const testFiles = listTestFiles()
const testCount = testFiles.reduce(
  (total, file) => total + (read(file).match(/\b(it|test)\s*\(/g) ?? []).length,
  0
)

function configValue(mode, key) {
  const block = configSource.match(new RegExp(`  ${mode}: \\{([\\s\\S]*?)\\n  \\},`))?.[1] ?? ''
  return block.match(new RegExp(`${key}: ([^,\\n]+)`))?.[1]?.trim() ?? '—'
}

const scriptDescriptions = {
  dev: 'Servidor de desarrollo (Vite, puerto 5173)',
  build: 'Verificación de tipos + build de producción',
  preview: 'Sirve `dist/` localmente',
  test: 'Tests unitarios con Vitest',
  'test:ui': 'Interfaz interactiva de Vitest',
  lint: 'ESLint con tipos y cero advertencias',
  'lint:fix': 'ESLint con correcciones automáticas',
  format: 'Formatea `src/` con Prettier',
  'format:check': 'Verifica el formato de `src/`',
  'validate:bank': 'Valida integridad del banco de preguntas',
  'docs:generate': 'Regenera las secciones automáticas del README',
  'docs:check': 'Falla si el README está desactualizado',
  'check:all': 'Lint + formato + tests + documentación',
  prepare: 'Instala los hooks de Husky',
}

const topics = new Map()
let incomplete = 0
let withImages = 0
let shuffleSafe = 0
for (const q of bank) {
  topics.set(q.topic, (topics.get(q.topic) ?? 0) + 1)
  if (q.dataQuality !== 'ok') incomplete++
  if (q.images?.length > 0) withImages++
  if (q.shuffleSafe) shuffleSafe++
}
const topTopics = [...topics.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
const trapTypes = [...new Set(traps.map((t) => t.trapType))]

const auto = {
  metrics: [
    '| Métrica | Valor actual |',
    '| --- | --- |',
    `| Preguntas del balotario | ${bank.length} |`,
    `| Preguntas trampa | ${traps.length} (${trapTypes.length} tipos) |`,
    `| Temas distintos | ${topics.size} |`,
    `| Preguntas con baraja segura | ${shuffleSafe}/${bank.length} |`,
    `| Preguntas con imagen | ${withImages}/${bank.length} |`,
    `| Preguntas marcadas como incompletas | ${incomplete}/${bank.length} |`,
    `| Archivos de tests unitarios | ${testFiles.length} |`,
    `| Casos de test unitarios | ${testCount} |`,
  ].join('\n'),
  modes: [
    '| Modo | Preguntas | Umbral | Tiempo | Feedback |',
    '| --- | --- | --- | --- | --- |',
    `| Oficial | ${configValue('oficial', 'totalQuestions')} | ${configValue('oficial', 'passingScore')} correctas | ${configValue('oficial', 'timeLimitMinutes')} min (configurable) | al finalizar |`,
    `| Práctica | ${configValue('practica', 'totalQuestions')} | 70% orientativo | sin límite | inmediato |`,
    `| Trampa | ${configValue('trampa', 'totalQuestions')} | 70% orientativo | ${configValue('trampa', 'timeLimitMinutes')} min | al finalizar |`,
    `| Repaso | ${configValue('repaso', 'totalQuestions')} | 70% orientativo | sin límite | al finalizar |`,
    '',
    `Temas con más preguntas: ${topTopics.map(([topic, count]) => `\`${topic}\` (${count})`).join(', ')}.`,
  ].join('\n'),
  scripts: [
    '| Comando | Qué hace |',
    '| --- | --- |',
    ...Object.entries(pkg.scripts).map(
      ([name, command]) => `| \`npm run ${name}\` | ${scriptDescriptions[name] ?? `\`${command}\``} |`
    ),
  ].join('\n'),
  stack: [
    '| Capa | Tecnologías |',
    '| --- | --- |',
    `| Interfaz | React ${pkg.dependencies.react.replace('^', '')}, TypeScript ${pkg.devDependencies.typescript.replace('^', '')}, Vite ${pkg.devDependencies.vite.replace('^', '')}, Tailwind CSS ${pkg.devDependencies.tailwindcss.replace('^', '')} |`,
    `| Estado y datos | Zustand ${pkg.dependencies.zustand.replace('^', '')}, Dexie/IndexedDB ${pkg.dependencies.dexie.replace('^', '')}, Zod ${pkg.dependencies.zod.replace('^', '')} |`,
    `| Visualización | Recharts ${pkg.dependencies.recharts.replace('^', '')}, Framer Motion ${pkg.dependencies['framer-motion'].replace('^', '')}, Lucide ${pkg.dependencies['lucide-react'].replace('^', '')} |`,
    `| Offline | vite-plugin-pwa ${pkg.devDependencies['vite-plugin-pwa'].replace('^', '')} (Service Worker) |`,
    `| Calidad | Vitest ${pkg.devDependencies.vitest.replace('^', '')}, Playwright ${pkg.devDependencies['@playwright/test'].replace('^', '')}, ESLint, Prettier, Husky |`,
  ].join('\n'),
  tests: [
    `**${testCount} casos unitarios** (Vitest + Testing Library) y **2 flujos E2E** (Playwright).`,
    '',
    '| Archivo | Casos |',
    '| --- | --- |',
    ...testFiles.map(
      (file) => `| \`${file}\` | ${(read(file).match(/\b(it|test)\s*\(/g) ?? []).length} |`
    ),
    '',
    'Ejecuta `npm test` para la suite unitaria y `npx playwright test` para la suite E2E.',
  ].join('\n'),
}

function replaceSection(markdown, name, content) {
  const open = `<!-- AUTO:${name} -->`
  const close = `<!-- /AUTO:${name} -->`
  const start = markdown.indexOf(open)
  const end = markdown.indexOf(close)
  if (start < 0 || end < 0) throw new Error(`Faltan marcadores AUTO:${name} en README.md`)
  return `${markdown.slice(0, start + open.length)}\n${content}\n${markdown.slice(end)}`
}

const readmePath = join(root, 'README.md')
if (!existsSync(readmePath)) throw new Error('No existe README.md en la raíz')

const current = readFileSync(readmePath, 'utf8')
let updated = current
for (const [name, content] of Object.entries(auto)) {
  updated = replaceSection(updated, name, content)
}

if (checkOnly) {
  if (updated !== current) {
    console.error('❌ README.md desactualizado. Ejecuta: npm run docs:generate')
    process.exit(1)
  }
  console.log('✅ README.md sincronizado con el código')
} else {
  writeFileSync(readmePath, updated)
  console.log('✅ README.md actualizado')
}
