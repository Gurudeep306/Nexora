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
        int[] eu = new int[m], ev = new int[m], ec = new int[m];
        long[] keys = new long[2 * m];
        for (int i = 0; i < m; i++) {
            eu[i] = ni(); ev[i] = ni(); ec[i] = ni();
            keys[2 * i] = (long) eu[i] << 20 | ec[i]; // the pair (station, line)
            keys[2 * i + 1] = (long) ev[i] << 20 | ec[i];
        }
        Arrays.sort(keys);
        int K = 0;
        for (int i = 0; i < keys.length; i++) if (i == 0 || keys[i] != keys[i - 1]) keys[K++] = keys[i];
        keys = Arrays.copyOf(keys, K);
        int N = n + 1 + K; // nodes: platforms 1..n, then one per (station, line)
        int E = 2 * m + 2 * K;
        int[] from = new int[E], to = new int[E], cost = new int[E];
        int cnt = 0;
        for (int i = 0; i < m; i++) { // ride along the line: free
            int a = n + 1 + Arrays.binarySearch(keys, (long) eu[i] << 20 | ec[i]);
            int b = n + 1 + Arrays.binarySearch(keys, (long) ev[i] << 20 | ec[i]);
            from[cnt] = a; to[cnt] = b; cost[cnt++] = 0;
            from[cnt] = b; to[cnt] = a; cost[cnt++] = 0;
        }
        for (int j = 0; j < K; j++) {
            int s = (int) (keys[j] >> 20);
            from[cnt] = n + 1 + j; to[cnt] = s; cost[cnt++] = 0; // get off: free
            from[cnt] = s; to[cnt] = n + 1 + j; cost[cnt++] = 1; // board: one ticket
        }
        int[] start = new int[N + 1];
        for (int i = 0; i < E; i++) start[from[i] + 1]++;
        for (int u = 1; u <= N; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[E], nw = new int[E];
        for (int i = 0; i < E; i++) { nb[fill[from[i]]] = to[i]; nw[fill[from[i]]++] = cost[i]; }
        int[] d = new int[N];
        Arrays.fill(d, Integer.MAX_VALUE);
        int cap = 2 * E + 2;
        int[] dq = new int[cap];
        int head = 0, size = 1;
        d[1] = 0;
        dq[0] = 1;
        while (size > 0) {
            int u = dq[head];
            head = (head + 1) % cap;
            size--;
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = nb[e];
                if (d[u] + nw[e] < d[v]) {
                    d[v] = d[u] + nw[e];
                    if (nw[e] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; }
                    else dq[(head + size) % cap] = v;
                    size++;
                }
            }
        }
        System.out.println(d[n] == Integer.MAX_VALUE ? -1 : d[n]);
    }
}
