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
        long[][] c = new long[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) c[i][j] = nl();
        int FULL = 1 << n;
        long[] best = new long[FULL];
        Arrays.fill(best, Long.MAX_VALUE);
        best[0] = 0;
        for (int S = 1; S < FULL; S++) {
            if ((Integer.bitCount(S) & 1) == 1) continue;
            int i = Integer.numberOfTrailingZeros(S);   // the lowest student needs a partner
            for (int j = i + 1; j < n; j++)
                if ((S >> j & 1) == 1) best[S] = Math.min(best[S], best[S ^ (1 << i) ^ (1 << j)] + c[i][j]);
        }
        System.out.println(best[FULL - 1]);
    }
}
