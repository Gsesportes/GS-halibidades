                "els => els.map(el => el.parentElement.textContent)",
            )
            check(len(fixed_words) == 1, f"Unexpected technical-token transformations: {fixed_words}")
            check("normalidade" in fixed_words[0], "Ordinary word was not transformed")
        record("technical token exclusions", technical_tokens)

        def selection_and_copy() -> None:
            data = page.evaluate("""
              () => {
                const p = document.querySelector('#response-p')
                const range = document.createRange()
                range.selectNodeContents(p)
                const selection = getSelection()
                selection.removeAllRanges()
                selection.addRange(range)
                const text = selection.toString()
                const rich = document.createElement('div')
                rich.appendChild(range.cloneContents())
                selection.removeAllRanges()
                return { text, html: rich.innerHTML }
              }
            """)
            check(data["text"] == "Conteúdo atualizado pelo React permanece legível.", "Selection text changed")
            check("<strong" not in data["html"].lower(), "Rich copy contains semantic strong elements")
        record("selection and rich copy", selection_and_copy)

        def wrapping() -> None:
            dimensions = page.eval_on_selector("#wrap-box", "el => ({client: el.clientWidth, scroll: el.scrollWidth, height: el.clientHeight})")
            check(dimensions["scroll"] <= dimensions["client"] + 1, f"Long word overflowed: {dimensions}")
            check(dimensions["height"] > 20, f"Long word did not wrap: {dimensions}")
        record("long word wrapping", wrapping)

        def unrelated_mutations() -> None:
            page.evaluate("window.readingController.resetStats()")
            before = page.evaluate("window.readingController.snapshot()")
            for index in range(20):
                page.eval_on_selector("#composer", "(el, value) => { el.textContent = value }", f"Edição {index}")
            page.wait_for_timeout(100)
            wait_idle(page)
            after = page.evaluate("window.readingController.snapshot()")
            check(after["rootScans"] == before["rootScans"], f"Composer mutation rescanned roots: {before} -> {after}")
            check(after["scannedNodes"] == before["scannedNodes"], f"Composer mutation rescanned text: {before} -> {after}")
            results["metrics"]["composer_mutations"] = after
        record("unrelated compositor mutations do not rescan history", unrelated_mutations)

        def marker_transition() -> None:
            page.evaluate("""
              () => {
                const item = window.addAssistantRoot('late-root', 'Resposta final adicionada sem marcador.', false)
                window.lateRoot = item
              }
            """)
            page.wait_for_timeout(50)
            check(page.locator("#late-root [data-gs-reading-fix]").count() == 0, "Unmarked root was transformed")
            page.eval_on_selector("#late-root", "el => el.setAttribute('data-text-interaction-source', '')")
            wait_idle(page)
            check(page.locator("#late-root [data-gs-reading-fix]").count() > 0, "Marker addition was not detected")
            page.eval_on_selector("#late-root", "el => el.removeAttribute('data-text-interaction-source')")
            page.wait_for_timeout(80)
            wait_idle(page)
            check(page.locator("#late-root [data-gs-reading-holder]").count() == 0, "Marker removal did not restore root")
            check(page.locator("#late-root").inner_text() == "Resposta final adicionada sem marcador.", "Marker removal changed text")
        record("marker addition and removal", marker_transition)

        def reasoning_toggle() -> None:
            page.evaluate("window.readingApi.preferencesStore.setIncludeReasoning(true)")
            wait_idle(page)
            check(page.locator("#reasoning [data-gs-reading-fix]").count() > 0, "Reasoning option did not transform reasoning")
            page.evaluate("window.readingApi.preferencesStore.setIncludeReasoning(false)")
            wait_idle(page)
            check(page.locator("#reasoning [data-gs-reading-holder]").count() == 0, "Reasoning was not restored")
            check(page.locator("#reasoning-p").inner_text() == "Raciocínio concluído deve ser opcional.", "Reasoning text changed")
