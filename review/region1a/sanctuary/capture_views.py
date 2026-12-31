import os
from playwright.sync_api import sync_playwright

ART = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/b46ac8c2-001b-43df-a009-c44e1a952204"
OUT = os.path.join(ART, "scratch")
os.makedirs(OUT, exist_ok=True)
URL = f"file://{ART}/guardian_sanctuary_design.html"

SHOTS = [
    ("v2_inactive_hero.png",     dict(cam="hero",     seq=0.0,  amb=0.68, variant="1a", dims=False, hud=False, time=1.2)),
    ("v2_activated_resting.png", dict(cam="hero",     seq=5.10, amb=0.16, variant="1a", dims=False, hud=False, time=2.1)),
    ("v2_pulse_peak.png",        dict(cam="hero",     seq=5.32, amb=0.12, variant="1a", dims=False, hud=False, time=2.4)),
    ("v2_front_ortho.png",       dict(cam="front",    seq=0.0,  amb=0.76, variant="1a", dims=False, hud=False, time=1.0)),
    ("v2_side_ortho.png",        dict(cam="side",     seq=0.0,  amb=0.76, variant="1a", dims=False, hud=False, time=1.0)),
    ("v2_top_ortho.png",         dict(cam="top",      seq=5.00, amb=0.28, variant="1a", dims=False, hud=False, time=1.5)),
    ("v2_gameplay_cam.png",      dict(cam="gameplay", seq=0.0,  amb=0.66, variant="1a", dims=False, hud=False, time=1.2)),
    ("v2_rear_34.png",           dict(cam="rear",     seq=4.95, amb=0.26, variant="1a", dims=False, hud=False, time=1.8)),
    ("v2_exploded.png",          dict(cam="exploded", seq=4.95, amb=0.52, variant="1a", dims=False, hud=False, time=1.4)),
    ("v2_exploded_dims.png",     dict(cam="exploded", seq=4.95, amb=0.52, variant="1a", dims=True,  hud=False, time=1.4)),
]

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    )
    page = browser.new_page(viewport={"width": 1280, "height": 860}, device_scale_factor=1)
    errs = []
    page.on("console", lambda msg: errs.append(f"[{msg.type}] {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda err: errs.append(str(err)))
    page.goto(URL, wait_until="domcontentloaded", timeout=30000)
    page.wait_for_function("() => !!window.__SANCTUARY__", timeout=15000)
    wrap = page.locator("#viewport-wrap")

    for fname, opts in SHOTS:
        page.evaluate("(o) => window.__SANCTUARY__.set(o)", opts)
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))")
        wrap.screenshot(path=os.path.join(OUT, fname))
        print("captured", fname)

    if errs:
        print("ERRORS:", errs)
    browser.close()
