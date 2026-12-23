import sys


def main():
    data = sys.stdin.buffer.read().split()
    ox, oy, dx, dy, q = map(int, data[:5])
    ux, uy = dx - ox, dy - oy                      # the direction you face
    out = []
    for i in range(q):
        px, py = int(data[5 + 2 * i]), int(data[6 + 2 * i])
        d = ux * (px - ox) + uy * (py - oy)       # dot product with O→P
        out.append('AHEAD' if d > 0 else 'BEHIND' if d < 0 else 'SIDE')
    sys.stdout.write('\n'.join(out) + '\n')


main()
