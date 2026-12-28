"""Generate the install icons from the EasyCare heart outline. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

size = 1024
scale = size / 128
image = Image.new("RGB", (size, size), "#5B2A86")
draw = ImageDraw.Draw(image)
points = [(64, 102)]
def curve(a, b, c):
    start = points[-1]
    for i in range(1, 25):
        t = i / 24
        points.append(tuple((1-t)**3 * start[j] + 3*(1-t)**2*t*a[j]
                            + 3*(1-t)*t*t*b[j] + t**3*c[j] for j in range(2)))

curve((61.5, 102), (59.1, 101), (57.3, 99.2))
points.append((26.5, 68.4))
curve((18.3, 60.2), (18.3, 46.9), (26.5, 38.7))
curve((34.4, 30.8), (47.1, 30.5), (55.3, 37.9))
points.extend([(64, 45.8), (72.7, 37.9)])
curve((80.9, 30.5), (93.6, 30.8), (101.5, 38.7))
curve((109.7, 46.9), (109.7, 60.2), (101.5, 68.4))
points.append((70.7, 99.2))
curve((68.9, 101), (66.5, 102), (64, 102))
draw.polygon([(x*scale, y*scale) for x, y in points], fill="white")
for box in [(70, 45, 77, 66), (63, 52, 84, 59)]:
    draw.rounded_rectangle(tuple(v*scale for v in box), radius=3*scale, fill="#5B2A86")
out = Path(__file__).resolve().parents[1] / "public"
for n in (192, 512):
    image.resize((n, n), Image.Resampling.LANCZOS).save(out / f"icon-{n}.png")
