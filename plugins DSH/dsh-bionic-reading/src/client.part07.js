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
      const icon = (className, size, path) => h('svg', {
        className, width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false
      }, h('path', { d: path }))
      return function ReadingFocusControl() {
        const preferences = useSource(preferencesSource)
        const details = React.useRef(null)
        function close(focus) {
          const control = details.current
          if (!control?.open) return
          control.open = false
          if (focus) control.querySelector('summary')?.focus()
        }
        React.useEffect(() => {
          const control = details.current
          if (control === null) return undefined
          const doc = control.ownerDocument
          const outside = event => {
            if (control.open && !control.contains(event.target)) close(false)
          }
          const escape = event => {
            if (control.open && event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              close(true)
            }
          }
          doc.addEventListener('pointerdown', outside, true)
          control.addEventListener('keydown', escape)
          return () => {
            doc.removeEventListener('pointerdown', outside, true)
            control.removeEventListener('keydown', escape)
          }
        }, [])
        const label = t(`mode.${preferences.mode}`)
        return h('details', { ref: details, className: 'gsrf_control', 'data-mode': preferences.mode },
          h('summary', {
            className: 'gsrf_trigger', title: t('label'), 'aria-label': `${t('label')}: ${label}`
          },
          icon('gsrf_icon', 16, 'M12 6v14m-8-1V5c3.2-.9 5.6-.4 8 1 2.4-1.4 4.8-1.9 8-1v14c-3.2-.9-5.6-.4-8 1-2.4-1.4-4.8-1.9-8-1Z'),
          h('span', { className: 'gsrf_current' }, label),
          icon('gsrf_chevron', 12, 'm7 10 5 5 5-5')),
          h('div', { className: 'gsrf_panel', role: 'group', 'aria-label': t('intensity') },
            ...MODES.map(mode => h('button', {
              key: mode, type: 'button', className: 'gsrf_option', 'aria-pressed': preferences.mode === mode,
              onClick: () => { preferencesStore.setMode(mode); close(true) }
            }, t(`mode.${mode}`), h('span', { className: 'gsrf_check', 'aria-hidden': true }, preferences.mode === mode ? '✓' : ''))),
            h('label', { className: 'gsrf_scope', title: t('reasoning') },
              h('input', {
                type: 'checkbox', checked: preferences.includeReasoning, 'aria-label': t('reasoning'),
                onChange: event => preferencesStore.setIncludeReasoning(event.currentTarget.checked)
              }),
              h('span', { 'aria-hidden': true }, t('scopeShort')))))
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
          return () => style.remove()
        }, 'gs-reading-focus: styles')

        ctx.effect(() => {
          const controller = createDomController()
          return () => controller.dispose()
