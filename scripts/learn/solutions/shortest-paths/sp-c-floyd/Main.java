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
        long[][] d = new long[n + 1][n + 1];
        for (long[] row : d) Arrays.fill(row, INF);
        for (int i = 1; i <= n; i++) d[i][i] = 0;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            long w = ni();
            d[u][v] = d[v][u] = Math.min(d[u][v], w); // keep the shortest parallel road
        }
        for (int k = 1; k <= n; k++) { // allow k as a middle stop
            long[] dk = d[k];
            for (int i = 1; i <= n; i++) {
                long dik = d[i][k];
                if (dik == INF) continue;
                long[] di = d[i];
                for (int j = 1; j <= n; j++) if (dik + dk[j] < di[j]) di[j] = dik + dk[j];
            }
        }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = ni(), b = ni();
            sb.append(d[a][b] >= INF ? -1 : d[a][b]).append('\n');
        }
        System.out.print(sb);
    }
}
