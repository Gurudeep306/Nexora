import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    /* A binary min-heap of (key, node) pairs; keys are distances. */
    static long[] hk = new long[16];
    static int[] hv = new int[16];
    static int hn = 0;
    static void hpush(long k, int v) {
        if (hn == hk.length) {
            hk = java.util.Arrays.copyOf(hk, 2 * hn);
            hv = java.util.Arrays.copyOf(hv, 2 * hn);
        }
        int i = hn++;
        while (i > 0) {
            int p = (i - 1) / 2;
            if (hk[p] <= k) break;
            hk[i] = hk[p]; hv[i] = hv[p];
            i = p;
        }
        hk[i] = k; hv[i] = v;
    }
    static long topK;
    static int topV;
    static void hpop() {
        topK = hk[0]; topV = hv[0];
        long lk = hk[--hn];
        int lv = hv[hn], i = 0;
        for (;;) {
            int c = 2 * i + 1;
            if (c >= hn) break;
            if (c + 1 < hn && hk[c + 1] < hk[c]) c++;
            if (hk[c] >= lk) break;
            hk[i] = hk[c]; hv[i] = hv[c];
            i = c;
        }
        hk[i] = lk; hv[i] = lv;
    }

    static int n;
    static int[] start, to;
    static long[] wt;

    static long[] dijkstra(int s) {
        long[] d = new long[n + 1];
        Arrays.fill(d, Long.MAX_VALUE);
        d[s] = 0;
        hpush(0, s);
        while (hn > 0) {
            hpop();
            long du = topK;
            int u = topV;
            if (du > d[u]) continue;
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = to[e];
                if (du + wt[e] < d[v]) { d[v] = du + wt[e]; hpush(d[v], v); }
            }
        }
        return d;
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        int m = ni();
        int[] eu = new int[m], ev = new int[m];
        long[] ew = new long[m];
        start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni(); ev[i] = ni(); ew[i] = ni();
            start[eu[i] + 1]++;
            start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        to = new int[2 * m];
        wt = new long[2 * m];
        for (int i = 0; i < m; i++) {
            to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
            to[fill[ev[i]]] = eu[i]; wt[fill[ev[i]]++] = ew[i];
        }
        int a = ni(), b = ni();
        long[] da = dijkstra(a), db = dijkstra(b);
        long best = Long.MAX_VALUE;
        for (int v = 1; v <= n; v++) best = Math.min(best, Math.max(da[v], db[v])); // the later friend decides
        System.out.println(best == Long.MAX_VALUE ? -1 : best);
    }
}
