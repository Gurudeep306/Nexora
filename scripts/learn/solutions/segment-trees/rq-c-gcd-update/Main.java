import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static long[] t;                                  // t[v] = gcd of node v's range

    static long gcd(long x, long y) { while (y != 0) { long r = x % y; x = y; y = r; } return x; }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        t[v] = gcd(t[2 * v], t[2 * v + 1]);
    }

    static void update(int v, int l, int r, int i, long x) {
        if (l == r) { t[v] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        t[v] = gcd(t[2 * v], t[2 * v + 1]);
    }

    static long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;              // gcd(0, x) = x: the identity
        if (ql <= l && r <= qr) return t[v];
        int m = (l + r) / 2;
        return gcd(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        t = new long[4 * n];
        build(1, 1, n, a);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), u = nextInt();
            long v = nextLong();
            if (k == 1) update(1, 1, n, u, v);
            else out.append(query(1, 1, n, u, (int) v)).append('\n');
        }
        System.out.print(out);
    }
}
