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

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int K = 1;
        while ((1 << K) <= n) K++;
        int[][] mx = new int[K][n], mn = new int[K][n];
        for (int i = 0; i < n; i++) mx[0][i] = mn[0][i] = nextInt();
        for (int k = 1; k < K; k++)
            for (int i = 0; i + (1 << k) <= n; i++) {
                int j = i + (1 << (k - 1));
                mx[k][i] = Math.max(mx[k - 1][i], mx[k - 1][j]);
                mn[k][i] = Math.min(mn[k - 1][i], mn[k - 1][j]);
            }
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int l = nextInt() - 1, r = nextInt() - 1;
            int k = 31 - Integer.numberOfLeadingZeros(r - l + 1), s = r - (1 << k) + 1;
            out.append(Math.max(mx[k][l], mx[k][s]) - Math.min(mn[k][l], mn[k][s])).append('\n');
        }
        System.out.print(out);
    }
}
