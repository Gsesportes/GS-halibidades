import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const clientSource = await readFile(new URL('../client.js', import.meta.url), 'utf8')
let registration
const context = {
  console,
  Intl,
  Set,
  Map,
  WeakMap,
  WeakSet,
  Object,
  Array,
  Math,
  RegExp,
  String,
  JSON,
  globalThis: null,
  window: {
    __ModuleLoader__: {
      load(value) { registration = value }
    }
  }
}
context.globalThis = context
context.__DSH_READING_FOCUS_TEST__ = true
vm.runInNewContext(clientSource, context, { filename: 'client.js' })
assert.ok(registration, 'client module registered')
const ReactStub = {
  createElement() {},
  useSyncExternalStore() {}
}
const plugin = registration.factory(id => {
  assert.equal(id, 'react')
  return ReactStub
})
const api = plugin.__test

function flatten(tokens) {
  return tokens.map(token => token.type === 'word' ? token.prefix + token.suffix : token.value).join('')
}

test('normalizes unsupported modes and preferences', () => {
  assert.equal(api.normalizeMode('medium'), 'medium')
  assert.equal(api.normalizeMode('anything'), 'off')
  assert.equal(api.normalizeMode(null), 'off')
  const normalized = api.normalizePreferences({ mode: 'strong', includeReasoning: 1 })
  assert.equal(normalized.mode, 'strong')
  assert.equal(normalized.includeReasoning, false)
})

test('preserves original text exactly in every mode', () => {
  const samples = [
    'Atenção, comunicação e memória.',
    'TDAH e DSH 0.2.2-rc.1 continuam iguais.',
    'João leu: “ação, saúde e coração”.',
    'Emoji 🧠, símbolos +-= e quebras\nde linha.',
    "D'água, guarda-chuva e português do Brasil."
  ]
  for (const mode of api.MODES) {
    for (const sample of samples) assert.equal(flatten(api.tokenizeText(sample, mode)), sample)
  }
})

test('uses progressively larger fixation points', () => {
  const word = 'abcdefghij'
  assert.equal(api.fixationParts(word, 'soft').prefix.length, 4)
  assert.equal(api.fixationParts(word, 'medium').prefix.length, 5)
  assert.equal(api.fixationParts(word, 'strong').prefix.length, 7)
})

test('keeps one- and two-letter words unchanged', () => {
  for (const word of ['a', 'e', 'de', 'do', 'em', 'um', 'se', 'na', 'no']) {
    assert.equal(api.fixationParts(word, 'strong'), null)
  }
})

test('keeps short uppercase acronyms unchanged', () => {
  assert.equal(api.fixationParts('TDAH', 'medium'), null)
  assert.equal(api.fixationParts('DSH', 'strong'), null)
  assert.equal(api.fixationParts('API', 'soft'), null)
})

test('keeps accented graphemes together', () => {
  const parts = api.fixationParts('ação', 'medium')
  assert.equal(parts.prefix + parts.suffix, 'ação')
  assert.ok(!parts.suffix.startsWith('\u0301'))
  assert.ok(!parts.suffix.startsWith('\u0303'))
})

test('limits the first safe version to Latin-script words', () => {
  assert.equal(api.fixationParts('привет', 'medium'), null)
  assert.equal(api.fixationParts('العربية', 'medium'), null)
  assert.equal(api.fixationParts('日本語', 'medium'), null)
  assert.notEqual(api.fixationParts('português', 'medium'), null)
})

test('leaves technical identifiers and file-like tokens visually uniform', () => {
  const sample = 'script.js v1.2.3 abc123 usuario@example.com C:\\Users\\Lucas normalidade'
  const tokens = api.tokenizeText(sample, 'medium')
  const fixed = tokens.filter(token => token.type === 'word').map(token => token.value)
  assert.deepEqual(Array.from(fixed), ['normalidade'])
  assert.equal(flatten(tokens), sample)
})

test('off mode creates no fixation tokens', () => {
  const tokens = api.tokenizeText('Leitura simples', 'off')
  assert.equal(tokens.length, 1)
  assert.equal(tokens[0].type, 'text')
})

test('includes the new mode without changing the existing mode identifiers or prefixes', () => {
  assert.deepEqual(Array.from(api.MODES), ['off', 'super-soft', 'soft', 'medium', 'strong'])
  assert.equal(api.normalizePreferences({ mode: 'super-soft', includeReasoning: true }).mode, 'super-soft')
  for (const word of ['Leitura', 'organização', 'acompanhamento', 'ação']) {
    assert.equal(api.fixationParts(word, 'super-soft').prefix, api.fixationParts(word, 'soft').prefix)
  }
})

test('package and client versions stay aligned', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(api.PLUGIN_VERSION, pkg.version)
})
