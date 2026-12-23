import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] head = new int[n], to = new int[m], next = new int[m], indeg = new int[n];
        long[] wt = new long[m];
        Arrays.fill(head, -1);
        for (int e = 0; e < m; e++) {
            int a = ni() - 1, b = ni() - 1;
            to[e] = b; wt[e] = nl(); next[e] = head[a]; head[a] = e;
            indeg[b]++;
        }
        int[] order = new int[n];                     // Kahn: tasks with no rule left into them
        int len = 0;
        for (int u = 0; u < n; u++) if (indeg[u] == 0) order[len++] = u;
        for (int i = 0; i < len; i++)
            for (int e = head[order[i]]; e != -1; e = next[e]) if (--indeg[to[e]] == 0) order[len++] = to[e];
        long[] best = new long[n];
        long ans = 0;
        for (int i = 0; i < n; i++) {
            int u = order[i];
            ans = Math.max(ans, best[u]);
            for (int e = head[u]; e != -1; e = next[e]) best[to[e]] = Math.max(best[to[e]], best[u] + wt[e]);
        }
        System.out.println(ans);
    }
}
