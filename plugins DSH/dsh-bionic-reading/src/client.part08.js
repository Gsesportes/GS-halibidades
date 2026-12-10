        }, 'gs-reading-focus: assistant presentation')

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'gs-reading-focus',
          order: 60,
          locale: NS
        }, ReadingFocusControl))
      }
    }

    if (globalThis.__DSH_READING_FOCUS_TEST__ === true) {
      Object.defineProperty(plugin, '__test', {
        value: {
          normalizeMode,
          normalizePreferences,
          graphemesOf,
          fixationParts,
          tokenizeText,
          tokenizeRange,
          hasFixableWord,
          mayContainFixableWord,
          isReasoningRoot,
          isAssistantTextRoot,
          rootAllowed,
          createDomController,
          cleanupLegacyMarkup,
          preferencesStore,
          MODES,
          PLUGIN_VERSION,
          selectors: {
            TARGET_SELECTOR,
            HOLDER_SELECTOR,
            FIX_ATTRIBUTE,
            ROOT_ATTRIBUTE
          }
        },
        enumerable: false
      })
    }
    return plugin
  }
})
