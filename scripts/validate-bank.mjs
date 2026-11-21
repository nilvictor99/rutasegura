import { readFileSync } from 'fs'

const path = process.argv[2] || 'src/data/bank.v1.json'
let data
try {
  data = JSON.parse(readFileSync(path, 'utf8'))
} catch (e) {
  console.error(`❌ No se pudo leer ${path}`)
  process.exit(1)
}

let errors = 0

if (!data || typeof data !== 'object') {
  console.error('❌ El banco debe ser un objeto con ids numéricos como claves')
  process.exit(1)
}

const ids = Object.keys(data).map(Number).filter(n => !isNaN(n))

if (ids.length === 0) {
  console.log('⚠️  Banco vacío (sin preguntas)')
  process.exit(0)
}

const min = Math.min(...ids)
const max = Math.max(...ids)

console.log(`📊 Banco: ${ids.length} preguntas (ids ${min}–${max})`)

for (const id of ids) {
  const q = data[id]
  if (!q.statement) {
    console.error(`❌ P${id}: sin statement`)
    errors++
  }
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    console.error(`❌ P${id}: debe tener 4 opciones`)
    errors++
  }
  if (!['a','b','c','d'].includes(q.correct)) {
    console.error(`❌ P${id}: correct inválido`)
    errors++
  }
  if (q.images && q.images.some(img => !img.src || !img.alt)) {
    console.error(`❌ P${id}: imagen sin src o alt`)
    errors++
  }
}

if (errors === 0) {
  console.log('✅ Validación del banco aprobada')
  process.exit(0)
} else {
  console.error(`❌ ${errors} error(es) en el banco`)
  process.exit(1)
}
