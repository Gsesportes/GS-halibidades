            reject(new Error(`Reading-focus controller did not become idle within ${timeout} ms`))
          }, timeout)
          idleWaiters.add(done)
        })
      }

      function schedule() {
        if (disposed || preferences.mode === 'off' || frame !== 0) return
        frame = requestFrame(pump)
      }

      function appendPlain(job, value) {
        if (value === '') return
        if (job.lastPlain !== null && job.lastPlain.parentNode === job.holder) {
          job.lastPlain.appendData(value)
          return
        }
        const node = document.createTextNode(value)
        job.holder.appendChild(node)
        job.lastPlain = node
      }

      function appendRenderedRange(job, start, end) {
        for (const token of tokenizeRange(job.text, start, end, job.mode)) {
          if (token.type === 'text') {
            appendPlain(job, token.value)
            continue
          }
          const fixation = document.createElement('span')
          fixation.className = 'gsrf_fix'
          fixation.setAttribute(FIX_ATTRIBUTE, '')
          fixation.textContent = token.prefix
          const suffix = document.createTextNode(token.suffix)
          job.holder.appendChild(fixation)
          job.holder.appendChild(suffix)
          job.segments.push({ word: token.value, fixation, suffix })
          job.lastPlain = null
        }
      }

      function removeRecord(record, replacementText) {
        record.styleToken += 1
        activeBuildToken.delete(record.source)
        sourceRecords.delete(record.source)
        holderRecords.delete(record.holder)
        records.delete(record)
        const visibleText = replacementText ?? (record.source.nodeValue !== '' ? record.source.nodeValue : record.latestText)
        if (record.source.nodeValue === '') record.source.nodeValue = visibleText
        if (record.holder.parentNode !== null) record.holder.remove()
        stats.restoredSources += 1
      }

      function restoreRoot(root) {
        for (const record of [...records]) {
          if (record.root === root) removeRecord(record)
        }
        root.removeAttribute(ROOT_ATTRIBUTE)
      }

      function restoreAll() {
        for (const record of [...records]) removeRecord(record)
        for (const root of Array.from(document.querySelectorAll(`[${ROOT_ATTRIBUTE}]`))) {
          root.removeAttribute(ROOT_ATTRIBUTE)
        }
      }

      function enqueueBuild(source, root, text, existingRecord = null) {
        if (disposed || preferences.mode === 'off' || blockedSources.has(source)) return
        if (!rootAllowed(root, preferences) || text.trim() === '') {
          if (existingRecord !== null) removeRecord(existingRecord, text)
          return
        }
        if (!mayContainFixableWord(text)) {
          if (existingRecord !== null) removeRecord(existingRecord, text)
          return
        }
        if (existingRecord !== null) {
          // The newest host text must survive cancellation and restore, even before it is painted.
          existingRecord.latestText = text
          if (source.nodeValue !== '') source.nodeValue = ''
        }
        const token = ++jobSequence
        activeBuildToken.set(source, token)
        const holder = document.createElement('span')
        holder.className = 'gsrf_holder'
        holder.setAttribute(HOLDER_ATTRIBUTE, '')
        buildJobs.push({
          generation, token, source, root, text, mode: preferences.mode,
          cursor: 0, holder, segments: [], lastPlain: null, existingRecord
        })
        schedule()
      }

      function enqueueSource(source, rootHint = null) {
        if (!(source instanceof Text) || blockedSources.has(source)) return
        const root = rootHint ?? rootForNode(source)
        if (root === null || !rootAllowed(root, preferences)) return
        const existing = sourceRecords.get(source) ?? null
        const text = source.nodeValue ?? ''
        if (existing !== null) {
          if (text === '') return
          enqueueBuild(source, root, text, existing)
          return
        }
        if (!eligibleTextNode(source, root, preferences.mode)) return
        enqueueBuild(source, root, text, null)
      }

      function enqueueRestyle(record) {
        if (!records.has(record) || !rootAllowed(record.root, preferences)) return
        record.styleToken += 1
        restyleJobs.push({
          generation, record, token: record.styleToken, mode: preferences.mode, index: 0
        })
        schedule()
      }

      function enqueueSubtree(node, root) {
        if (disposed || preferences.mode === 'off' || !rootAllowed(root, preferences)) return
        if (node instanceof Text) {
          enqueueSource(node, root)
          return
        }
        if (!(node instanceof Element) && !(node instanceof DocumentFragment)) return
        if (node instanceof Element && elementExcluded(node, root)) return
        if (queuedScanNodes.has(node)) return
        queuedScanNodes.add(node)
        pendingScans.push({ node, root })
        schedule()
      }

      function enqueueRoot(root) {
        if (!(root instanceof HTMLElement)) return
        if (!rootAllowed(root, preferences)) {
          if (root.hasAttribute(ROOT_ATTRIBUTE)) restoreRoot(root)
          return
        }
        root.setAttribute(ROOT_ATTRIBUTE, preferences.mode)
        stats.rootScans += 1
        enqueueSubtree(root, root)
      }

