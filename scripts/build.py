"""Create local browser builds; configured artifacts must never be committed."""
import argparse
import json
from pathlib import Path
import shutil
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
config_path = root / "translation-config.local.json"
config = json.loads(config_path.read_text()) if config_path.exists() else {"apiKey": "", "endpoint": ""}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--browser", choices=["chrome", "firefox", "opera", "edge", "all"], default="all")
args = parser.parse_args()
for browser, suffix in [("chrome", "zip"), ("firefox", "xpi"), ("opera", "zip"), ("edge", "zip")]:
    if args.browser not in ("all", browser):
        continue
    destination = root / "dist" / browser
    destination.mkdir(parents=True, exist_ok=True)
    for folder in ["src", "popup", "icons"]:
        shutil.copytree(root / folder, destination / folder, dirs_exist_ok=True)
    manifest_path = root / f"manifest.{browser}.json"
    if not manifest_path.exists():
        manifest_path = root / "manifest.json"
    manifest = json.loads(manifest_path.read_text())
    # Edge discovers store listing languages from localized manifest messages.
    # Remove a previous build's locales when the selected manifest is not localized.
    locales_destination = destination / "_locales"
    if locales_destination.exists():
        shutil.rmtree(locales_destination)
    if manifest.get("default_locale"):
        shutil.copytree(root / "_locales", locales_destination)
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    (destination / "src/translation-config.js").write_text(
        "globalThis.BORNEO_TRANSLATION_CONFIG = " + json.dumps(config, indent=2) + ";\n"
    )
    archive_path = root / "dist" / f"la-rambla-cleaner-{browser}-{manifest['version']}.{suffix}"
    with ZipFile(archive_path, "w", ZIP_DEFLATED) as archive:
        for file in sorted(destination.rglob("*")):
            if file.is_file() and file.name != ".DS_Store":
                archive.write(file, file.relative_to(destination))
    print(f"Built {browser}: {archive_path.name}")
