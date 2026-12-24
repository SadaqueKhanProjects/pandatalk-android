"""Verify the final Android artifact, including assets and the offline boundary."""
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile

apk = Path(sys.argv[1])
build_tools = Path(sys.argv[2])
assets = Path(__file__).resolve().parents[1] / "app/src/main/assets"


def require(condition, message):
    if not condition:
        raise SystemExit(message)


subprocess.run([build_tools / "apksigner", "verify", apk], check=True)
manifest = subprocess.check_output([build_tools / "aapt", "dump", "badging", apk], text=True)
permissions = set(re.findall(r"^uses-permission[^:]*: name='([^']+)'", manifest, re.M))
require(permissions == {"android.permission.RECORD_AUDIO"}, f"Unexpected permissions {permissions}")
require("package: name='com.sadaquekhan.pandatalk'" in manifest, "Unexpected application ID")
require("launchable-activity: name='com.pandatalk.mandarin.PandaActivity'" in manifest,
        "Missing launch activity")

with ZipFile(apk) as archive:
    expected = {"assets/" + p.relative_to(assets).as_posix() for p in assets.rglob("*") if p.is_file()}
    actual = {name for name in archive.namelist() if name.startswith("assets/")}
    require(actual == expected, f"Unexpected or missing assets {sorted(actual ^ expected)[:5]}")
    for name in expected:
        if name.endswith(".mp3"):
            require(archive.getinfo(name).compress_type == ZIP_STORED, f"Cannot seek {name}")
        require(archive.read(name) == (assets.parent / name).read_bytes(), f"Source mismatch {name}")

print(f"Signature valid, only RECORD_AUDIO requested, {len(expected):,} packaged assets verified.")
