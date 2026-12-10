window.__ModuleLoader__.load({
  id: 'dsh-bionic-reading',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PACKAGE_ID = 'dsh-bionic-reading'
    const PLUGIN_VERSION = '0.2.0-alpha.7'
    const NS = 'gs-reading-focus'
    const STORAGE_KEY = 'dsh.gs-reading-focus.v2'
    const LEGACY_STORAGE_KEY = 'dsh.gs-bionic-reading.v1'

    const MODES = Object.freeze(['off', 'super-soft', 'soft', 'medium', 'strong'])
    const MODE_RATIOS = Object.freeze({ 'super-soft': 0.35, soft: 0.35, medium: 0.5, strong: 0.65 })
    const TEXT_SOURCE_ATTRIBUTE = 'data-text-interaction-source'
    const FLOW_KIND_ATTRIBUTE = 'data-chat-flow-kind'
    const ROOT_ATTRIBUTE = 'data-gs-reading-focus-mode'
    const OUTLINE_ATTRIBUTE = 'data-gs-reading-outline'
    const HOLDER_ATTRIBUTE = 'data-gs-reading-holder'
    const HOLDER_SELECTOR = `[${HOLDER_ATTRIBUTE}]`
    const FIX_ATTRIBUTE = 'data-gs-reading-fix'
    const TARGET_MARKER_SELECTOR = `[${TEXT_SOURCE_ATTRIBUTE}]`
    const FLOW_NODE_SELECTOR = `[${FLOW_KIND_ATTRIBUTE}]`
    const ASSISTANT_SELECTOR = `[${FLOW_KIND_ATTRIBUTE}="assistant-step"]`
    const TARGET_SELECTOR = `${ASSISTANT_SELECTOR} ${TARGET_MARKER_SELECTOR}`
    const REASONING_SELECTOR = '[data-variant="think"], [data-chat-group-part="reasoning"], [data-turn-process-inline]'

    const EXCLUDED_SELECTOR = [
      HOLDER_SELECTOR,
      'pre', 'code', 'kbd', 'samp', 'var',
      'textarea', 'input', 'select', 'option', 'button', 'summary',
      'svg', 'math', '.katex', '.katex-display',
      'a', 'strong', 'b', 'em', 'i', 'mark',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      '[contenteditable="true"]', '[role="textbox"]',
      '[aria-hidden="true"]', '[hidden]', '[inert]',
      '[data-text-interaction-exclude]',
      'script', 'style', 'noscript'
    ].join(',')
    const EXCLUDED_ROLES = new Set([
      'button', 'tab', 'menu', 'menubar', 'menuitem', 'menuitemradio', 'menuitemcheckbox',
      'option', 'switch', 'slider', 'spinbutton', 'combobox', 'listbox', 'searchbox',
      'textbox', 'toolbar', 'tooltip', 'progressbar', 'timer', 'img'
    ])

    const WORD_PATTERN = /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu
    const WORD_CHAR_PATTERN = /[\p{L}\p{M}'’]/u
    const LETTER_PATTERN = /\p{L}/u
    const MARK_PATTERN = /\p{M}/u
    const LATIN_WORD_PATTERN = /^[\p{Script=Latin}\p{M}]+(?:['’][\p{Script=Latin}\p{M}]+)*$/u
    const TECHNICAL_EDGE_PATTERN = /[\p{N}@._:/\\]/u
    const MAYBE_FIXABLE_PATTERN = /[\p{Script=Latin}\p{M}]{3}/u

    const FRAME_BUDGET_MS = 2.5
    const RENDER_CHUNK_CHARS = 600
    const RESTYLE_WORDS_PER_SLICE = 40

    const pt = {
      label: 'Foco de leitura',
      intensity: 'Intensidade do foco de leitura',
      reasoning: 'Aplicar também ao raciocínio concluído',
      scopeShort: 'Raciocínio',
      'mode.off': 'Desligado',
      'mode.super-soft': 'Super suave',
      'mode.soft': 'Suave',
      'mode.medium': 'Médio',
      'mode.strong': 'Forte',
      outline: 'Contorno',
      outlineHelp: 'Comparar o negrito com e sem contorno',
      control: 'Controle do foco de leitura'
    }
    const en = {
      label: 'Reading focus',
      intensity: 'Reading-focus intensity',
      reasoning: 'Also apply to completed reasoning',
      scopeShort: 'Reasoning',
      'mode.off': 'Off',
      'mode.super-soft': 'Extra soft',
      'mode.soft': 'Soft',
      'mode.medium': 'Medium',
      'mode.strong': 'Strong',
      outline: 'Outline',
      outlineHelp: 'Compare bold text with and without an outline',
      control: 'Reading-focus control'
    }

    const CSS = [
      '.gsrf_control{box-sizing:border-box;min-height:32px;border:.5px solid var(--dsw-alias-border-l3,rgba(127,127,127,.35));border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-primary,currentColor);font:inherit;display:inline-flex;align-items:center;gap:6px;padding:3px 7px}',
      '.gsrf_control:focus-within{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4f7cff));outline-offset:2px}',
      '.gsrf_control[data-mode]:not([data-mode="off"]){border-color:var(--dsw-alias-state-business-primary,#4f7cff);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4f7cff) 10%,transparent)}',
      '.gsrf_label{font-size:12px;line-height:18px;font-weight:650;white-space:nowrap}',
      '.gsrf_select{box-sizing:border-box;min-height:24px;max-width:112px;border:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.42));border-radius:6px;background:var(--dsw-alias-bg-base,transparent);color:inherit;font:inherit;font-size:11px;padding:1px 20px 1px 6px}',
      '.gsrf_scope{display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:16px;white-space:nowrap;cursor:pointer}',
      '.gsrf_scope input{margin:0;accent-color:var(--dsw-alias-state-business-primary,#4f7cff)}',
      '.gsrf_outline{font:inherit;font-size:11px;line-height:16px;min-height:24px;padding:1px 5px;color:inherit;background:transparent;border:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.42));border-radius:6px;cursor:pointer}',
      '.gsrf_outline[aria-pressed="true"]{border-color:var(--dsw-alias-state-business-primary,#4f7cff);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4f7cff) 16%,transparent)}',
      '.gsrf_outline:disabled{opacity:.55;cursor:default}',
      '.gsrf_holder{display:inline}',
      // Keep the original weights in both states to isolate the outline.
      `[${ROOT_ATTRIBUTE}="super-soft"] .gsrf_fix{font-weight:500}`,
      `[${ROOT_ATTRIBUTE}="soft"] .gsrf_fix{font-weight:525}`,
      `[${ROOT_ATTRIBUTE}="medium"] .gsrf_fix{font-weight:575}`,
      `[${ROOT_ATTRIBUTE}="strong"] .gsrf_fix{font-weight:625}`,
      `html[${OUTLINE_ATTRIBUTE}] [${ROOT_ATTRIBUTE}="super-soft"] .gsrf_fix{-webkit-text-stroke:0.018em currentColor}`,
      `html[${OUTLINE_ATTRIBUTE}] [${ROOT_ATTRIBUTE}="soft"] .gsrf_fix{-webkit-text-stroke:0.021em currentColor}`,
      `html[${OUTLINE_ATTRIBUTE}] [${ROOT_ATTRIBUTE}="medium"] .gsrf_fix{-webkit-text-stroke:0.027em currentColor}`,
      `html[${OUTLINE_ATTRIBUTE}] [${ROOT_ATTRIBUTE}="strong"] .gsrf_fix{-webkit-text-stroke:0.033em currentColor}`,
      '@media(max-width:640px){.gsrf_control{gap:4px;padding:3px 5px}.gsrf_label{display:none}.gsrf_select{max-width:106px;padding-right:16px}.gsrf_scopeText{font-size:0}.gsrf_scopeText::after{content:"R";font-size:11px}}',
      '@media(prefers-reduced-motion:reduce){.gsrf_control,.gsrf_select{transition:none}}'
    ].join('')

    function normalizeMode(value) {
      return MODES.includes(value) ? value : 'off'
    }

    function normalizePreferences(value) {
      const mode = normalizeMode(value?.mode)
