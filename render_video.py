import asyncio
import os
import subprocess
from playwright.async_api import async_playwright

async def render():
    target_dir = os.path.dirname(os.path.abspath(__file__))
    output_mp4 = os.path.join(target_dir, "explainer_preview.mp4")
    temp_dir = os.path.join(target_dir, ".video_temp")
    os.makedirs(temp_dir, exist_ok=True)

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=temp_dir,
            record_video_size={"width": 1920, "height": 1080}
        )
        page = await context.new_page()

        file_path = "file://" + os.path.join(target_dir, "index.html")
        print(f"Loading {file_path} for programmatic video render...")
        await page.goto(file_path, wait_until="networkidle")
        await page.wait_for_timeout(1000)

        # 1. Hero overview (motion canvas in action)
        await page.wait_for_timeout(2500)

        # 2. Scroll to Module 1 Cardano
        m1 = page.locator("#modul-casus")
        if await m1.count() > 0:
            await m1.scroll_into_view_if_needed()
            await page.wait_for_timeout(1000)
            slider_p = page.locator("#slider-p")
            if await slider_p.count() > 0:
                for val in ["18", "15", "12", "9"]:
                    await slider_p.fill(val)
                    await page.wait_for_timeout(350)

        # 3. Scroll to Module 2 Argand plane
        m2 = page.locator("#modul-geometria")
        if await m2.count() > 0:
            await m2.scroll_into_view_if_needed()
            await page.wait_for_timeout(1000)
            btn_rot = page.locator("#btn-rot90")
            if await btn_rot.count() > 0:
                await btn_rot.click()
                await page.wait_for_timeout(600)
                await btn_rot.click()
                await page.wait_for_timeout(600)

        # 4. Scroll to Module 4 Spiral
        m4 = page.locator("#modul-mnozenie")
        if await m4.count() > 0:
            await m4.scroll_into_view_if_needed()
            await page.wait_for_timeout(1000)
            slider_n = page.locator("#slider-spiral-n")
            if await slider_n.count() > 0:
                for n_val in ["4", "6", "8", "10"]:
                    await slider_n.fill(n_val)
                    await page.wait_for_timeout(350)

        # 5. Scroll to Module 5 Roots of unity
        m5 = page.locator("#modul-pierwiastki")
        if await m5.count() > 0:
            await m5.scroll_into_view_if_needed()
            await page.wait_for_timeout(1000)
            slider_roots = page.locator("#slider-roots-n")
            if await slider_roots.count() > 0:
                for r_val in ["3", "5", "6", "8", "12"]:
                    await slider_roots.fill(r_val)
                    await page.wait_for_timeout(350)

        # 6. Scroll to Module 7 RLC circuit
        m7 = page.locator("#modul-inzynieria")
        if await m7.count() > 0:
            await m7.scroll_into_view_if_needed()
            await page.wait_for_timeout(1000)
            slider_omega = page.locator("#slider-rlc-omega")
            if await slider_omega.count() > 0:
                for om in ["250", "350", "447", "600"]:
                    await slider_omega.fill(om)
                    await page.wait_for_timeout(350)

        await page.wait_for_timeout(1000)
        await context.close()
        await browser.close()

    video_files = [os.path.join(temp_dir, f) for f in os.listdir(temp_dir) if f.endswith(".webm")]
    if not video_files:
        raise RuntimeError("No recorded video found in temp dir")

    recorded_webm = video_files[0]
    print(f"Recorded webm: {recorded_webm}, transcoding to MP4 via ffmpeg...")

    cmd = [
        "/opt/homebrew/bin/ffmpeg", "-y",
        "-i", recorded_webm,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        "-preset", "fast",
        "-movflags", "+faststart",
        output_mp4
    ]
    subprocess.run(cmd, check=True)

    for f in os.listdir(temp_dir):
        os.remove(os.path.join(temp_dir, f))
    os.rmdir(temp_dir)
    print(f"Successfully generated video preview at {output_mp4}")

if __name__ == "__main__":
    asyncio.run(render())
