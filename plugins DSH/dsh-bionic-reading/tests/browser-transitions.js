window.runReadingTransition = async function (scenario) {
  const frames = new Map()
  let sequence = 0
  window.requestAnimationFrame = callback => (frames.set(++sequence, callback), sequence)
  window.cancelAnimationFrame = token => frames.delete(token)
  async function settle() {
    for (let i = 0; i < 100; i += 1) {
      await Promise.resolve()
      if (frames.size === 0) return
      const scheduled = [...frames.values()]
      frames.clear()
      for (const callback of scheduled) callback(performance.now())
    }
    throw new Error('Animation work did not settle')
  }
  setupReadingFocusHarness()
  const { preferencesStore } = readingApi
  preferencesStore.setMode('soft')
  await settle()
  const text = 'Atualização sintética concluída e disponível.'
  let target = document.querySelector('#response-p')
  let queued = null
  if (scenario === 'append-switch') {
    target = document.createElement('p')
    document.querySelector('#response').append(target)
    await settle()
    target.append(document.createTextNode(text))
  } else {
    readingRefs.responseText.nodeValue = text
  }
  if (scenario !== 'same-turn-switch') {
    await Promise.resolve()
    queued = readingController.snapshot().queuedBuilds
  }
  if (scenario === 'update-unload') readingController.dispose()
  else preferencesStore.setMode(scenario === 'update-off' ? 'off' : 'medium')
  await settle()
  const prefix = target.querySelector('[data-gs-reading-fix]')?.textContent ?? null
  const expectsMedium = !['update-off', 'update-unload'].includes(scenario)
  const visible = target.textContent
  const ok = (queued === null || queued > 0) && visible === text && prefix === (expectsMedium ? 'Atuali' : null)
  readingController.dispose()
  return { ok, queued, visible, prefix }
}

window.runReadingWeightTest = async function () {
  setupReadingFocusHarness()
  let unmountStyle
  readingPlugin.apply({
    effect(setup, label) {
      if (label === 'gs-reading-focus: styles') unmountStyle = setup()
    },
    locale: { register() {}, bind() { return key => key } },
    slots: { inject() {} }
  })
  const p = document.querySelector('#response-p')
  const link = document.querySelector('#link')
  const original = p.textContent
  const originalLink = link.textContent
  const out = {}
  try {
    for (const theme of ['light', 'dark']) {
      document.documentElement.style.colorScheme = theme
      let preserved = true
      const weights = [], strokes = [], shadows = [], prefixes = []
      for (const mode of ['super-soft', 'soft', 'medium', 'strong']) {
        readingApi.preferencesStore.setMode(mode)
        await readingController.whenIdle()
        const fix = p.querySelector('[data-gs-reading-fix]')
        const style = getComputedStyle(fix)
        weights.push(Number(style.fontWeight))
        strokes.push(parseFloat(style.webkitTextStrokeWidth))
        shadows.push(style.textShadow)
        prefixes.push(fix.textContent)
        preserved &&= p.textContent === original && link.textContent === originalLink
          && link.querySelector('[data-gs-reading-fix]') === null
      }
      readingApi.preferencesStore.setMode('off')
      out[theme] = {weights, strokes, shadows, prefixes, preserved: preserved && p.textContent === original,
        off: p.querySelector('[data-gs-reading-fix]') === null}
    }
    return out
  } finally {
    readingController.dispose()
    unmountStyle?.()
  }
}

window.runReadingClearTest = async function (scenario) {
  setupReadingFocusHarness()
  const { preferencesStore } = readingApi
  const p = document.querySelector('#response-p')
  const source = readingRefs.responseText
  preferencesStore.setMode('super-soft')
  await readingController.whenIdle()
  const hadFocus = p.querySelector('[data-gs-reading-fix]') !== null
  const revised = 'A frase nova precisa continuar visível.'
  if (scenario === 'marker-before-clear') document.querySelector('#response').removeAttribute('data-text-interaction-source')
  if (scenario === 'update-before-clear') source.nodeValue = revised
  source.nodeValue = ''
  if (scenario === 'update-after-clear') source.nodeValue = revised
  if (scenario === 'clear-and-off') preferencesStore.setMode('off')
  if (scenario === 'clear-and-unload') readingController.dispose()
  // Let Chromium deliver the mutation even if no frame was queued yet.
  await Promise.resolve()
  await readingController.whenIdle()
  const expected = scenario === 'update-after-clear' ? revised : ''
  const after = p.textContent
  const holdersAfter = p.querySelectorAll('[data-gs-reading-holder]').length
  preferencesStore.setMode('off')
  const off = p.textContent
  readingController.dispose()
  return { scenario, hadFocus, expected, after, off, holdersAfter, ok: hadFocus && after === expected
    && off === expected && holdersAfter === (expected === '' ? 0 : 1) && source.isConnected }
}
