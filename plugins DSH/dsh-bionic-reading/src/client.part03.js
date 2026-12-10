    function tokenizeText(text, mode) {
      return tokenizeRange(text, 0, text.length, mode)
    }

    function hasFixableWord(text, mode) {
      return tokenizeText(text, mode).some(token => token.type === 'word')
    }

    function mayContainFixableWord(text) {
      return MAYBE_FIXABLE_PATTERN.test(text)
    }

    function nextChunkEnd(text, cursor) {
      let end = Math.min(text.length, cursor + RENDER_CHUNK_CHARS)
      if (end >= text.length) return text.length
      const hardLimit = Math.min(text.length, end + 400)
      while (end < hardLimit && WORD_CHAR_PATTERN.test(text[end] ?? '')) end += 1
      if (end < hardLimit || end >= text.length) return end
      let retreat = cursor + RENDER_CHUNK_CHARS
      while (retreat > cursor && WORD_CHAR_PATTERN.test(text[retreat - 1] ?? '')) retreat -= 1
      return retreat > cursor ? retreat : hardLimit
    }

    function isReasoningRoot(root) {
      return root.closest(REASONING_SELECTOR) !== null
    }

    function isAssistantTextRoot(root) {
      if (!(root instanceof HTMLElement) || !root.hasAttribute(TEXT_SOURCE_ATTRIBUTE)) return false
      const nearestFlow = root.closest(FLOW_NODE_SELECTOR)
      return nearestFlow?.getAttribute(FLOW_KIND_ATTRIBUTE) === 'assistant-step'
    }

    function rootAllowed(root, preferences) {
      return preferences.mode !== 'off'
        && isAssistantTextRoot(root)
        && (preferences.includeReasoning || !isReasoningRoot(root))
    }

    function rootForNode(node) {
      const element = node instanceof Element ? node : node.parentElement
      if (element === null) return null
      const root = element.closest(TARGET_MARKER_SELECTOR)
      return root !== null && isAssistantTextRoot(root) ? root : null
    }

    function elementExcluded(element, root) {
      if (element === root) return false
      if (element.matches(EXCLUDED_SELECTOR)) return true
      const role = element.getAttribute('role')
      return role !== null && EXCLUDED_ROLES.has(role)
    }

    function eligibleTextNode(node, root, mode) {
      if (!(node instanceof Text) || node.nodeValue === null || node.nodeValue.trim() === '') return false
      const parent = node.parentElement
      if (parent === null || !root.contains(parent) || parent.closest(HOLDER_SELECTOR) !== null) return false
      if (parent.closest(EXCLUDED_SELECTOR) !== null) return false
      for (let current = parent; current !== null && current !== root; current = current.parentElement) {
        const role = current.getAttribute('role')
        if (role !== null && EXCLUDED_ROLES.has(role)) return false
      }
      return mayContainFixableWord(node.nodeValue)
    }

    function cleanupLegacyMarkup() {
      for (const word of Array.from(document.querySelectorAll('[data-gs-bionic-word]'))) {
        word.replaceWith(document.createTextNode(word.textContent ?? ''))
      }
      for (const root of Array.from(document.querySelectorAll('[data-gs-bionic-mode]'))) {
        root.removeAttribute('data-gs-bionic-mode')
      }
    }

    function createDomController() {
      let disposed = false
      let observer = null
      let frame = 0
      let generation = 0
      let preferences = preferencesStore.getSnapshot()
      let jobSequence = 0

      const sourceRecords = new WeakMap()
      const holderRecords = new WeakMap()
      const activeBuildToken = new WeakMap()
      const conflictCounts = new WeakMap()
      const blockedSources = new WeakSet()
      const records = new Set()
      const pendingScans = []
      const queuedScanNodes = new Set()
      const scanJobs = []
      const buildJobs = []
      const restyleJobs = []
      const idleWaiters = new Set()

      const stats = {
        mutationBatches: 0,
        rootScans: 0,
        scannedNodes: 0,
        transformedSources: 0,
        rebuiltSources: 0,
        restoredSources: 0,
        renderChunks: 0,
        restyledWords: 0,
        conflicts: 0,
        unrelatedMutations: 0,
        maxPumpMs: 0
      }

      const requestFrame = globalThis.requestAnimationFrame?.bind(globalThis)
        ?? (callback => globalThis.setTimeout(() => callback(performance.now()), 0))
      const cancelFrame = globalThis.cancelAnimationFrame?.bind(globalThis)
        ?? (handle => globalThis.clearTimeout(handle))

      function isIdle() {
        return frame === 0 && pendingScans.length === 0 && scanJobs.length === 0
          && buildJobs.length === 0 && restyleJobs.length === 0
      }

      function publishIdle() {
        if (!isIdle()) return
        for (const resolve of [...idleWaiters]) {
          idleWaiters.delete(resolve)
          resolve()
        }
      }

      function whenIdle(timeout = 5000) {
        if (isIdle()) return Promise.resolve()
        return new Promise((resolve, reject) => {
          let settled = false
          const done = () => {
            if (settled) return
            settled = true
            globalThis.clearTimeout(timer)
            resolve()
          }
          const timer = globalThis.setTimeout(() => {
            if (settled) return
            settled = true
            idleWaiters.delete(done)
