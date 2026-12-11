import { access, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const required = [
  'package.json', 'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg',
  'locale/pt.json', 'locale/en.json', 'README.md', 'CHANGELOG.md', 'LICENSE',
  'docs/ARCHITECTURE.md', 'docs/DETAIL.md', 'docs/COMPATIBILITY.md',
  'docs/MIGRATION.md', 'docs/VALIDATION.md', 'docs/preview.svg',
  'docs/revisoes/REVISAO-CONSOLIDADA-R1-R2.md',
  'scripts/build-client.mjs',
  'tests/browser_test.part01.py', 'tests/browser_test.part02.py', 'tests/browser_test.part03.py', 'tests/browser_test.part04.py', 'tests/browser_test.part05.py',
  'src/client.part01.js', 'src/client.part02.js', 'src/client.part03.js', 'src/client.part04.js',
  'src/client.part05.js', 'src/client.part06.js', 'src/client.part07.js', 'src/client.part08.js',
  'tests/core.test.mjs', 'tests/contract.test.mjs', 'tests/browser_test.py', 'tests/browser-harness.html', 'tests/browser-transitions.js'
]

for (const path of required) await access(resolve(root, path))

const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
if (pkg.name !== 'dsh-bionic-reading') throw new Error('Unexpected package name')
if (pkg.version !== '0.2.0-alpha.10') throw new Error('Unexpected package version')
if (pkg.engines?.dsh !== '>=0.2.2-rc.1 <0.2.3-0') throw new Error('Unexpected DSH compatibility range')
if (pkg.dsh?.client?.platform !== 'web' || pkg.dsh?.client?.immediately !== true) {
  throw new Error('The DSH Client must load immediately on the web platform')
}

execFileSync(process.execPath, ['--check', resolve(root, 'client.js')], { stdio: 'inherit' })
execFileSync(process.execPath, ['--check', resolve(root, 'index.js')], { stdio: 'inherit' })

const client = await readFile(resolve(root, 'client.js'), 'utf8')
const expectations = [
  ["id: 'dsh-bionic-reading'", 'Client module id does not match package name'],
  ["const PLUGIN_VERSION = '0.2.0-alpha.10'", 'Client version does not match package version'],
  ['conversation.session.header.utilities', 'Conversation header utilities registration is missing'],
  ['data-chat-flow-kind', 'Assistant/user scope contract is missing'],
  ['data-text-interaction-source', 'Completion marker contract is missing'],
  ['attributeFilter', 'Attribute transition observation is missing'],
  ['source.nodeValue = \'\'', 'React-owned source preservation is missing'],
  ['observer?.takeRecords()', 'Self-mutation draining is missing'],
  ['disconnectObserver()', 'Observer shutdown path is missing'],
  ['createDomController', 'DOM controller is missing']
]
for (const [needle, message] of expectations) if (!client.includes(needle)) throw new Error(message)

if (/createElement\(['"]strong['"]\)/.test(client)) throw new Error('Semantic strong elements must not be generated')
if (/\.normalize\s*\(/.test(client)) throw new Error('Foreign DOM roots must not be normalized')
if (client.includes('gsrf_word')) throw new Error('Per-word wrapper returned unexpectedly')
if (/registrant\s*:/.test(client)) throw new Error('Manual registrant must not be used')

const patch = await readFile(resolve(root, 'cordis.patch.yml'), 'utf8')
if (!patch.includes("name: 'dsh-bionic-reading'")) throw new Error('Bundle patch does not name this package')

for (const locale of ['pt', 'en']) {
  const data = JSON.parse(await readFile(resolve(root, `locale/${locale}.json`), 'utf8'))
  if (typeof data.meta?.title !== 'string' || typeof data.meta?.description !== 'string') {
    throw new Error(`Locale ${locale} is missing package metadata`)
  }
}

console.log('Structure and contract validation passed.')
