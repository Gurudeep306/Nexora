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

    static long[] sm, val;                            // sum of the range; the value it is set to
    static boolean[] has;                             // is a "set to val" tag pending?

    static void apply(int v, int len, long x) { sm[v] = x * len; has[v] = true; val[v] = x; }

    static void push(int v, int l, int m, int r) {
        if (has[v]) { apply(2 * v, m - l + 1, val[v]); apply(2 * v + 1, r - m, val[v]); has[v] = false; }
    }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { sm[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        sm[v] = sm[2 * v] + sm[2 * v + 1];
    }

    static void update(int v, int l, int r, int ql, int qr, long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(v, r - l + 1, x); return; }
        int m = (l + r) / 2;
        push(v, l, m, r);
        update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
        sm[v] = sm[2 * v] + sm[2 * v + 1];
    }

    static long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return sm[v];
        int m = (l + r) / 2;
        push(v, l, m, r);
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        sm = new long[4 * n]; val = new long[4 * n]; has = new boolean[4 * n];
        build(1, 1, n, a);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), l = nextInt(), r = nextInt();
            if (k == 1) update(1, 1, n, l, r, nextLong());
            else out.append(query(1, 1, n, l, r)).append('\n');
        }
        System.out.print(out);
    }
}
