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
        long INF = Long.MAX_VALUE / 4;
        long[][] w = new long[n + 1][n + 1];
        for (long[] row : w) Arrays.fill(row, INF);
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            long c = ni();
            w[u][v] = w[v][u] = Math.min(w[u][v], c);
        }
        long[][] d = new long[n + 1][];
        for (int i = 0; i <= n; i++) d[i] = w[i].clone();
        for (int i = 1; i <= n; i++) d[i][i] = 0;
        long best = INF;
        for (int k = 1; k <= n; k++) {
            // d[i][j] still avoids k and every node above it
            for (int i = 1; i < k; i++) {
                if (w[k][i] == INF) continue;
                for (int j = i + 1; j < k; j++)
                    if (w[j][k] != INF && d[i][j] != INF) best = Math.min(best, d[i][j] + w[j][k] + w[k][i]);
            }
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
        System.out.println(best == INF ? -1 : best);
    }
}
