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

    static long[] mn, lz;                             // minimum of the range; add the children still owe

    static void apply(int v, long x) { mn[v] += x; lz[v] += x; }

    static void push(int v) { if (lz[v] != 0) { apply(2 * v, lz[v]); apply(2 * v + 1, lz[v]); lz[v] = 0; } }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { mn[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        mn[v] = Math.min(mn[2 * v], mn[2 * v + 1]);
    }

    static void update(int v, int l, int r, int ql, int qr, long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(v, x); return; }   // the whole node shifts by x
        push(v);
        int m = (l + r) / 2;
        update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
        mn[v] = Math.min(mn[2 * v], mn[2 * v + 1]);
    }

    static long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return Long.MAX_VALUE;
        if (ql <= l && r <= qr) return mn[v];
        push(v);
        int m = (l + r) / 2;
        return Math.min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        mn = new long[4 * n];
        lz = new long[4 * n];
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
