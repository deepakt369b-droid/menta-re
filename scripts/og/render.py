"""Draws the seven share pictures in headless Chrome. Run: python scripts/og/render.py

Text comes from cards.json, the logo from the client's file, the globe from the hero still.
Set CHROME to the browser's path if it is not in the default place.
"""
import html
import io
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
CHROME = os.environ.get("CHROME", "C:/Program Files/Google/Chrome/Application/chrome.exe")

styles = (ROOT / "src/styles.css").read_text(encoding="utf-8")
colour = lambda name: re.search(rf"--{name}: (#[0-9a-fA-F]{{6}});", styles).group(1)

logo_ts = (ROOT / "src/components/site/logoPaths.ts").read_text(encoding="utf-8")
view_box = re.search(r'LOGO_VIEW_BOX = "([^"]+)"', logo_ts).group(1)
shapes = json.loads(logo_ts[logo_ts.index("= [") + 2 : logo_ts.rindex("]") + 1])
logo = f'<svg class="logo" viewBox="{view_box}" fill="#fff">' + "".join(
    f'<path transform="{s["transform"]}" d="{s["d"]}"/>' for s in shapes
) + "</svg>"

PAGE = """<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: Jakarta; font-weight: 400 700; src: url("{font}"); }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; overflow: hidden; position: relative;
  background: {deep}; color: #fff; font-family: Jakarta; -webkit-font-smoothing: antialiased; }}
.globe {{ position: absolute; width: 1080px; right: -500px; top: -130px; opacity: .85; }}
.card {{ position: absolute; inset: 72px 80px; display: flex; flex-direction: column; }}
.logo {{ width: 340px; height: auto; align-self: flex-start; flex: none; margin-bottom: 36px; }}
h1 {{ margin-top: auto; max-width: 860px; font-size: {size}px; line-height: 1.1;
  letter-spacing: -0.02em; font-weight: 700; text-wrap: balance; }}
p {{ margin-top: 24px; max-width: 720px; font-size: 26px; line-height: 1.5; text-wrap: pretty; }}
.url {{ margin-top: 40px; color: {signal}; font-size: 22px; font-weight: 700; }}
</style>
<img class="globe" src="{globe}" alt="">
<div class="card">{logo}<h1>{headline}</h1><p>{lead}</p><p class="url">mentamark.com</p></div>
"""

cards = json.loads((ROOT / "scripts/og/cards.json").read_text(encoding="utf-8"))
with tempfile.TemporaryDirectory() as tmp:
    for name, (headline, lead) in cards.items():
        page = Path(tmp) / f"{name}.html"
        shot = Path(tmp) / f"{name}.png"
        page.write_text(
            PAGE.format(
                font=(ROOT / "public/fonts/plus-jakarta-sans-normal.woff2").as_uri(),
                globe=(ROOT / "public/images/hero-globe-still.webp").as_uri(),
                deep=colour("brand-deep"),
                signal=colour("signal"),
                size=48 if len(headline) > 60 else 68,
                logo=logo,
                headline=html.escape(headline),
                lead=html.escape(lead),
            ),
            encoding="utf-8",
        )
        # The window is taller than the card: headless Chrome keeps some of it for itself.
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
             "--allow-file-access-from-files", "--force-device-scale-factor=1",
             "--window-size=1200,800", f"--user-data-dir={Path(tmp) / 'profile'}",
             "--virtual-time-budget=3000", f"--screenshot={shot}", page.as_uri()],
            check=True, capture_output=True, timeout=60,
        )
        picture = Image.open(io.BytesIO(shot.read_bytes())).convert("RGB").crop((0, 0, 1200, 630))
        out = ROOT / f"public/images/og/og-{name}.jpg"
        picture.save(out, quality=88, optimize=True, progressive=False)
        print(out.name, out.stat().st_size // 1024, "KB")
