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
        long L = nl();
        int m = ni();
        long[] p = new long[m + 2];
        p[m + 1] = L;
        for (int i = 1; i <= m; i++) p[i] = nl();
        Arrays.sort(p);
        int k = m + 2;
        long[][] C = new long[k][k];
        for (int gap = 2; gap < k; gap++)
            for (int i = 0; i + gap < k; i++) {
                int j = i + gap;
                long best = Long.MAX_VALUE;
                for (int x = i + 1; x < j; x++) best = Math.min(best, C[i][x] + C[x][j]);   // first cut at x
                C[i][j] = best + p[j] - p[i];                                                // costs the piece
            }
        System.out.println(C[0][k - 1]);
    }
}
