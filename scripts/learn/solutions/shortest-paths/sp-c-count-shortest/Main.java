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

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        long[] ew = new long[m];
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            ew[i] = ni();
            start[eu[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), to = new int[m];
        long[] wt = new long[m];
        for (int i = 0; i < m; i++) {
            to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
        }
        final long MOD = 1_000_000_007L;
        long[] d = new long[n + 1], cnt = new long[n + 1];
        int[] mn = new int[n + 1], mx = new int[n + 1];
        boolean[] done = new boolean[n + 1];
        Arrays.fill(d, Long.MAX_VALUE);
        d[1] = 0;
        cnt[1] = 1;
        hpush(0, 1);
        while (hn > 0) {
            hpop();
            long du = topK;
            int u = topV;
            if (done[u]) continue;
            done[u] = true; // u's four values are final now
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = to[k];
                long nd = du + wt[k];
                if (nd < d[v]) {
                    d[v] = nd; cnt[v] = cnt[u]; mn[v] = mn[u] + 1; mx[v] = mx[u] + 1;
                    hpush(nd, v);
                } else if (nd == d[v]) { // a tie: merge
                    cnt[v] = (cnt[v] + cnt[u]) % MOD;
                    mn[v] = Math.min(mn[v], mn[u] + 1);
                    mx[v] = Math.max(mx[v], mx[u] + 1);
                }
            }
        }
        System.out.println(d[n] + " " + cnt[n] + " " + mn[n] + " " + mx[n]);
    }
}
