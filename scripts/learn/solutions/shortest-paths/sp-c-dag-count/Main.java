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
        int[] indeg = new int[n + 1], order = new int[n];
        for (int i = 0; i < m; i++) indeg[ev[i]]++;
        int len = 0;
        for (int v = 1; v <= n; v++) if (indeg[v] == 0) order[len++] = v;
        for (int i = 0; i < len; i++) // Kahn's algorithm
            for (int e = start[order[i]]; e < start[order[i] + 1]; e++)
                if (--indeg[to[e]] == 0) order[len++] = to[e];
        final long MOD = 1_000_000_007L, INF = Long.MAX_VALUE;
        long[] d = new long[n + 1], cnt = new long[n + 1];
        Arrays.fill(d, INF);
        d[1] = 0;
        cnt[1] = 1;
        for (int i = 0; i < len; i++) {
            int u = order[i];
            if (d[u] == INF) continue; // not reachable from 1
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = to[e];
                long nd = d[u] + wt[e];
                if (nd < d[v]) { d[v] = nd; cnt[v] = cnt[u]; }
                else if (nd == d[v]) cnt[v] = (cnt[v] + cnt[u]) % MOD;
            }
        }
        System.out.println(d[n] == INF ? "-1" : d[n] + " " + cnt[n]);
    }
}
