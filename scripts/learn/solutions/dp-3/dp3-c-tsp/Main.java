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
        int n = ni();
        long[][] d = new long[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = nl();
        if (n == 1) { System.out.println(0); return; }
        final long INF = Long.MAX_VALUE / 4;
        int FULL = 1 << n;
        long[][] best = new long[FULL][n];
        for (long[] r : best) Arrays.fill(r, INF);
        best[1][0] = 0;                                 // at city 0, visited {0}
        for (int S = 1; S < FULL; S += 2)               // masks that contain city 0
            for (int j = 0; j < n; j++) {
                long b = best[S][j];
                if (b >= INF) continue;
                for (int k = 1; k < n; k++)
                    if ((S >> k & 1) == 0) {            // fly to a new city k
                        int T = S | 1 << k;
                        if (b + d[j][k] < best[T][k]) best[T][k] = b + d[j][k];
                    }
            }
        long ans = INF;
        for (int j = 1; j < n; j++) ans = Math.min(ans, best[FULL - 1][j] + d[j][0]);
        System.out.println(ans);
    }
}
