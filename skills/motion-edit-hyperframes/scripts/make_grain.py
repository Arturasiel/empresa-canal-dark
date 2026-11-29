# usage: python3 make_grain.py assets/img/grain.png   (deterministic 1200x2040 film-grain plate, overlay at ~16%)
import sys, random
from PIL import Image
random.seed(7); g = Image.new("L", (1200, 2040)); px = g.load()
for y in range(2040):
    for x in range(1200): px[x, y] = max(0, min(255, int(random.gauss(128, 40))))
g.save(sys.argv[1])
