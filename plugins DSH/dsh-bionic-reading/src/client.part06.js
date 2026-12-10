            continue
          }
          const scan = scanJobs[0]
          if (scan === undefined) break
          const node = scan.walker.nextNode()
          if (node === null) {
            scanJobs.shift()
            continue
          }
          stats.scannedNodes += 1
          enqueueSource(node, scan.root)
        }
        stats.maxPumpMs = Math.max(stats.maxPumpMs, performance.now() - started)
        observer?.takeRecords()
        prepareScanJobs()
        if (pendingScans.length > 0 || scanJobs.length > 0 || buildJobs.length > 0 || restyleJobs.length > 0) schedule()
        else publishIdle()
      }

      function handleHolderConflict(record) {
        if (!records.has(record)) return
        const count = (conflictCounts.get(record.source) ?? 0) + 1
        conflictCounts.set(record.source, count)
        stats.conflicts += 1
        const root = record.root
        const source = record.source
        removeRecord(record)
        if (count >= 2) {
          blockedSources.add(source)
          return
        }
        if (source.isConnected && rootAllowed(root, preferences)) enqueueSource(source, root)
      }

      function handleRemovedNode(node) {
        if (node instanceof Text) {
          const record = sourceRecords.get(node)
          if (record !== undefined) removeRecord(record)
          return
        }
        if (!(node instanceof Element) && !(node instanceof DocumentFragment)) return
        if (node instanceof Element) {
          const direct = holderRecords.get(node)
          if (direct !== undefined) handleHolderConflict(direct)
        }
        const holders = node.querySelectorAll?.(HOLDER_SELECTOR) ?? []
        for (const holder of Array.from(holders)) {
          const record = holderRecords.get(holder)
          if (record !== undefined) removeRecord(record)
        }
      }

      function handleAddedNode(node) {
        if (node instanceof Element && (node.hasAttribute(HOLDER_ATTRIBUTE) || node.closest(HOLDER_SELECTOR) !== null)) return false
        if (node instanceof Text) {
          const root = rootForNode(node)
          if (root !== null && rootAllowed(root, preferences)) {
            enqueueSource(node, root)
            return true
          }
          return false
        }
        if (!(node instanceof Element) && !(node instanceof DocumentFragment)) return false
        let matched = false
        if (node instanceof Element && node.matches(TARGET_MARKER_SELECTOR) && isAssistantTextRoot(node)) {
          enqueueRoot(node)
          matched = true
        }
        for (const root of Array.from(node.querySelectorAll?.(TARGET_SELECTOR) ?? [])) {
          enqueueRoot(root)
          matched = true
        }
        if (node instanceof Element) {
          const parentRoot = rootForNode(node)
          if (parentRoot !== null && rootAllowed(parentRoot, preferences)) {
            enqueueSubtree(node, parentRoot)
            matched = true
          }
        }
        return matched
      }

      function handleAttribute(target, attributeName) {
        if (!(target instanceof HTMLElement)) return false
        if (attributeName === TEXT_SOURCE_ATTRIBUTE) {
          if (target.hasAttribute(TEXT_SOURCE_ATTRIBUTE) && isAssistantTextRoot(target)) enqueueRoot(target)
          else restoreRoot(target)
          return true
        }
        if (attributeName === FLOW_KIND_ATTRIBUTE) {
          let handled = false
          for (const root of Array.from(target.querySelectorAll(TARGET_MARKER_SELECTOR))) {
            if (isAssistantTextRoot(root)) enqueueRoot(root)
            else if (root.hasAttribute(ROOT_ATTRIBUTE)) restoreRoot(root)
            handled = true
          }
          return handled
        }
        if (['data-variant', 'data-chat-group-part', 'data-turn-process-inline'].includes(attributeName)) {
          const roots = target.matches(TARGET_MARKER_SELECTOR)
            ? [target]
            : Array.from(target.querySelectorAll(TARGET_MARKER_SELECTOR))
          for (const root of roots) enqueueRoot(root)
          return roots.length > 0
        }
        return false
      }

      function handleMutations(mutations) {
        if (disposed || preferences.mode === 'off') return
        stats.mutationBatches += 1
        let relevant = false
        const trackedChanges = new Map()
        for (const mutation of mutations) {
          if (mutation.type !== 'characterData' || !sourceRecords.has(mutation.target)) continue
          const source = mutation.target
          if (!trackedChanges.has(source)) trackedChanges.set(source, { text: source.nodeValue ?? '', fromEmpty: false })
          // Our own write to the source is always nonempty -> empty. A batch
          // ending in empty with a change from empty captures a host clear.
          if (mutation.oldValue === '') trackedChanges.get(source).fromEmpty = true
        }
        // Use the final host value once, before callbacks below can empty or
        // restore the node during removal, attribute changes or reconciliation.
        for (const [source, { text, fromEmpty }] of trackedChanges) {
          const record = sourceRecords.get(source)
          if (text !== '') {
            enqueueBuild(source, record.root, text, record)
            relevant = true
          } else if (fromEmpty) {
            removeRecord(record, '')
            relevant = true
          }
        }
        for (const mutation of mutations) {
          if (mutation.type === 'characterData') {
            const source = mutation.target
            if (trackedChanges.has(source)) continue
            if (source.parentElement?.closest(HOLDER_SELECTOR) !== null) continue
            const root = rootForNode(source)
            if (root !== null && rootAllowed(root, preferences)) {
              enqueueSource(source, root)
              relevant = true
            }
            continue
          }
          if (mutation.type === 'attributes') {
