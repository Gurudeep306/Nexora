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
        final long MOD = 1000000007L;
        int n = ni(), m = ni();
        int P = 1 << n;
        long[] cur = new long[P], nxt = new long[P];
        cur[0] = 1;
        for (int c = 0; c < m; c++)
            for (int r = 0; r < n; r++) {
                Arrays.fill(nxt, 0);
                int bit = 1 << r;
                for (int p = 0; p < P; p++) {
                    long w = cur[p];
                    if (w == 0) continue;
                    if ((p & bit) != 0) { nxt[p ^ bit] = (nxt[p ^ bit] + w) % MOD; continue; }   // already covered
                    nxt[p | bit] = (nxt[p | bit] + w) % MOD;                                 // lay it flat
                    if (r + 1 < n && (p & bit << 1) == 0)
                        nxt[p | bit << 1] = (nxt[p | bit << 1] + w) % MOD;                   // stand it up
                }
                long[] t = cur; cur = nxt; nxt = t;
            }
        System.out.println(cur[0]);
    }
}
