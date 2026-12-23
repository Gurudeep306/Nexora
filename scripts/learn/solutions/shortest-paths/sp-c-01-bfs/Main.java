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
        int[] d = new int[n + 1];
        Arrays.fill(d, Integer.MAX_VALUE);
        // a ring buffer as the deque; each town enters at most twice per improvement
        int cap = 2 * m + 2;
        int[] dq = new int[cap];
        int head = 0, size = 0;
        d[1] = 0;
        dq[0] = 1;
        size = 1;
        while (size > 0) {
            int u = dq[head];
            head = (head + 1) % cap;
            size--;
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = to[e];
                if (d[u] + wt[e] < d[v]) {
                    d[v] = d[u] + (int) wt[e];
                    if (wt[e] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; } // same distance: front
                    else dq[(head + size) % cap] = v;                                // one more: back
                    size++;
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 1; u <= n; u++) sb.append(d[u] == Integer.MAX_VALUE ? -1 : d[u]).append(u == n ? '\n' : ' ');
        System.out.print(sb);
    }
}
