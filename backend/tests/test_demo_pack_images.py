"""Every photo a saved public visit shows must ship with the public site.

The GitHub Pages site has no backend. A photo that a demo-pack visit names but that is
missing from frontend/public/demo-pack/ shows as a grey placeholder with a file name.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "frontend" / "public" / "demo-pack"
API_TS = ROOT / "frontend" / "src" / "lib" / "api.ts"
PHOTO = re.compile(r"Gemini_Generated_Image_[A-Za-z0-9]+\.jpe?g")


def _referenced() -> set[str]:
    names: set[str] = set()
    for visit in PACK.glob("*.json"):
        names |= set(PHOTO.findall(visit.read_text(encoding="utf-8")))
    return names


def test_every_demo_pack_photo_ships_with_the_site():
    shipped = {p.name for p in (PACK / "images").iterdir()} | {p.name for p in (PACK / "gallery").iterdir()}
    missing = sorted(_referenced() - shipped)
    assert not missing, f"add these to frontend/public/demo-pack/images/: {missing}"


def test_every_demo_pack_image_is_known_to_the_offline_lookup():
    api = API_TS.read_text(encoding="utf-8")
    listed = set(PHOTO.findall(api))
    images = {p.name for p in (PACK / "images").iterdir()}
    unlisted = sorted(images - listed)
    assert not unlisted, f"add these to DEMO_PACK_IMAGES in frontend/src/lib/api.ts: {unlisted}"
