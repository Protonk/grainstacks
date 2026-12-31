"""Print the sitting and any intermediate white impressions."""
from pathlib import Path
import sys

from PIL import Image, ImageCms

scale, which, folder = sys.argv[1:4]
size = (int(1200 * float(scale)), int(900 * float(scale)))
profile = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
root = Path(folder)


def print_plate(path):
    image = Image.frombytes("RGB", size, path.read_bytes())
    image.save(path.with_suffix(".jpg"), quality=96, subsampling=0, icc_profile=profile)
    return image


for work in which:
    oil = print_plate(root / f"{work}oil.rgb")
    oil.thumbnail((1440, 1080), Image.Resampling.LANCZOS)
    oil.save(root / f"{work}.jpg", quality=94, subsampling=0, icc_profile=profile)
    print_plate(root / f"{work}cast.rgb")
    strips = root / f"{work}strip.rgb"
    if strips.exists() and strips.stat().st_size == 3 * size[0] * size[1]:
        print_plate(strips)
    for sample in root.glob(f"{work}-at-*-cast.rgb"):
        if sample.stat().st_size == 3 * size[0] * size[1]:
            print_plate(sample)
