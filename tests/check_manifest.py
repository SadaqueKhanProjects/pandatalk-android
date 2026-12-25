"""Check the offline policy before Gradle merges and packages the manifest."""
from pathlib import Path
from xml.etree import ElementTree

android = "{http://schemas.android.com/apk/res/android}"
source = Path(__file__).resolve().parents[1] / "app/src"
main = ElementTree.parse(source / "main/AndroidManifest.xml")
application = main.find("application")
if application is None:
    raise SystemExit("Missing application in the main manifest")

for attribute in ("allowBackup", "usesCleartextTraffic"):
    if application.get(android + attribute) != "false":
        raise SystemExit(f"Keep android:{attribute} disabled in the main manifest")

for manifest in source.rglob("AndroidManifest.xml"):
    for entry in ElementTree.parse(manifest).getroot():
        if entry.tag.startswith("uses-permission") and entry.get(android + "name") == "android.permission.INTERNET":
            raise SystemExit(f"Unexpected internet permission in {manifest.relative_to(source)}")

print("Offline manifest checks passed.")
