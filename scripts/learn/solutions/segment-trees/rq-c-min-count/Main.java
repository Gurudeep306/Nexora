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

    static long[] mn;                                 // minimum of node v's range
    static int[] cnt;                                 // how many times it occurs there
    static long qm;                                   // the running answer of a query
    static int qc;

    static void pull(int v) {
        long x = mn[2 * v], y = mn[2 * v + 1];
        if (x != y) { mn[v] = Math.min(x, y); cnt[v] = x < y ? cnt[2 * v] : cnt[2 * v + 1]; }
        else { mn[v] = x; cnt[v] = cnt[2 * v] + cnt[2 * v + 1]; }
    }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { mn[v] = a[l]; cnt[v] = 1; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        pull(v);
    }

    static void update(int v, int l, int r, int i, long x) {
        if (l == r) { mn[v] = x; cnt[v] = 1; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        pull(v);
    }

    static void query(int v, int l, int r, int ql, int qr) {   // merges the parts into (qm, qc)
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) {
            if (mn[v] < qm) { qm = mn[v]; qc = cnt[v]; }
            else if (mn[v] == qm) qc += cnt[v];
            return;
        }
        int m = (l + r) / 2;
        query(2 * v, l, m, ql, qr); query(2 * v + 1, m + 1, r, ql, qr);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        mn = new long[4 * n];
        cnt = new int[4 * n];
        build(1, 1, n, a);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), u = nextInt();
            long v = nextLong();
            if (k == 1) update(1, 1, n, u, v);
            else {
                qm = Long.MAX_VALUE; qc = 0;
                query(1, 1, n, u, (int) v);
                out.append(qm).append(' ').append(qc).append('\n');
            }
        }
        System.out.print(out);
    }
}
