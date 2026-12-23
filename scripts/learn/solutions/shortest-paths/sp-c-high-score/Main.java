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

    static int n;

    // marks everything reachable from the seeds in the CSR graph (start, nb)
    static boolean[] spread(int[] seeds, int cnt, int[] start, int[] nb) {
        boolean[] mark = new boolean[n + 1];
        int[] st = new int[n + 1];
        int top = 0;
        for (int i = 0; i < cnt; i++) if (!mark[seeds[i]]) { mark[seeds[i]] = true; st[top++] = seeds[i]; }
        while (top > 0) {
            int u = st[--top];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (!mark[nb[k]]) { mark[nb[k]] = true; st[top++] = nb[k]; }
        }
        return mark;
    }

    static int[][] csr(int[] a, int[] b, int m) {
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) start[a[i] + 1]++;
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[m];
        for (int i = 0; i < m; i++) nb[fill[a[i]]++] = b[i];
        return new int[][] {start, nb};
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        int m = ni();
        int[] eu = new int[m], ev = new int[m], ew = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); ew[i] = -ni(); } // negated values
        long INF = Long.MAX_VALUE;
        long[] d = new long[n + 1];
        Arrays.fill(d, INF);
        d[1] = 0;
        for (int round = 1; round < n; round++) {
            boolean changed = false;
            for (int i = 0; i < m; i++)
                if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = true; }
            if (!changed) break;
        }
        int[] seeds = new int[m];
        int cnt = 0;
        for (int i = 0; i < m; i++)
            if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) seeds[cnt++] = ev[i]; // a positive loop feeds v
        int[][] f = csr(eu, ev, m), r = csr(ev, eu, m);
        boolean[] unlimited = spread(seeds, cnt, f[0], f[1]);
        boolean[] toN = spread(new int[] {n}, 1, r[0], r[1]);
        for (int v = 1; v <= n; v++)
            if (unlimited[v] && toN[v]) { System.out.println(-1); return; }
        System.out.println(-d[n]);
    }
}
