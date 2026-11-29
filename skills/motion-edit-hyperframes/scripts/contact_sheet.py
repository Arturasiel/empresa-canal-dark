# usage: python3 contact_sheet.py out.jpg frame1.png frame2.png ...   (tiles snapshots side by side for review)
import sys
from PIL import Image
ims = [Image.open(f).convert("RGB").resize((270, 480)) for f in sys.argv[2:]]
W = Image.new("RGB", (270 * len(ims), 480))
for i, im in enumerate(ims): W.paste(im, (i * 270, 0))
W.save(sys.argv[1], quality=75)
