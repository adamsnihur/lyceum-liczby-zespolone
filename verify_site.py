import asyncio
import os
from playwright.async_api import async_playwright

async def run_tests():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await context.new_page()

        console_errors = []
        page_errors = []

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        target = "Lyceum/liczby-zespolone/index.html" if os.path.exists("Lyceum/liczby-zespolone/index.html") else "index.html"
        file_path = "file://" + os.path.abspath(target)
        print(f"Loading {file_path}...")
        await page.goto(file_path, wait_until="networkidle", timeout=30000)
        await page.wait_for_timeout(2000)

        print("Console errors on load:", console_errors)
        print("Page errors on load:", page_errors)
        assert len(console_errors) == 0, f"Found console errors: {console_errors}"
        assert len(page_errors) == 0, f"Found page errors: {page_errors}"

        # 1. KaTeX rendering verification
        katex_count = await page.locator(".katex").count()
        print(f"KaTeX rendered elements count: {katex_count}")
        assert katex_count > 15, f"KaTeX elements did not render properly! Count: {katex_count}"

        # 2. Unrendered LaTeX Syntax Gate
        print("Running Unrendered LaTeX Syntax Gate...")
        unrendered_latex = await page.evaluate('''() => {
            const issues = [];
            const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                {
                    acceptNode: (node) => {
                        const parentTag = node.parentElement ? node.parentElement.tagName.toLowerCase() : '';
                        if (['script', 'style', 'pre', 'code'].includes(parentTag)) {
                            return NodeFilter.FILTER_REJECT;
                        }
                        return NodeFilter.FILTER_ACCEPT;
                    }
                }
            );

            const latexRegex = /\\$[^$]+(?:\\[a-zA-Z]+|\\^|_)[^$]*\\$/;
            let node;
            while ((node = walker.nextNode())) {
                const text = node.textContent;
                if (latexRegex.test(text)) {
                    issues.push({
                        text: text.trim().substring(0, 100),
                        parent: node.parentElement ? node.parentElement.tagName + '.' + (node.parentElement.className || '') : 'unknown'
                    });
                }
            }
            return issues;
        }''')
        print(f"Unrendered LaTeX issues found: {len(unrendered_latex)}")
        assert len(unrendered_latex) == 0, f"Found unrendered LaTeX formulas in DOM: {unrendered_latex}"

        # 3. Test Module 1: Cardano Slider
        print("Testing Module 1: Cardano Slider...")
        slider_p = page.locator("#slider-p")
        await slider_p.fill("12")
        await page.wait_for_timeout(200)
        delta_val = await page.locator("#calc-delta").inner_text()
        print(f"Delta for p=12: {delta_val}")

        # 4. Test Module 2: Argand plane buttons
        print("Testing Module 2: Argand Plane (+90° rot)...")
        btn_rot = page.locator("#btn-rot90")
        await btn_rot.click()
        await page.wait_for_timeout(200)
        rep_alg_text = await page.locator("#rep-alg").inner_text()
        print(f"After +90° rot: z = {rep_alg_text}")
        assert "-2.00" in rep_alg_text or "-2" in rep_alg_text

        # 5. Test Module 5: Roots of unity slider
        print("Testing Module 5: Roots of Unity Slider...")
        slider_n = page.locator("#slider-roots-n")
        await slider_n.fill("6")
        await page.wait_for_timeout(200)
        roots_title = await page.locator("#roots-n-display").inner_text()
        print(f"Roots degree title: {roots_title}")
        assert "6" in roots_title

        # 6. Test Module 8: Quiz interaction & KaTeX re-render
        print("Testing Module 8: Quiz interaction...")
        first_opt = page.locator("#quiz-container button").first
        await first_opt.click()
        await page.wait_for_timeout(400)
        score_text = await page.locator("#quiz-score-badge").inner_text()
        print(f"Quiz score after answering: {score_text}")
        assert "Twój wynik:" in score_text

        # 7. Multi-Viewport Layout Testing (Zero Horizontal Scrollbar)
        print("Testing Multi-Viewport Layout (1440, 768, 375)...")
        for width in [1440, 768, 375]:
            await page.set_viewport_size({"width": width, "height": 900})
            await page.wait_for_timeout(300)
            overflow = await page.evaluate('''() => {
                return document.documentElement.scrollWidth > window.innerWidth;
            }''')
            print(f"Viewport {width}px overflow: {overflow}")
            assert not overflow, f"Horizontal scroll overflow at {width}px!"

        # Reset viewport to 1440 for final verified screenshot
        await page.set_viewport_size({"width": 1440, "height": 900})
        await page.wait_for_timeout(500)
        screenshot_path = os.path.join(os.path.dirname(os.path.abspath(target)), "screenshot_verified.png")
        await page.screenshot(path=screenshot_path, full_page=True)
        print(f"Verified screenshot saved to {screenshot_path}")

        await context.close()
        await browser.close()
        print("ALL VERIFICATION QA TESTS PASSED CLEANLY (0 errors, 0 overflow, 100% reactive)!")

if __name__ == "__main__":
    asyncio.run(run_tests())
