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
        int r = ni(), c = ni();
        int[] h = new int[r * c];
        for (int i = 0; i < r * c; i++) h[i] = ni();
        long[] e = new long[r * c];
        Arrays.fill(e, Long.MAX_VALUE);
        e[0] = 0;
        hpush(0, 0);
        int[] dy = {1, -1, 0, 0}, dx = {0, 0, 1, -1};
        while (hn > 0) {
            hpop();
            long cur = topK;
            int i = topV;
            if (cur > e[i]) continue;
            int y = i / c, x = i % c;
            for (int k = 0; k < 4; k++) {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                int j = ny * c + nx;
                long cand = Math.max(cur, Math.abs(h[j] - h[i])); // a route costs its largest step
                if (cand < e[j]) { e[j] = cand; hpush(cand, j); }
            }
        }
        System.out.println(e[r * c - 1]);
    }
}
