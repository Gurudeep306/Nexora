import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static long gcd(long x, long y) { while (y != 0) { long t = x % y; x = y; y = t; } return x; }

    static long comb(long x, long y) { return gcd(x, y); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int K = 1;
        while ((1 << K) <= n) K++;
        long[][] st = new long[K][];
        st[0] = new long[n];
        for (int i = 0; i < n; i++) st[0][i] = nextLong();
        for (int k = 1; k < K; k++) {                 // st[k][i] covers a[i .. i + 2^k - 1]
            st[k] = new long[n - (1 << k) + 1];
            for (int i = 0; i + (1 << k) <= n; i++) st[k][i] = comb(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
        }
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int l = nextInt() - 1, r = nextInt() - 1;
            int k = 31 - Integer.numberOfLeadingZeros(r - l + 1);
            long x = st[k][l], y = st[k][r - (1 << k) + 1];   // two blocks that cover l..r
            out.append(gcd(x, y)).append('\n');
        }
        System.out.print(out);
    }
}
