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
        final long NEG = Long.MIN_VALUE / 4;
        int n = ni(), K = ni();
        int[] par = new int[n], head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        for (int i = 1; i < n; i++) { par[i] = ni() - 1; next[i] = head[par[i]]; head[par[i]] = i; }
        long[] val = new long[n];
        for (int i = 0; i < n; i++) val[i] = nl();
        int[] order = new int[n];
        int len = 1;
        for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = next[c]) order[len++] = c;
        long[][] dp = new long[n][];                  // dp[u][j]: j rooms, u open, connected
        for (int i = n - 1; i >= 0; i--) {
            int u = order[i];
            long[] cur = {NEG, val[u]};
            for (int c = head[u]; c != -1; c = next[c]) {
                long[] dc = dp[c];
                int lim = Math.min(cur.length - 1 + dc.length - 1, K);
                long[] nw = new long[lim + 1];
                Arrays.fill(nw, NEG);
                for (int a = 1; a < cur.length && a <= lim; a++) nw[a] = cur[a];   // skip the child
                for (int a = 1; a < cur.length; a++) {
                    if (cur[a] == NEG) continue;
                    for (int b = 1; b < dc.length && a + b <= lim; b++)
                        if (dc[b] != NEG && cur[a] + dc[b] > nw[a + b]) nw[a + b] = cur[a] + dc[b];
                }
                cur = nw;
                dp[c] = null;
            }
            dp[u] = cur;
        }
        System.out.println(dp[0][K]);
    }
}
