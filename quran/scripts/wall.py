# يلوّن بلاط الزليج بكل لون في themes.json، بالطريقة نفسها في src/ui/theme.ts
import json, numpy as np
from PIL import Image
im = np.asarray(Image.open('src/assets/wall1.jpg').convert('RGB')) / 255
lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4)
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
lab = np.cbrt(lin @ M1.T) @ M2.T
L, C = lab[..., 0], np.hypot(lab[..., 1], lab[..., 2])
for t in json.load(open('src/ui/themes.json')):
    c, h = C * t['k'], np.radians(t['h'])
    for _ in range(40):
        out = (np.stack([L, c * np.cos(h), c * np.sin(h)], -1) @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T
        bad = ((out < -.0005) | (out > 1.0005)).any(-1)
        if not bad.any(): break
        c = np.where(bad, c * .93, c)
    out = np.clip(out, 0, 1)
    out = np.where(out <= .0031308, 12.92 * out, 1.055 * out ** (1 / 2.4) - .055)
    Image.fromarray((out * 255).round().astype('uint8')).save(f"src/assets/wall/{t['id']}.jpg", quality=86)
