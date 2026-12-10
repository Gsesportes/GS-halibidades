from __future__ import annotations

import json
import os
import pathlib
import sys
import time
from typing import Any

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
HARNESS = ROOT / "tests" / "browser-harness.html"
CLIENT = ROOT / "client.js"
TRANSITIONS = ROOT / "tests" / "browser-transitions.js"
OUTPUT = pathlib.Path(os.environ.get("DSH_TEST_OUTPUT", ROOT / "validation-output" / "browser-results.json"))


def check(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def wait_idle(page, timeout: int = 10000) -> None:
    page.evaluate("timeout => window.readingController.whenIdle(timeout)", timeout)
    page.wait_for_timeout(40)


def main() -> int:
    results: dict[str, Any] = {"tests": [], "metrics": {}}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=os.environ.get("DSH_TEST_CHROMIUM"))
        context = browser.new_context(viewport={"width": 1280, "height": 900}, offline=True)
        page = context.new_page()
        page.set_content(HARNESS.read_text(encoding="utf-8"), wait_until="load")
        page.add_script_tag(path=str(CLIENT))
        check(page.evaluate("window.setupReadingFocusHarness()"), "Harness setup failed")

        def record(name: str, fn) -> None:
            started = time.perf_counter()
            fn()
            results["tests"].append({"name": name, "status": "passed", "duration_ms": round((time.perf_counter() - started) * 1000, 3)})

        record("observer stays disconnected while off", lambda: check(
            page.evaluate("window.readingController.snapshot().observerActive") is False,
            "Observer must be inactive in off mode",
        ))

        def activate_soft() -> None:
            page.evaluate("window.readingApi.preferencesStore.setMode('soft')")
            wait_idle(page)
            snapshot = page.evaluate("window.readingController.snapshot()")
            check(snapshot["observerActive"] is True, "Observer should be active")
            check(page.locator("#response [data-gs-reading-fix]").count() > 0, "Assistant response was not transformed")
            check(page.locator("#user-message [data-gs-reading-fix]").count() == 0, "User message must not be transformed")
            check(page.locator("#reasoning [data-gs-reading-fix]").count() == 0, "Reasoning must be off by default")
            check(page.locator("strong[data-gs-reading-fix]").count() == 0, "Semantic strong elements were generated")
            check(page.locator("#code [data-gs-reading-fix]").count() == 0, "Code was transformed")
            check(page.locator("#link [data-gs-reading-fix]").count() == 0, "Link was transformed")
            check(page.locator("#heading [data-gs-reading-fix]").count() == 0, "Heading was transformed")
        record("scope and protected content", activate_soft)

        def original_node_preserved() -> None:
            data = page.evaluate("""
              () => ({
                connected: window.readingRefs.responseText.isConnected,
                value: window.readingRefs.responseText.nodeValue,
                nextIsHolder: window.readingRefs.responseText.nextSibling?.hasAttribute?.('data-gs-reading-holder') === true,
                visible: document.querySelector('#response-p').textContent
              })
            """)
            check(data["connected"], "React-owned source node was detached")
            check(data["value"] == "", "Source node should stay connected and empty")
            check(data["nextIsHolder"], "Visual holder is not adjacent to its source")
            check(data["visible"] == "Leitura organizada facilita compreensão e memória.", "Visible text changed")
        record("preserves React-owned text node", original_node_preserved)

        def react_update() -> None:
            page.evaluate("window.readingRefs.responseText.nodeValue = 'Conteúdo atualizado pelo React permanece legível.'")
            wait_idle(page)
            check(page.locator("#response-p").inner_text() == "Conteúdo atualizado pelo React permanece legível.", "React update did not reach presentation")
            check(page.evaluate("window.readingRefs.responseText.isConnected"), "Source disconnected after update")
            check(page.evaluate("window.readingRefs.responseText.nodeValue") == "", "Updated source was not re-emptied")
        record("react text update", react_update)

        def technical_tokens() -> None:
            fixed_words = page.eval_on_selector_all(
                "#technical-p [data-gs-reading-fix]",
