import java.io.*;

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
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) a[i][j] = ni();
        long[] best = new long[n];
        boolean[] done = new boolean[n];
        java.util.Arrays.fill(best, Long.MAX_VALUE);
        best[0] = 0;
        long total = 0;
        for (int it = 0; it < n; it++) {
            int u = -1;
            for (int v = 0; v < n; v++)  // the cheapest building to attach next
                if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
            done[u] = true;
            total += best[u];
            for (int v = 0; v < n; v++)
                if (!done[v] && a[u][v] < best[v]) best[v] = a[u][v];
        }
        System.out.println(total);
    }
}
