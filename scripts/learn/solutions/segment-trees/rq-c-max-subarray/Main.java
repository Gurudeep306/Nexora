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

    // Node v stores sum, best prefix, best suffix and best subarray of its range.
    static long[] S, P, X, B;
    static long qs, qp, qx, qb;                       // the running result of a query
    static boolean qEmpty;

    static void pull(int v) {
        int L = 2 * v, R = 2 * v + 1;
        S[v] = S[L] + S[R];
        P[v] = Math.max(P[L], S[L] + P[R]);
        X[v] = Math.max(X[R], S[R] + X[L]);
        B[v] = Math.max(Math.max(B[L], B[R]), X[L] + P[R]);
    }

    static void setLeaf(int v, long x) { S[v] = P[v] = X[v] = B[v] = x; }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { setLeaf(v, a[l]); return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        pull(v);
    }

    static void update(int v, int l, int r, int i, long x) {
        if (l == r) { setLeaf(v, x); return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        pull(v);
    }

    static void query(int v, int l, int r, int ql, int qr) {   // appends covering nodes left to right
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) {
            if (qEmpty) { qs = S[v]; qp = P[v]; qx = X[v]; qb = B[v]; qEmpty = false; }
            else {                                    // merge (running result, node v)
                long nb = Math.max(Math.max(qb, B[v]), qx + P[v]);
                long np = Math.max(qp, qs + P[v]);
                long nx = Math.max(X[v], S[v] + qx);
                qs += S[v]; qp = np; qx = nx; qb = nb;
            }
            return;
        }
        int m = (l + r) / 2;
        query(2 * v, l, m, ql, qr); query(2 * v + 1, m + 1, r, ql, qr);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        S = new long[4 * n]; P = new long[4 * n]; X = new long[4 * n]; B = new long[4 * n];
        build(1, 1, n, a);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), u = nextInt();
            long v = nextLong();
            if (k == 1) update(1, 1, n, u, v);
            else { qEmpty = true; query(1, 1, n, u, (int) v); out.append(qb).append('\n'); }
        }
        System.out.print(out);
    }
}
