import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

async function assemble(parts, outputPath, expected) {
  const contents = await Promise.all(parts.map(path => readFile(new URL(`../${path}`, import.meta.url), 'utf8')))
  const output = contents.join('')
  const digest = createHash('sha256').update(output).digest('hex')
  if (digest !== expected) throw new Error(`${outputPath} SHA-256 divergente: ${digest}; esperado ${expected}`)
  await writeFile(new URL(`../${outputPath}`, import.meta.url), output, 'utf8')
  console.log(`${outputPath} montado: ${output.length} caracteres; SHA-256 ${digest}`)
}

await assemble(['src/client.part01.js', 'src/client.part02.js', 'src/client.part03.js', 'src/client.part04.js', 'src/client.part05.js', 'src/client.part06.js', 'src/client.part07.js', 'src/client.part08.js'], 'client.js', 'f6287c7481b9fab254986361cf046915c811392ea101de0bcc4e18f59a2b76a4')
await assemble(['tests/browser_test.part01.py', 'tests/browser_test.part02.py', 'tests/browser_test.part03.py', 'tests/browser_test.part04.py', 'tests/browser_test.part05.py'], 'tests/browser_test.py', 'a272677109ebdd543b6b9d087204cf380ad60e81e1269ac260578e1b2fd5d955')
