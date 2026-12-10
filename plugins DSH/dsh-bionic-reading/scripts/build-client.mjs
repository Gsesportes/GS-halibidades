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

await assemble(['src/client.part01.js', 'src/client.part02.js', 'src/client.part03.js', 'src/client.part04.js', 'src/client.part05.js', 'src/client.part06.js', 'src/client.part07.js', 'src/client.part08.js'], 'client.js', 'c844e9dba0e0de6aa2ef47059d6bb895678882216ad599a63f0ca1df2771bedb')
await assemble(['tests/browser_test.part01.py', 'tests/browser_test.part02.py', 'tests/browser_test.part03.py', 'tests/browser_test.part04.py', 'tests/browser_test.part05.py'], 'tests/browser_test.py', '9bfbf37ff5568ba3672e4ebce4adc0f48574ff14a5962f788aaaa1c30e68c806')
