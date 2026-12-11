window.__ModuleLoader__.load({
  id: 'dsh-bionic-reading',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PACKAGE_ID = 'dsh-bionic-reading'
    const PLUGIN_VERSION = '0.2.0-alpha.10'
    const NS = 'gs-reading-focus'
    const STORAGE_KEY = 'dsh.gs-reading-focus.v2'
    const LEGACY_STORAGE_KEY = 'dsh.gs-bionic-reading.v1'

    const MODES = Object.freeze(['off', 'super-soft', 'soft', 'medium', 'strong'])
    const MODE_RATIOS = Object.freeze({ 'super-soft': 0.35, soft: 0.35, medium: 0.5, strong: 0.65 })
    const TEXT_SOURCE_ATTRIBUTE = 'data-text-interaction-source'
    const FLOW_KIND_ATTRIBUTE = 'data-chat-flow-kind'
    const ROOT_ATTRIBUTE = 'data-gs-reading-focus-mode'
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
      control: 'Reading-focus control'
    }

    const CSS = [
      '.gsrf_control{position:relative;box-sizing:border-box;flex:none;color:var(--dsw-alias-label-secondary,currentColor);font:inherit;-webkit-app-region:no-drag}',
      '.gsrf_trigger{display:flex;align-items:center;gap:4px;min-height:28px;padding:3px 6px;white-space:nowrap;list-style:none;border:1px solid transparent;border-radius:6px;background:transparent;cursor:pointer;font-size:12px;line-height:18px}',
      '.gsrf_trigger::-webkit-details-marker{display:none}',
      '.gsrf_icon,.gsrf_chevron{display:block;flex:none}',
      '.gsrf_control[data-mode]:not([data-mode="off"]) .gsrf_trigger{color:var(--dsw-alias-label-primary,currentColor)}',
      '.gsrf_trigger:hover,.gsrf_control[open] .gsrf_trigger,.gsrf_option:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.16));color:var(--dsw-alias-label-primary,currentColor)}',
      '.gsrf_control[open] .gsrf_chevron{rotate:180deg}',
      '.gsrf_trigger:focus-visible,.gsrf_option:focus-visible,.gsrf_scope input:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4f7cff));outline-offset:1px}',
      '.gsrf_panel{position:absolute;inset-inline-end:0;top:calc(100% + 5px);z-index:20;width:min(186px,calc(100vw - 28px));box-sizing:border-box;padding:4px;border:1px solid var(--dsw-alias-border-l3,rgba(127,127,127,.35));border-radius:8px;background:var(--dsw-alias-bg-base,Canvas);color:var(--dsw-alias-label-primary,CanvasText);box-shadow:0 5px 18px rgba(0,0,0,.2)}',
      '.gsrf_option{width:100%;height:28px;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:2px 6px;font:inherit;font-size:12px;color:inherit;text-align:start;border:0;border-radius:4px;background:transparent;cursor:pointer}',
      '.gsrf_option[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.16));font-weight:600}',
      '.gsrf_check{display:inline-flex;width:13px;justify-content:center;color:var(--dsw-alias-state-business-primary,currentColor)}',
      '.gsrf_scope{display:flex;align-items:center;gap:6px;padding:6px 5px 3px;margin-top:3px;border-top:1px solid var(--dsw-alias-border-l3,rgba(127,127,127,.35));font-size:12px;line-height:16px;cursor:pointer}',
      '.gsrf_scope input{margin:0;accent-color:var(--dsw-alias-state-business-primary,#4f7cff)}',
      '.gsrf_holder{display:inline}',
      // Keep the weights verified with the diagnostic contour disabled.
      `[${ROOT_ATTRIBUTE}="super-soft"] .gsrf_fix{font-weight:500}`,
      `[${ROOT_ATTRIBUTE}="soft"] .gsrf_fix{font-weight:525}`,
      `[${ROOT_ATTRIBUTE}="medium"] .gsrf_fix{font-weight:575}`,
      `[${ROOT_ATTRIBUTE}="strong"] .gsrf_fix{font-weight:625}`,
      '@container(max-width:560px){.gsrf_trigger{padding-inline:4px;font-size:11px}}'
    ].join('')

    function normalizeMode(value) {
      return MODES.includes(value) ? value : 'off'
    }

    function normalizePreferences(value) {
      const mode = normalizeMode(value?.mode)
