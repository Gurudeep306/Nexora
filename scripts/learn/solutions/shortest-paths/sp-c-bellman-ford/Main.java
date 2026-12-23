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
        int[] eu = new int[m], ev = new int[m], ew = new int[m];
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni(); ev[i] = ni(); ew[i] = ni();
            start[eu[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[m];
        for (int i = 0; i < m; i++) nb[fill[eu[i]]++] = ev[i];
        long INF = Long.MAX_VALUE;
        long[] d = new long[n + 1];
        Arrays.fill(d, INF);
        d[1] = 0;
        for (int round = 1; round < n; round++) { // at most n - 1 rounds
            boolean changed = false;
            for (int i = 0; i < m; i++)
                if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = true; }
            if (!changed) break;
        }
        boolean[] neg = new boolean[n + 1];
        int[] st = new int[n + 1];
        int top = 0;
        for (int i = 0; i < m; i++) // still improving: a negative cycle feeds v
            if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]] && !neg[ev[i]]) { neg[ev[i]] = true; st[top++] = ev[i]; }
        while (top > 0) { // and everything v can reach
            int u = st[--top];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (!neg[nb[k]]) { neg[nb[k]] = true; st[top++] = nb[k]; }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) {
            sb.append(neg[v] ? "-INF" : d[v] == INF ? "INF" : String.valueOf(d[v]));
            sb.append(v == n ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}
