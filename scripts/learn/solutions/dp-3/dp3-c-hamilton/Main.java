import java.io.*;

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
        long[][] cnt = new long[n][n];
        for (int e = 0; e < m; e++) { int a = ni() - 1, b = ni() - 1; cnt[a][b]++; }
        if (n == 1) { System.out.println(1); return; }
        int FULL = 1 << n, last = n - 1;
        long[][] ways = new long[FULL][n];
        ways[1][0] = 1;
        for (int S = 1; S < FULL; S += 2) {
            if ((S >> last & 1) == 1 && S != FULL - 1) continue;   // the last city must come last
            for (int j = 0; j < n; j++) {
                long w = ways[S][j];
                if (w == 0) continue;
                for (int k = 1; k < n; k++)
                    if (cnt[j][k] != 0 && (S >> k & 1) == 0) {
                        int T = S | 1 << k;
                        ways[T][k] = (ways[T][k] + w * cnt[j][k]) % MOD;
                    }
            }
        }
        System.out.println(ways[FULL - 1][last]);
    }
}
