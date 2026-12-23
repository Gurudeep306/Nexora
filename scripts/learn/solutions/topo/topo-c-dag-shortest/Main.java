import java.io.*;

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
        int[] eu = new int[m], ev = new int[m], ew = new int[m];
        int[] start = new int[n + 2], ind = new int[n + 1];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            ew[i] = ni();
            start[eu[i] + 1]++;
            ind[ev[i]]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[m];
        long[] wt = new long[m];
        for (int i = 0; i < m; i++) {
            int j = fill[eu[i]]++;
            nb[j] = ev[i];
            wt[j] = ew[i];
        }
        int s = ni();
        final long INF = Long.MAX_VALUE;
        long[] dist = new long[n + 1];
        java.util.Arrays.fill(dist, INF);
        dist[s] = 0;
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
        while (head < tail) {
            int u = q[head++];
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                if (dist[u] != INF && dist[u] + wt[j] < dist[v]) dist[v] = dist[u] + wt[j]; // relax once
                if (--ind[v] == 0) q[tail++] = v;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) {
            sb.append(dist[v] == INF ? "INF" : String.valueOf(dist[v]));
            if (v < n) sb.append(' ');
        }
        System.out.println(sb);
    }
}
