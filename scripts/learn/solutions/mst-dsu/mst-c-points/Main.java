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
        long[] x = new long[n], y = new long[n], best = new long[n];
        for (int i = 0; i < n; i++) { x[i] = ni(); y[i] = ni(); }
        boolean[] done = new boolean[n];
        java.util.Arrays.fill(best, Long.MAX_VALUE);
        best[0] = 0;
        long total = 0;
        for (int it = 0; it < n; it++) {
            int u = -1;
            for (int v = 0; v < n; v++)
                if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
            done[u] = true;
            total += best[u];
            for (int v = 0; v < n; v++) {
                if (done[v]) continue;
                long c = Math.abs(x[u] - x[v]) + Math.abs(y[u] - y[v]);  // computed on the fly
                if (c < best[v]) best[v] = c;
            }
        }
        System.out.println(total);
    }
}
