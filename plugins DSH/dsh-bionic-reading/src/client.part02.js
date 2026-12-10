      return Object.freeze({ mode, includeReasoning: value?.includeReasoning === true })
    }

    function readPreferences() {
      try {
        const stored = globalThis.localStorage?.getItem(STORAGE_KEY)
        if (stored !== null && stored !== undefined) return normalizePreferences(JSON.parse(stored))
        const legacy = globalThis.localStorage?.getItem(LEGACY_STORAGE_KEY)
        if (legacy !== null && legacy !== undefined) {
          const migrated = normalizePreferences({ mode: legacy, includeReasoning: false })
          globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(migrated))
          return migrated
        }
      } catch (_error) {
        /* Invalid or blocked browser storage falls back to process-local defaults. */
      }
      return normalizePreferences({ mode: 'off', includeReasoning: false })
    }

    function createSource(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        set(next) {
          if (Object.is(next, value)) return
          value = next
          for (const listener of [...listeners]) listener()
        }
      }
    }

    const outlineSource = createSource(false)
    const preferencesSource = createSource(readPreferences())
    const preferencesStore = {
      getSnapshot: preferencesSource.getSnapshot,
      subscribe: preferencesSource.subscribe,
      set(next) {
        const normalized = normalizePreferences(next)
        const current = preferencesSource.getSnapshot()
        if (current.mode === normalized.mode && current.includeReasoning === normalized.includeReasoning) return
        preferencesSource.set(normalized)
        try {
          globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(normalized))
        } catch (_error) {
          /* A blocked or full store keeps the preference for this page lifetime. */
        }
      },
      setMode(mode) {
        const current = preferencesSource.getSnapshot()
        preferencesStore.set({ ...current, mode })
      },
      setIncludeReasoning(includeReasoning) {
        const current = preferencesSource.getSnapshot()
        preferencesStore.set({ ...current, includeReasoning })
      }
    }

    function useSource(source) {
      return React.useSyncExternalStore(source.subscribe, source.getSnapshot)
    }

    let graphemeSegmenter
    function graphemesOf(value) {
      // Precomposed Latin-1 letters and apostrophes are single-code-point graphemes.
      if (/^[A-Za-zÀ-ÖØ-öø-ÿ'’]+$/u.test(value)) return Array.from(value)
      if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        graphemeSegmenter ??= new Intl.Segmenter('pt-BR', { granularity: 'grapheme' })
        return Array.from(graphemeSegmenter.segment(value), item => item.segment)
      }
      const result = []
      for (const character of Array.from(value)) {
        if (MARK_PATTERN.test(character) && result.length > 0) result[result.length - 1] += character
        else result.push(character)
      }
      return result
    }

    function isShortUppercaseAcronym(word, graphemes) {
      if (graphemes.length > 6 || !LETTER_PATTERN.test(word)) return false
      return word === word.toLocaleUpperCase() && word !== word.toLocaleLowerCase()
    }

    function fixationParts(word, mode) {
      const ratio = MODE_RATIOS[mode]
      if (ratio === undefined || !LATIN_WORD_PATTERN.test(word)) return null
      const graphemes = graphemesOf(word)
      if (graphemes.length <= 2 || graphemes.length > 40 || isShortUppercaseAcronym(word, graphemes)) return null
      const fixation = Math.max(1, Math.min(graphemes.length - 1, Math.round(graphemes.length * ratio)))
      return {
        prefix: graphemes.slice(0, fixation).join(''),
        suffix: graphemes.slice(fixation).join('')
      }
    }

    function hasTechnicalEdge(text, start, end) {
      const before = start > 0 ? text[start - 1] : ''
      const after = end < text.length ? text[end] : ''
      return TECHNICAL_EDGE_PATTERN.test(before) || TECHNICAL_EDGE_PATTERN.test(after)
    }

    function tokenizeRange(text, start, end, mode) {
      const slice = text.slice(start, end)
      if (mode === 'off' || slice === '') return [{ type: 'text', value: slice }]
      const tokens = []
      let cursor = 0
      WORD_PATTERN.lastIndex = 0
      let match
      while ((match = WORD_PATTERN.exec(slice)) !== null) {
        const localStart = match.index
        const localEnd = localStart + match[0].length
        const absoluteStart = start + localStart
        const absoluteEnd = start + localEnd
        if (localStart > cursor) tokens.push({ type: 'text', value: slice.slice(cursor, localStart) })
        const word = match[0]
        const parts = hasTechnicalEdge(text, absoluteStart, absoluteEnd) ? null : fixationParts(word, mode)
        if (parts === null) tokens.push({ type: 'text', value: word })
        else tokens.push({ type: 'word', value: word, prefix: parts.prefix, suffix: parts.suffix })
        cursor = localEnd
      }
      if (cursor < slice.length) tokens.push({ type: 'text', value: slice.slice(cursor) })
      return tokens.length === 0 ? [{ type: 'text', value: slice }] : tokens
    }

