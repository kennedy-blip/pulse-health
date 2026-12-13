import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ignored = new Set(['node_modules', '.git', 'dist', 'android'])
const forbidden = /\.(ts|tsx)$/i
const violations = []
function scan(dir) {
  for (const name of readdirSync(dir)) {
    if (ignored.has(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) scan(path)
    else if (forbidden.test(name) || name === 'tsconfig.json') violations.push(path)
  }
}
scan('.')
if (violations.length) {
  console.error('Zero-TypeScript guard failed:', violations.join(', '))
  process.exit(1)
}
console.log('Zero-TypeScript guard passed.')
