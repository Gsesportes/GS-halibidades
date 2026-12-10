import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const parts = ["src/client.part01.js", "src/client.part02.js", "src/client.part03.js", "src/client.part04.js", "src/client.part05.js", "src/client.part06.js", "src/client.part07.js", "src/client.part08.js"]
const contents = await Promise.all(parts.map(path => readFile(new URL(`../${path}`, import.meta.url), 'utf8')))
const output = contents.join('')
const sha256 = createHash('sha256').update(output).digest('hex')
const expected = '4d0889d02f70c3ab7b85540ad0437906764f2f2ed52892bb210859a86599f071'
if (sha256 !== expected) throw new Error(`client.js SHA-256 divergente: ${sha256}; esperado ${expected}`)
await writeFile(new URL('../client.js', import.meta.url), output, 'utf8')
console.log(`client.js montado: ${output.length} caracteres; SHA-256 ${sha256}`)
