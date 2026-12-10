      function queueAllRoots() {
        for (const root of Array.from(document.querySelectorAll(TARGET_SELECTOR))) enqueueRoot(root)
      }

      function prepareScanJobs() {
        while (pendingScans.length > 0) {
          const item = pendingScans.shift()
          queuedScanNodes.delete(item.node)
          if (!item.root.isConnected || !rootAllowed(item.root, preferences)) continue
          const walker = document.createTreeWalker(item.node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
              if (node instanceof Element) {
                return elementExcluded(node, item.root) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP
              }
              return eligibleTextNode(node, item.root, preferences.mode)
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT
            }
          })
          scanJobs.push({ root: item.root, walker })
        }
      }

      function finishBuild(job) {
        if (job.generation !== generation || activeBuildToken.get(job.source) !== job.token) return
        if (preferences.mode !== job.mode || !rootAllowed(job.root, preferences) || !job.root.isConnected) {
          if (job.existingRecord !== null && records.has(job.existingRecord) && !rootAllowed(job.root, preferences)) {
            removeRecord(job.existingRecord)
          }
          return
        }
        if (job.holder.textContent !== job.text) throw new Error('Reading-focus renderer changed the source text')

        if (job.existingRecord !== null) {
          const record = job.existingRecord
          if (!records.has(record) || sourceRecords.get(job.source) !== record) return
          if (job.source.nodeValue !== '') {
            enqueueSource(job.source, job.root)
            return
          }
          holderRecords.delete(record.holder)
          if (record.holder.parentNode !== null) record.holder.replaceWith(job.holder)
          else if (job.source.parentNode !== null) job.source.parentNode.insertBefore(job.holder, job.source.nextSibling)
          record.holder = job.holder
          record.root = job.root
          record.mode = job.mode
          record.segments = job.segments
          holderRecords.set(job.holder, record)
          stats.rebuiltSources += 1
        } else {
          if (job.source.parentNode === null || job.source.nodeValue !== job.text) {
            if (job.source.isConnected && job.source.nodeValue !== '') enqueueSource(job.source, job.root)
            return
          }
          job.source.parentNode.insertBefore(job.holder, job.source.nextSibling)
          const record = {
            source: job.source,
            holder: job.holder,
            root: job.root,
            latestText: job.text,
            mode: job.mode,
            segments: job.segments,
            styleToken: 0
          }
          sourceRecords.set(job.source, record)
          holderRecords.set(job.holder, record)
          records.add(record)
          job.source.nodeValue = ''
          stats.transformedSources += 1
        }
        job.root.setAttribute(ROOT_ATTRIBUTE, job.mode)
        activeBuildToken.delete(job.source)
      }

      function processBuildJob(job) {
        if (job.generation !== generation || activeBuildToken.get(job.source) !== job.token) return true
        if (!rootAllowed(job.root, preferences) || !job.root.isConnected || !job.root.contains(job.source)) {
          activeBuildToken.delete(job.source)
          if (job.existingRecord !== null && records.has(job.existingRecord)) removeRecord(job.existingRecord)
          return true
        }
        if (preferences.mode !== job.mode) {
          // Restart detached rendering at the new intensity; do not abandon the newest text.
          job.mode = preferences.mode
          job.cursor = 0
          job.holder.replaceChildren()
          job.segments.length = 0
          job.lastPlain = null
        }
        const end = nextChunkEnd(job.text, job.cursor)
        appendRenderedRange(job, job.cursor, end)
        job.cursor = end
        stats.renderChunks += 1
        if (job.cursor < job.text.length) return false
        finishBuild(job)
        return true
      }

      function processRestyleJob(job) {
        const { record } = job
        if (job.generation !== generation || job.token !== record.styleToken || !records.has(record)) return true
        if (preferences.mode !== job.mode || !rootAllowed(record.root, preferences)) return true
        const end = Math.min(record.segments.length, job.index + RESTYLE_WORDS_PER_SLICE)
        for (; job.index < end; job.index += 1) {
          const segment = record.segments[job.index]
          const parts = fixationParts(segment.word, job.mode)
          if (parts === null) continue
          segment.fixation.textContent = parts.prefix
          segment.suffix.nodeValue = parts.suffix
          stats.restyledWords += 1
        }
        if (job.index < record.segments.length) return false
        record.mode = job.mode
        record.root.setAttribute(ROOT_ATTRIBUTE, job.mode)
        return true
      }

      function pump() {
        frame = 0
        if (disposed || preferences.mode === 'off') {
          publishIdle()
          return
        }
        const started = performance.now()
        prepareScanJobs()
        let operations = 0
        while (performance.now() - started < FRAME_BUDGET_MS && operations < 200) {
          operations += 1
          if (restyleJobs.length > 0) {
            if (processRestyleJob(restyleJobs[0])) restyleJobs.shift()
            continue
          }
          if (buildJobs.length > 0) {
            if (processBuildJob(buildJobs[0])) buildJobs.shift()
