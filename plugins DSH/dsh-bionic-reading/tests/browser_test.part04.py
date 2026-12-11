            wait_idle(page)
            snapshot = page.evaluate("window.readingController.snapshot()")
            check(snapshot["observerActive"] is False, "Observer stayed active after off")
            check(page.locator("[data-gs-reading-holder]").count() == 0, "Holders remained after off")
            check(page.locator("#response-p").inner_text() == "Conteúdo atualizado pelo React permanece legível.", "Off restoration changed response")
            page.evaluate("window.readingController.dispose()")
            check(page.locator("[data-gs-reading-holder]").count() == 0, "Dispose left holders")
        record("off mode and unload cleanup", off_and_dispose)

        def reload_without_duplicates() -> None:
            page.evaluate("""
              () => {
                window.readingController2 = window.readingApi.createDomController()
                window.readingApi.preferencesStore.setMode('soft')
              }
            """)
            page.evaluate("timeout => window.readingController2.whenIdle(timeout)", 10000)
            page.wait_for_timeout(40)
            check(page.locator("#response-p [data-gs-reading-holder]").count() == 1, "Reload produced duplicate holders")
            page.evaluate("window.readingController2.dispose()")
            check(page.locator("[data-gs-reading-holder]").count() == 0, "Reload cleanup left holders")
            page.evaluate("window.readingApi.preferencesStore.setMode('off')")
        record("controller reload without duplicate holders", reload_without_duplicates)

        def plugin_lifecycle() -> None:
            data = page.evaluate("""
              () => {
                const disposers = []
                const registered = []
                const ctx = {
                  effect(setup) {
                    const dispose = setup()
                    if (typeof dispose === 'function') disposers.push(dispose)
                    return () => { if (typeof dispose === 'function') dispose() }
                  },
                  locale: {
                    register() { return () => {} },
                    bind() { return key => key }
                  },
                  slots: {
                    inject(_key, setup) {
                      const dispose = setup()
                      if (typeof dispose === 'function') disposers.push(dispose)
                      return () => { if (typeof dispose === 'function') dispose() }
                    },
                    register(options, component) {
                      registered.push({ options, component })
                      return () => {}
                    }
                  }
                }
                window.readingPlugin.apply(ctx)
                const entry = registered[0]
                const rendered = entry.component()
                const styleCount = document.querySelectorAll('style[data-plugin="dsh-bionic-reading"]').length
                const [trigger, panel] = rendered.children
                const menuModes = panel.children.filter(child => child.type === 'button').length
                const menuPresent = rendered.type === 'details' && trigger.type === 'summary'
                  && trigger.children[0].type === 'svg' && menuModes === 5
                  && panel.children.some(child => child.type === 'label' && child.children[0].type === 'input')
                for (const dispose of disposers.reverse()) dispose()
                return {
                  styleCount,
                  styleAfterCleanup: document.querySelectorAll('style[data-plugin="dsh-bionic-reading"]').length,
                  slotId: entry.options.id,
                  slotName: entry.options.name,
                  slotOrder: entry.options.order,
                  menuPresent
                }
              }
            """)
            check(data["styleCount"] == 1, f"Plugin style was not installed once: {data}")
            check(data["styleAfterCleanup"] == 0, f"Plugin style was not removed: {data}")
            check(data["slotId"] == "gs-reading-focus", f"Unexpected header slot id: {data}")
            check(data["slotName"] == "conversation.session.header.utilities" and data["slotOrder"] == 9,
                  f"Control must be in the header just before Side: {data}")
            check(data["menuPresent"], f"Book trigger, levels or reasoning toggle missing: {data}")
        record("plugin slot, control and style lifecycle", plugin_lifecycle)

        def transition(case: str) -> None:
            fresh = context.new_page()
            try:
                fresh.set_content(HARNESS.read_text(encoding="utf-8"), wait_until="load")
                fresh.add_script_tag(path=str(CLIENT))
                fresh.add_script_tag(path=str(TRANSITIONS))
                data = fresh.evaluate("window.runReadingTransition", case)
                check(data["ok"], f"Unexpected text or focus after {case}: {data}")
            finally:
                fresh.close()

        for case in ("append-switch", "update-switch", "update-off", "update-unload", "same-turn-switch"):
            record(f"pending render: {case}", lambda case=case: transition(case))

        def weights_follow_mode() -> None:
            fresh = context.new_page()
            try:
                fresh.set_content(HARNESS.read_text(encoding="utf-8"), wait_until="load")
                fresh.add_script_tag(path=str(CLIENT))
                fresh.add_script_tag(path=str(TRANSITIONS))
                data = fresh.evaluate("window.runReadingWeightTest")
                for palette in data.values():
                    check(palette["off"], f"Off left highlights: {palette}")
                    check(palette["preserved"], f"Text or a protected link changed: {palette}")
                    check(palette["prefixes"] == ["Le", "Le", "Leit", "Leitu"], f"Prefix lengths changed: {palette}")
                    check(palette["weights"] == [500, 525, 575, 625], f"Wrong native font weights: {palette}")
                    check(palette["strokes"] == [0, 0, 0, 0] and palette["shadows"] == ["none"] * 4,
                          f"Highlights must not draw outlines or shadows: {palette}")
            finally:
                fresh.close()
        record("mode typography in light and dark palettes", weights_follow_mode)

        def clear_text(case: str) -> None:
            fresh = context.new_page()
            try:
                fresh.set_content(HARNESS.read_text(encoding="utf-8"), wait_until="load")
                fresh.add_script_tag(path=str(CLIENT))
                fresh.add_script_tag(path=str(TRANSITIONS))
                observed = fresh.evaluate("window.runReadingClearTest", case)
                check(observed["ok"], f"Unexpected text after explicit clear: {observed}")
            finally:
                fresh.close()

        for case in ("clear-only", "clear-and-off", "clear-and-unload",
                     "update-before-clear", "update-after-clear", "marker-before-clear"):
            record(f"explicit host text clear: {case}", lambda case=case: clear_text(case))

        results["summary"] = {"passed": len(results["tests"]), "failed": 0}
        browser.close()

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(results, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        error = {"summary": {"passed": 0, "failed": 1}, "error": f"{type(exc).__name__}: {exc}"}
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_text(json.dumps(error, ensure_ascii=False, indent=2), encoding="utf-8")
