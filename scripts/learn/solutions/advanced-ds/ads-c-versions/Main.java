import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static final int MAXN = 20005, MAXNODES = 2 * MAXN + MAXN * 18;
    static int[] lc = new int[MAXNODES], rc = new int[MAXNODES];
    static long[] sm = new long[MAXNODES], a;
    static int nodes = 0;

    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    static int build(int lo, int hi) {                    // version 0
        int cur = nodes++;
        if (lo == hi) { sm[cur] = a[lo]; return cur; }
        int mid = (lo + hi) / 2;
        lc[cur] = build(lo, mid); rc[cur] = build(mid + 1, hi);
        sm[cur] = sm[lc[cur]] + sm[rc[cur]];
        return cur;
    }
    static int update(int prev, int lo, int hi, int i, long x) {   // copy the path, share the rest
        int cur = nodes++;
        lc[cur] = lc[prev]; rc[cur] = rc[prev];
        if (lo == hi) { sm[cur] = x; return cur; }
        int mid = (lo + hi) / 2;
        if (i <= mid) lc[cur] = update(lc[prev], lo, mid, i, x);
        else rc[cur] = update(rc[prev], mid + 1, hi, i, x);
        sm[cur] = sm[lc[cur]] + sm[rc[cur]];
        return cur;
    }
    static long query(int node, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return sm[node];
        int mid = (lo + hi) / 2;
        return query(lc[node], lo, mid, l, r) + query(rc[node], mid + 1, hi, l, r);
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), q = (int) nl();
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int[] roots = new int[q + 1];
        int versions = 1;
        roots[0] = build(0, n - 1);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = (int) nl(), v = (int) nl(), b = (int) nl();
            long c = nl();
            if (t == 1) roots[versions++] = update(roots[v], 0, n - 1, b - 1, c);
            else sb.append(query(roots[v], 0, n - 1, b - 1, (int) c - 1)).append('\n');
        }
        System.out.print(sb);
    }
}
