        }, 'gs-reading-focus: assistant presentation')

        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'gs-reading-focus',
          order: 9,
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
