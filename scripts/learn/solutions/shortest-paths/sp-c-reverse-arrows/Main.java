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
        int[] fill = start.clone(), to = new int[2 * m], cost = new int[2 * m];
        for (int i = 0; i < m; i++) {
            to[fill[eu[i]]] = ev[i]; cost[fill[eu[i]]++] = 0; // along the arrow: free
            to[fill[ev[i]]] = eu[i]; cost[fill[ev[i]]++] = 1; // against it: one turn
        }
        int[] d = new int[n + 1];
        Arrays.fill(d, Integer.MAX_VALUE);
        int cap = 4 * m + 2;
        int[] dq = new int[cap];
        int head = 0, size = 1;
        d[1] = 0;
        dq[0] = 1;
        while (size > 0) {
            int u = dq[head];
            head = (head + 1) % cap;
            size--;
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = to[e];
                if (d[u] + cost[e] < d[v]) {
                    d[v] = d[u] + cost[e];
                    if (cost[e] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; }
                    else dq[(head + size) % cap] = v;
                    size++;
                }
            }
        }
        System.out.println(d[n] == Integer.MAX_VALUE ? -1 : d[n]);
    }
}
