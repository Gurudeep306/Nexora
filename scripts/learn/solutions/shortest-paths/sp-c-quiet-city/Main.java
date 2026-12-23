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
        int INF = 100_000_000; // twice this still fits in an int
        int[][] d = new int[n + 1][n + 1];
        for (int[] row : d) Arrays.fill(row, INF);
        for (int i = 1; i <= n; i++) d[i][i] = 0;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), w = ni();
            d[u][v] = d[v][u] = Math.min(d[u][v], w);
        }
        int L = ni();
        for (int k = 1; k <= n; k++)
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        int best = Integer.MAX_VALUE, who = -1;
        for (int i = 1; i <= n; i++) {
            int cnt = 0;
            for (int j = 1; j <= n; j++) if (j != i && d[i][j] <= L) cnt++;
            if (cnt <= best) { best = cnt; who = i; } // "<=" lets the largest number win ties
        }
        System.out.println(who);
    }
}
