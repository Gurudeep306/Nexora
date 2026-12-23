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
        for (int i = 0; i < len; i++)
            for (int e = start[order[i]]; e < start[order[i] + 1]; e++)
                if (--indeg[to[e]] == 0) order[len++] = to[e];
        long[] cost = new long[n + 1];
        int[] arrows = new int[n + 1];
        boolean[] seen = new boolean[n + 1];
        seen[1] = true;
        for (int i = 0; i < len; i++) {
            int u = order[i];
            if (!seen[u]) continue;
            for (int e = start[u]; e < start[u + 1]; e++) {
                int v = to[e];
                long c = cost[u] + wt[e];
                int a = arrows[u] + 1;
                // compared weight first, then arrows
                if (!seen[v] || c < cost[v] || (c == cost[v] && a < arrows[v])) { cost[v] = c; arrows[v] = a; seen[v] = true; }
            }
        }
        System.out.println(seen[n] ? cost[n] + " " + arrows[n] : "-1");
    }
}
