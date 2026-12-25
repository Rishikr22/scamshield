"""Build the installable ZIP and the complete static website."""
from pathlib import Path
import shutil
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
ext = root / "extension"
out = root / "build" / "site"
out.mkdir(parents=True, exist_ok=True)
for src in [*root.joinpath("website").glob("*"), ext / "check.js",
            ext / "icons/128.png", ext / "vendor/jsQR.js",
            ext / "vendor/LICENSE-jsQR.txt", root / "docs/privacy.html"]:
    shutil.copy2(src, out / src.name)
with ZipFile(out / "ScamShield.zip", "w", ZIP_DEFLATED) as archive:
    for src in sorted(ext.rglob("*")):
        if src.is_file() and not any(part.startswith(".") for part in src.relative_to(ext).parts):
            archive.write(src, src.relative_to(ext))
print(out)
