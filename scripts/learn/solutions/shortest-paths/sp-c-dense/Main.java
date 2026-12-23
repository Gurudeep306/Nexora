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
        int n = ni();
        int[][] a = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) a[i][j] = ni();
        long INF = Long.MAX_VALUE;
        long[] d = new long[n];
        boolean[] used = new boolean[n];
        Arrays.fill(d, INF);
        d[0] = 0;
        for (int it = 0; it < n; it++) {
            int u = -1;
            for (int i = 0; i < n; i++) // scan for the closest unfinished town
                if (!used[i] && (u < 0 || d[i] < d[u])) u = i;
            if (d[u] == INF) break;
            used[u] = true;
            for (int v = 0; v < n; v++)
                if (a[u][v] >= 0 && d[u] + a[u][v] < d[v]) d[v] = d[u] + a[u][v];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(d[i] == INF ? -1 : d[i]).append(i + 1 == n ? '\n' : ' ');
        System.out.print(sb);
    }
}
