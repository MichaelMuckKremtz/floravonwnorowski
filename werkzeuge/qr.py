#!/usr/bin/env python3
"""Kleiner QR-Code-Erzeuger ohne Zusatzpakete (Byte-Modus, Fehlerkorrektur M, Version 1–10).

Aufruf:  python3 werkzeuge/qr.py "http://muck4pro.local:8765/" > qr.svg
Nach dem Verfahren aus ISO/IEC 18004, aufgebaut wie die bekannte Referenz von Project Nayuki.
"""
import sys

# Fehlerkorrektur M: Codewörter je Block und Blockanzahl, Index = Version
ECC_PER_BLOCK = [None, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]
NUM_BLOCKS = [None, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
ECL_BITS = 0  # M = 00


def raw_modules(ver):
    r = (16 * ver + 128) * ver + 64
    if ver >= 2:
        n = ver // 7 + 2
        r -= (25 * n - 10) * n - 55
        if ver >= 7:
            r -= 36
    return r


def data_codewords(ver):
    return raw_modules(ver) // 8 - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver]


# ---- Reed-Solomon über GF(256), Polynom 0x11D ----
def gf_mul(x, y):
    z = 0
    for i in range(7, -1, -1):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z & 0xFF


def rs_divisor(deg):
    res = [0] * (deg - 1) + [1]
    root = 1
    for _ in range(deg):
        for j in range(deg):
            res[j] = gf_mul(res[j], root)
            if j + 1 < deg:
                res[j] ^= res[j + 1]
        root = gf_mul(root, 0x02)
    return res


def rs_remainder(data, div):
    res = [0] * len(div)
    for b in data:
        f = b ^ res.pop(0)
        res.append(0)
        for i, c in enumerate(div):
            res[i] ^= gf_mul(c, f)
    return res


def encode(text):
    data = text.encode("utf-8")
    for ver in range(1, 11):
        cap = data_codewords(ver) * 8
        need = 4 + (8 if ver < 10 else 16) + 8 * len(data)
        if need <= cap:
            break
    else:
        raise ValueError("Text zu lang")
    bits = []
    put = lambda v, n: bits.extend((v >> i) & 1 for i in range(n - 1, -1, -1))
    put(0b0100, 4)
    put(len(data), 8 if ver < 10 else 16)
    for b in data:
        put(b, 8)
    put(0, min(4, cap - len(bits)))
    put(0, (-len(bits)) % 8)
    pad = 0xEC
    while len(bits) < cap:
        put(pad, 8)
        pad ^= 0xEC ^ 0x11
    cw = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]

    # in Blöcke teilen, Fehlerkorrektur anhängen, verschränken
    nb, ecl = NUM_BLOCKS[ver], ECC_PER_BLOCK[ver]
    raw = raw_modules(ver) // 8
    short_n = nb - raw % nb
    short_len = raw // nb
    div = rs_divisor(ecl)
    blocks, k = [], 0
    for i in range(nb):
        dl = short_len - ecl + (0 if i < short_n else 1)
        d = cw[k:k + dl]; k += dl
        e = rs_remainder(d, div)
        if i < short_n:
            d = d + [None]
        blocks.append(d + e)
    final = []
    for i in range(len(blocks[0])):
        for j, b in enumerate(blocks):
            if i != short_len - ecl or j >= short_n:
                if b[i] is not None:
                    final.append(b[i])
    return ver, final


