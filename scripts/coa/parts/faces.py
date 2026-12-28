"""The face of a chip as a microscope shows it: blocks of memory (fine regular grids), seas of logic, wires over them.
Drawn from the blocks of stops.ts, so the picture and the names always agree."""
import numpy as np
from scipy.ndimage import gaussian_filter, zoom

rng = np.random.default_rng(7)


def cloud(h, w, cell, seed):
    r = np.random.default_rng(seed)
    a = r.random((max(2, h // cell + 2), max(2, w // cell + 2)))
    return zoom(a, (h / a.shape[0], w / a.shape[1]), order=1)[:h, :w]


def logic(h, w, seed, cell=3):
    """Standard cells in rows: short bars of uneven length, patches of denser wiring."""
    r = np.random.default_rng(seed)
    rows, cols = h // cell + 1, w // 2 + 1
    a = np.repeat(np.repeat(r.random((rows, cols)), cell, 0), 2, 1)[:h, :w]
    a[::cell] *= 0.45
    return 0.35 + 0.4 * a * (0.5 + 0.8 * cloud(h, w, 26, seed + 1)) + 0.22 * cloud(h, w, 60, seed + 2)


def sram(h, w, seed, bw=22, bh=34):
    """Memory: many small equal fields with a seam between them."""
    y, x = np.mgrid[0:h, 0:w]
    a = 0.62 + 0.05 * ((x % 3) == 0) - 0.05 * ((y % 2) == 0)
    a = np.where((x % bw < 2), 0.3, a)
    a = np.where((y % bh < 3), 0.24, a)
    a = np.where((y % (bh * 4) < 7), 0.42, a)
    return a + 0.05 * cloud(h, w, 40, seed)


def analog(h, w, seed):
    r = np.random.default_rng(seed)
    a = np.full((h, w), 0.4)
    for _ in range(max(12, h * w // 900)):
        ch, cw = r.integers(4, max(5, h // 6)), r.integers(4, max(5, w // 6))
        y, x = r.integers(0, max(1, h - ch)), r.integers(0, max(1, w - cw))
        a[y:y + ch, x:x + cw] = r.uniform(0.25, 0.85)
        a[y:y + ch, x:x + 1] = 0.15
    return a


# What light does on each kind of pattern: hue of the reflection, as linear RGB.
TINT = {
    'big': (0.62, 0.42, 0.52), 'small': (0.42, 0.42, 0.66), 'sram': (0.34, 0.50, 0.66), 'gpu': (0.36, 0.60, 0.52),
    'npu': (0.66, 0.50, 0.34), 'media': (0.62, 0.40, 0.40), 'io': (0.52, 0.52, 0.40), 'fabric': (0.44, 0.44, 0.54), 'sea': (0.40, 0.38, 0.48),
}


def face(plate, blocks, px=2048, ground=(0.40, 0.38, 0.48)):
    """plate: (w, d); blocks: (x, y, w, d, kind, tint) in plate units, y to the back. Gives colour, roughness and height."""
    W, H = px, int(px * plate[1] / plate[0])
    k = W / plate[0]
    a = logic(H, W, 3)
    col = np.empty((H, W, 3), np.float32)
    col[:] = ground
    for i, (x, y, w, d, kind, tint) in enumerate(blocks):
        x0, x1 = int((x - w / 2 + plate[0] / 2) * k), int((x + w / 2 + plate[0] / 2) * k)
        y0, y1 = int((plate[1] / 2 - y - d / 2) * k), int((plate[1] / 2 - y + d / 2) * k)
        h, w_ = y1 - y0, x1 - x0
        t = {'logic': logic, 'sram': sram, 'analog': analog}[kind](h, w_, 11 * i + 5)
        a[y0:y1, x0:x1] = t
        col[y0:y1, x0:x1] = TINT[tint]
        e = max(1, int(0.02 * k))
        for s in (np.s_[y0:y0 + e, x0:x1], np.s_[y1 - e:y1, x0:x1], np.s_[y0:y1, x0:x0 + e], np.s_[y0:y1, x1 - e:x1]):
            a[s] = 0.18
    # Slow drift of the colour, as thin layers give it.
    drift = np.stack([gaussian_filter(cloud(H, W, W // 6, 90 + c), W // 40) for c in range(3)], 2)
    rgb = col * (0.35 + 1.15 * a[..., None]) * (0.8 + 0.4 * drift)
    # Bond pads and the seal ring round the edge.
    m = int(0.012 * W)
    for r0, v in ((0, 0.1), (m // 2, 0.7), (m, 0.12)):
        b = max(2, m // 5)
        for s in (np.s_[r0:r0 + b, r0:W - r0], np.s_[H - r0 - b:H - r0, r0:W - r0], np.s_[r0:H - r0, r0:r0 + b], np.s_[r0:H - r0, W - r0 - b:W - r0]):
            rgb[s] = v * np.array([1, 0.95, 0.85])
    return np.clip(rgb, 0, 1).astype(np.float32), np.clip(0.2 + 0.25 * (1 - a), 0.05, 1).astype(np.float32), a.astype(np.float32)


def blocks_of(stop, kinds):
    """The blocks of a stop of stops.ts, with what each is made of: {id: (kind, tint)}; a number at the end of an id is dropped."""
    out = []
    for p in stop['parts']:
        key = p['id'].rstrip('0123456789') if p['id'] not in kinds else p['id']
        if key in kinds:
            out.append((p['x'], -p['z'], p['w'], p['d'], *kinds[key]))
    return out


CORE = {
    'icache': ('sram', 'sram'), 'dcache': ('sram', 'sram'), 'guess': ('sram', 'npu'), 'decode': ('logic', 'big'), 'window': ('logic', 'small'),
    'regs': ('sram', 'gpu'), 'alus': ('logic', 'gpu'), 'vector': ('logic', 'npu'), 'load': ('logic', 'media'),
}
