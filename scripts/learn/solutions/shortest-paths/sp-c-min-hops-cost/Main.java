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
            start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), to = new int[2 * m];
        long[] wt = new long[2 * m];
        for (int i = 0; i < m; i++) {
            to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
            to[fill[ev[i]]] = eu[i]; wt[fill[ev[i]]++] = ew[i];
        }
        int[] hop = new int[n + 1], q = new int[n];
        long[] cost = new long[n + 1];
        Arrays.fill(hop, -1);
        Arrays.fill(cost, Long.MAX_VALUE);
        hop[1] = 0;
        cost[1] = 0;
        int head = 0, tail = 0;
        q[tail++] = 1;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = to[k];
                if (hop[v] < 0) {
                    hop[v] = hop[u] + 1;
                    q[tail++] = v;
                }
                if (hop[v] == hop[u] + 1) cost[v] = Math.min(cost[v], cost[u] + wt[k]); // same layer: keep the cheapest
            }
        }
        System.out.println(hop[n] < 0 ? "-1" : hop[n] + " " + cost[n]);
    }
}