def build(text):
    ver, cw = encode(text)
    size = ver * 4 + 17
    m = [[False] * size for _ in range(size)]
    fn = [[False] * size for _ in range(size)]

    def setf(x, y, v):
        m[y][x] = v; fn[y][x] = True

    for i in range(size):
        setf(6, i, i % 2 == 0); setf(i, 6, i % 2 == 0)
    for cx, cy in ((3, 3), (size - 4, 3), (3, size - 4)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < size and 0 <= y < size:
                    d = max(abs(dx), abs(dy))
                    setf(x, y, d not in (2, 4))
    # Ausrichtungsmuster
    if ver > 1:
        n = ver // 7 + 2
        step = (ver * 8 + n * 3 + 5) // (n * 4 - 4) * 2
        pos = [6] + [size - 7 - i * step for i in range(n - 1)][::-1]
        for i, a in enumerate(pos):
            for j, b in enumerate(pos):
                if (i == 0 and j == 0) or (i == 0 and j == n - 1) or (i == n - 1 and j == 0):
                    continue
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        setf(a + dx, b + dy, max(abs(dx), abs(dy)) != 1)

    def draw_format(mask):
        data = ECL_BITS << 3 | mask
        rem = data
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        bits = (data << 10 | rem) ^ 0x5412
        b = lambda i: (bits >> i) & 1 == 1
        for i in range(6):
            setf(8, i, b(i))
        setf(8, 7, b(6)); setf(8, 8, b(7)); setf(7, 8, b(8))
        for i in range(9, 15):
            setf(14 - i, 8, b(i))
        for i in range(8):
            setf(size - 1 - i, 8, b(i))
        for i in range(8, 15):
            setf(8, size - 15 + i, b(i))
        setf(8, size - 8, True)

    def draw_version():
        if ver < 7:
            return
        rem = ver
        for _ in range(12):
            rem = (rem << 1) ^ ((rem >> 11) * 0x1F25)
        bits = ver << 12 | rem
        for i in range(18):
            v = (bits >> i) & 1 == 1
            a, b = size - 11 + i % 3, i // 3
            setf(a, b, v); setf(b, a, v)

    draw_format(0)
    draw_version()

    # Daten im Zickzack
    allbits = [(c >> (7 - i)) & 1 for c in cw for i in range(8)]
    i = 0
    right = size - 1
    while right >= 1:
        if right == 6:
            right = 5
        for vert in range(size):
            for j in range(2):
                x = right - j
                upward = ((right + 1) & 2) == 0
                y = size - 1 - vert if upward else vert
                if not fn[y][x] and i < len(allbits):
                    m[y][x] = allbits[i] == 1
                    i += 1
        right -= 2

    masks = [
        lambda x, y: (x + y) % 2 == 0, lambda x, y: y % 2 == 0, lambda x, y: x % 3 == 0,
        lambda x, y: (x + y) % 3 == 0, lambda x, y: (x // 3 + y // 2) % 2 == 0,
        lambda x, y: x * y % 2 + x * y % 3 == 0, lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
        lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0,
    ]

    def apply(k):
        for y in range(size):
            for x in range(size):
                if not fn[y][x] and masks[k](x, y):
                    m[y][x] = not m[y][x]

    def penalty():
        p = 0
        lines = [row[:] for row in m] + [[m[y][x] for y in range(size)] for x in range(size)]
        for ln in lines:
            run = 1
            for a in range(1, size + 1):
                if a < size and ln[a] == ln[a - 1]:
                    run += 1
                else:
                    if run >= 5:
                        p += run - 2
                    run = 1
            s = "".join("1" if v else "0" for v in ln)
            for pat in ("10111010000", "00001011101"):
                start = s.find(pat)
                while start != -1:
                    p += 40
                    start = s.find(pat, start + 1)
        for y in range(size - 1):
            for x in range(size - 1):
                if m[y][x] == m[y][x + 1] == m[y + 1][x] == m[y + 1][x + 1]:
                    p += 3
        dark = sum(v for row in m for v in row)
        total = size * size
        p += (abs(dark * 20 - total * 10) + total - 1) // total - 1 if False else (abs(dark * 20 - total * 10) // total) * 10
        return p

    best, best_p = 0, None
    for k in range(8):
        apply(k); draw_format(k)
        pen = penalty()
        if best_p is None or pen < best_p:
            best, best_p = k, pen
        apply(k)  # zurücknehmen
    apply(best); draw_format(best)
    return m


def svg(text, border=2):
    m = build(text)
    n = len(m) + 2 * border
    path = "".join(f"M{x + border},{y + border}h1v1h-1z" for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
            f'<rect width="{n}" height="{n}" fill="#fff"/><path d="{path}" fill="#000"/></svg>')


if __name__ == "__main__":
    print(svg(sys.argv[1]))
