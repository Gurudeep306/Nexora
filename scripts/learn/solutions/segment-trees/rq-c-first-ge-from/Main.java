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

    static long[] t;                                  // maximum of each node's range

    static void build(int v, int lo, int hi, long[] a) {
        if (lo == hi) { t[v] = a[lo]; return; }
        int m = (lo + hi) / 2;
        build(2 * v, lo, m, a); build(2 * v + 1, m + 1, hi, a);
        t[v] = Math.max(t[2 * v], t[2 * v + 1]);
    }

    static void update(int v, int lo, int hi, int i, long x) {
        if (lo == hi) { t[v] = x; return; }
        int m = (lo + hi) / 2;
        if (i <= m) update(2 * v, lo, m, i, x); else update(2 * v + 1, m + 1, hi, i, x);
        t[v] = Math.max(t[2 * v], t[2 * v + 1]);
    }

    static int find(int v, int lo, int hi, int l, long x) {   // smallest i >= l in lo..hi with a[i] >= x
        if (hi < l || t[v] < x) return -1;            // nothing here can qualify
        if (lo == hi) return lo;
        int m = (lo + hi) / 2;
        int r = find(2 * v, lo, m, l, x);             // left first: positions in order
        return r != -1 ? r : find(2 * v + 1, m + 1, hi, l, x);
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
            else out.append(find(1, 1, n, u, v)).append('\n');
        }
        System.out.print(out);
    }
}
