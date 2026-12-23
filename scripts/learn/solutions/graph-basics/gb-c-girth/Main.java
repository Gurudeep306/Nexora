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
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            start[eu[i] + 1]++;
            start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
            nb[fill[ev[i]]++] = eu[i];
        }
        final int INF = 1000000000;
        int best = INF;
        int[] dist = new int[n + 1], par = new int[n + 1], q = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            Arrays.fill(dist, -1);
            int head = 0, tail = 0;
            dist[s] = 0;
            par[s] = 0;
            q[tail++] = s;
            while (head < tail) {
                int u = q[head++];
                if (2 * dist[u] + 1 >= best) break; // nothing deeper can make a shorter loop
                for (int k = start[u]; k < start[u + 1]; k++) {
                    int v = nb[k];
                    if (dist[v] == -1) { dist[v] = dist[u] + 1; par[v] = u; q[tail++] = v; }
                    else if (par[u] != v) best = Math.min(best, dist[u] + dist[v] + 1); // two waves meet
                }
            }
        }
        System.out.println(best < INF ? best : -1);
    }
}
