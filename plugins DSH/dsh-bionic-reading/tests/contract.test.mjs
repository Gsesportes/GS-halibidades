import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))

test('declares the reviewed DSH compatibility window', () => {
  assert.equal(pkg.engines.dsh, '>=0.2.2-rc.1 <0.2.3-0')
})

test('does not generate semantic strong elements or normalize foreign roots', () => {
  assert.doesNotMatch(client, /createElement\(['"]strong['"]\)/)
  assert.doesNotMatch(client, /\.normalize\s*\(/)
})

test('does not prevent long words from wrapping', () => {
  assert.doesNotMatch(client, /gsrf_word/)
  assert.doesNotMatch(client, /white-space\s*:\s*nowrap[^}]*gsrf_holder/)
})

test('preserves React-owned text nodes and tracks attribute transitions', () => {
  assert.match(client, /source\.nodeValue = ''/)
  assert.match(client, /insertBefore\(job\.holder, job\.source\.nextSibling\)/)
  assert.match(client, /attributeFilter/)
  assert.match(client, /data-text-interaction-source/)
})

test('does not add an outline, text shadow or diagnostic button', () => {
  assert.doesNotMatch(client, /text-stroke|text-shadow|gsrf_outline/)
})

test('registers only the header utilities slot, before Side', () => {
  assert.match(client, /name: 'conversation\.session\.header\.utilities',\s*id: 'gs-reading-focus',\s*order: 9/)
  assert.doesNotMatch(client, /conversation\.composer\.dock/)
})

test('uses a book trigger and exposes each mode directly', () => {
  assert.match(client, /h\('details',/)
  assert.match(client, /h\('summary',/)
  assert.match(client, /MODES\.map\(mode => h\('button'/)
  assert.doesNotMatch(client, /\.cycle\s*\(/)
})

test('disconnects the observer while the feature is off', () => {
  assert.match(client, /if \(next\.mode === 'off'\)/)
  assert.match(client, /disconnectObserver\(\)/)
})
