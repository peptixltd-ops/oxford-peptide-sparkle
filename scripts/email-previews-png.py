"""Screenshot every flows/medusa_previews/*.html to a PNG (600px email width, full page)."""
import glob, os, sys
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "/workspace/orp/flows/medusa_previews"
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 640, "height": 900}, device_scale_factor=1)
    for f in sorted(glob.glob(os.path.join(out, "*.html"))):
        pg.goto("file://" + f)
        pg.wait_for_load_state("networkidle")
        pg.screenshot(path=f[:-5] + ".png", full_page=True)
        print(f[:-5] + ".png")
    b.close()
