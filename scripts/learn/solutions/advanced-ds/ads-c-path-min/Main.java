import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        final int INF = Integer.MAX_VALUE;
        int[][] up = new int[LOG][n + 1], mn = new int[LOG][n + 1];
        for (int[] row : mn) java.util.Arrays.fill(row, INF);
        int[] depth = new int[n + 1];
        up[0][1] = 1;
        for (int v = 2; v <= n; v++) {
            up[0][v] = ni();
            mn[0][v] = ni();                        // mn[b][v]: weakest bridge on the jump up[b][v]
            depth[v] = depth[up[0][v]] + 1;
        }
        for (int b = 1; b < LOG; b++)
            for (int v = 1; v <= n; v++) {
                up[b][v] = up[b - 1][up[b - 1][v]];
                mn[b][v] = Math.min(mn[b - 1][v], mn[b - 1][up[b - 1][v]]);
            }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int u = ni(), v = ni(), best = INF;
            if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
            for (int k = depth[u] - depth[v], b = 0; k > 0; b++, k >>= 1)
                if ((k & 1) == 1) { best = Math.min(best, mn[b][u]); u = up[b][u]; }
            if (u != v) {
                for (int b = LOG - 1; b >= 0; b--)
                    if (up[b][u] != up[b][v]) {
                        best = Math.min(best, Math.min(mn[b][u], mn[b][v]));
                        u = up[b][u]; v = up[b][v];
                    }
                best = Math.min(best, Math.min(mn[0][u], mn[0][v]));   // the last two bridges
            }
            sb.append(best).append('\n');
        }
        System.out.print(sb);
    }
}
