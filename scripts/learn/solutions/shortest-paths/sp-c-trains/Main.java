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
        int[] ea = new int[m], eb = new int[m], ec = new int[m], ek = new int[m];
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            ea[i] = ni(); eb[i] = ni(); ec[i] = ni(); ek[i] = ni();
            start[ea[i] + 1]++;
            start[eb[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), to = new int[2 * m], ride = new int[2 * m], period = new int[2 * m];
        for (int i = 0; i < m; i++) {
            int p = fill[ea[i]]++;
            to[p] = eb[i]; ride[p] = ec[i]; period[p] = ek[i];
            p = fill[eb[i]]++;
            to[p] = ea[i]; ride[p] = ec[i]; period[p] = ek[i];
        }
        long[] t = new long[n + 1];
        Arrays.fill(t, Long.MAX_VALUE);
        t[1] = 0;
        hpush(0, 1);
        while (hn > 0) {
            hpop();
            long T = topK;
            int u = topV;
            if (T > t[u]) continue;
            for (int e = start[u]; e < start[u + 1]; e++) {
                long k = period[e];
                long leave = (T + k - 1) / k * k; // the next train at or after T
                int v = to[e];
                if (leave + ride[e] < t[v]) { t[v] = leave + ride[e]; hpush(t[v], v); }
            }
        }
        System.out.println(t[n] == Long.MAX_VALUE ? -1 : t[n]);
    }
}
