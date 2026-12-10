            relevant = handleAttribute(mutation.target, mutation.attributeName) || relevant
            continue
          }
          for (const removed of mutation.removedNodes) handleRemovedNode(removed)
          for (const added of mutation.addedNodes) relevant = handleAddedNode(added) || relevant
        }
        if (!relevant) stats.unrelatedMutations += 1
        schedule()
      }

      function connectObserver() {
        if (observer !== null || preferences.mode === 'off' || disposed) return
        observer = new MutationObserver(handleMutations)
        observer.observe(document.documentElement, {
          childList: true,
          subtree: true,
          characterData: true,
          characterDataOldValue: true,
          attributes: true,
          attributeFilter: [
            TEXT_SOURCE_ATTRIBUTE,
            FLOW_KIND_ATTRIBUTE,
            'data-variant',
            'data-chat-group-part',
            'data-turn-process-inline'
          ]
        })
      }

      function disconnectObserver() {
        observer?.disconnect()
        observer = null
      }

      function clearWork() {
        generation += 1
        pendingScans.length = 0
        queuedScanNodes.clear()
        scanJobs.length = 0
        buildJobs.length = 0
        restyleJobs.length = 0
        if (frame !== 0) cancelFrame(frame)
        frame = 0
      }

      function reconcilePendingMutations() {
        const pending = observer?.takeRecords()
        if (pending?.length) handleMutations(pending)
      }

      function applyPreferences(next) {
        const previous = preferences
        // Same-turn host edits, including clears, must win before we restore.
        reconcilePendingMutations()
        preferences = next
        if (next.mode === 'off') {
          disconnectObserver()
          clearWork()
          restoreAll()
          publishIdle()
          return
        }
        if (previous.mode === 'off') {
          generation += 1
          connectObserver()
          queueAllRoots()
          schedule()
          return
        }
        if (previous.includeReasoning && !next.includeReasoning) {
          for (const record of [...records]) {
            if (isReasoningRoot(record.root)) removeRecord(record)
          }
        }
        if (previous.mode !== next.mode) {
          for (const record of [...records]) {
            if (rootAllowed(record.root, next)) enqueueRestyle(record)
            else removeRecord(record)
          }
        }
        if (!previous.includeReasoning && next.includeReasoning) queueAllRoots()
        observer?.takeRecords()
        schedule()
      }

      cleanupLegacyMarkup()
      const unsubscribe = preferencesStore.subscribe(() => applyPreferences(preferencesStore.getSnapshot()))
      if (preferences.mode !== 'off') {
        connectObserver()
        queueAllRoots()
        schedule()
      }

      return {
        dispose() {
          if (disposed) return
          reconcilePendingMutations()
          disposed = true
          disconnectObserver()
          unsubscribe()
          clearWork()
          restoreAll()
          publishIdle()
        },
        whenIdle,
        snapshot() {
          return {
            ...stats,
            observerActive: observer !== null,
            records: records.size,
            queuedScans: pendingScans.length + scanJobs.length,
            queuedBuilds: buildJobs.length,
            queuedRestyles: restyleJobs.length,
            mode: preferences.mode,
            includeReasoning: preferences.includeReasoning
          }
        },
        resetStats() {
          for (const key of Object.keys(stats)) stats[key] = 0
        }
      }
    }

    function createControl(t) {
      return function ReadingFocusControl() {
        const preferences = useSource(preferencesSource)
        const outline = useSource(outlineSource)
        return h('div', {
          className: 'gsrf_control',
          'data-mode': preferences.mode,
          'aria-label': t('control'),
          title: t('label')
        },
        h('span', { className: 'gsrf_label', 'aria-hidden': true }, t('label')),
        h('select', {
          className: 'gsrf_select',
          value: preferences.mode,
          'aria-label': t('intensity'),
          onChange: event => preferencesStore.setMode(event.currentTarget.value)
        }, MODES.map(mode => h('option', { key: mode, value: mode }, t(`mode.${mode}`)))),
        h('button', {
          className: 'gsrf_outline',
          type: 'button',
          title: t('outlineHelp'),
          'aria-pressed': outline,
          disabled: preferences.mode === 'off',
          onClick: () => outlineSource.set(!outlineSource.getSnapshot())
        }, t('outline')),
        h('label', { className: 'gsrf_scope', title: t('reasoning') },
          h('input', {
            type: 'checkbox',
            checked: preferences.includeReasoning,
            'aria-label': t('reasoning'),
            onChange: event => preferencesStore.setIncludeReasoning(event.currentTarget.checked)
          }),
          h('span', { className: 'gsrf_scopeText', 'aria-hidden': true }, t('scopeShort'))))
      }
    }

    const plugin = {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { pt, en }), 'gs-reading-focus: dictionaries')
        const t = ctx.locale.bind(NS)
        const ReadingFocusControl = createControl(t)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.plugin = PACKAGE_ID
          style.textContent = CSS
          document.head.appendChild(style)
          const root = document.documentElement
          const update = () => root.toggleAttribute(OUTLINE_ATTRIBUTE, outlineSource.getSnapshot())
          const unsubscribe = outlineSource.subscribe(update)
          update()
          return () => {
            unsubscribe()
            outlineSource.set(false)
            root.removeAttribute(OUTLINE_ATTRIBUTE)
            style.remove()
          }
        }, 'gs-reading-focus: styles')

        ctx.effect(() => {
          const controller = createDomController()
          return () => controller.dispose()
