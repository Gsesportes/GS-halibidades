        record("separate reasoning preference", reasoning_toggle)

        def direct_mode_change() -> None:
            page.evaluate("window.readingApi.preferencesStore.setMode('strong')")
            wait_idle(page)
            check(page.evaluate("window.readingApi.preferencesStore.getSnapshot().mode") == "strong", "Direct mode choice failed")
            check(page.locator("#response").get_attribute("data-gs-reading-focus-mode") == "strong", "Root mode not updated")
        record("direct mode selection and chunked restyle", direct_mode_change)

        def source_removal() -> None:
            page.evaluate("""
              () => {
                const source = window.readingRefs.responseText
                window.removedSourceParent = source.parentNode
                source.remove()
              }
            """)
            page.wait_for_timeout(80)
            wait_idle(page)
            check(page.locator("#response-p [data-gs-reading-holder]").count() == 0, "Holder survived source removal")
            restored_value = page.evaluate("window.readingRefs.responseText.nodeValue")
            check(restored_value == "Conteúdo atualizado pelo React permanece legível.", "Detached source was not restored")
            page.evaluate("window.removedSourceParent.prepend(window.readingRefs.responseText)")
            wait_idle(page)
            check(page.locator("#response-p [data-gs-reading-holder]").count() == 1, "Reinserted source was not transformed once")
        record("source removal and reinsertion", source_removal)

        def detached_cleanup() -> None:
            page.evaluate("""
              () => {
                const item = window.addAssistantRoot('detached-root', 'Conteúdo desmontado precisa ser restaurado.', true)
                window.detachedItem = item
              }
            """)
            wait_idle(page)
            check(page.locator("#detached-root [data-gs-reading-holder]").count() > 0, "Detached test root was not transformed")
            page.evaluate("window.detachedItem.seat.remove()")
            page.wait_for_timeout(80)
            wait_idle(page)
            check(page.evaluate("window.detachedItem.textNode.nodeValue") == "Conteúdo desmontado precisa ser restaurado.", "Removed subtree source was not restored")
            check(page.evaluate("window.detachedItem.root.querySelectorAll('[data-gs-reading-holder]').length") == 0, "Removed subtree retained holders")
        record("detached subtree cleanup", detached_cleanup)

        def performance_scale() -> None:
            text = " ".join(["palavraextensa"] * 5000)
            page.evaluate("window.readingController.resetStats()")
            page.evaluate("text => { const item = window.addAssistantRoot('scale-root', text, true); window.scaleItem = item }", text)
            wait_idle(page, 30000)
            snapshot = page.evaluate("window.readingController.snapshot()")
            fixes = page.locator("#scale-root [data-gs-reading-fix]").count()
            holders = page.locator("#scale-root [data-gs-reading-holder]").count()
            check(fixes == 5000, f"Expected 5000 fixation spans, got {fixes}")
            check(holders == 1, f"Expected one holder per source node, got {holders}")
            check(snapshot["maxPumpMs"] < 10, f"Pump slice exceeded reviewed 10 ms threshold: {snapshot['maxPumpMs']} ms")
            results["metrics"]["scale_5000_words"] = {**snapshot, "fixation_spans": fixes, "holders": holders}
        record("5000-word batching and DOM count", performance_scale)

        def performance_restyle() -> None:
            page.evaluate("window.readingController.resetStats()")
            page.evaluate("window.readingApi.preferencesStore.setMode('medium')")
            wait_idle(page, 30000)
            snapshot = page.evaluate("window.readingController.snapshot()")
            check(snapshot["restyledWords"] >= 5000, f"Large message was not restyled incrementally: {snapshot}")
            check(snapshot["maxPumpMs"] < 10, f"Restyle slice exceeded reviewed 10 ms threshold: {snapshot['maxPumpMs']} ms")
            check(page.locator("#scale-root [data-gs-reading-holder]").count() == 1, "Restyle duplicated the holder")
            results["metrics"]["restyle_5000_words"] = snapshot
        record("5000-word incremental mode change", performance_restyle)

        def off_and_dispose() -> None:
            page.evaluate("window.readingApi.preferencesStore.setMode('off')")
