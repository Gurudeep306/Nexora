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
        String s = next();
        int q = nextInt();
        int n = s.length(), size = 1;
        while (size < n) size *= 2;
        int[] P = new int[2 * size], O = new int[2 * size], C = new int[2 * size];   // pairs, open, close
        for (int i = 0; i < n; i++) { if (s.charAt(i) == '(') O[size + i] = 1; else C[size + i] = 1; }
        for (int v = size - 1; v > 0; v--) {
            int m = Math.min(O[2 * v], C[2 * v + 1]);  // left's open brackets close the right's
            P[v] = P[2 * v] + P[2 * v + 1] + m;
            O[v] = O[2 * v] + O[2 * v + 1] - m;
            C[v] = C[2 * v] + C[2 * v + 1] - m;
        }
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int l = nextInt(), r = nextInt();
            int lp = 0, lo_ = 0, lc = 0, rp = 0, ro = 0, rc = 0;   // results from the two sides, kept in order
            for (int lo = size + l - 1, hi = size + r; lo < hi; lo /= 2, hi /= 2) {
                if ((lo & 1) == 1) {                  // left = merge(left, node lo)
                    int m = Math.min(lo_, C[lo]);
                    lp += P[lo] + m; lo_ = lo_ + O[lo] - m; lc = lc + C[lo] - m;
                    lo++;
                }
                if ((hi & 1) == 1) {                  // right = merge(node hi, right)
                    hi--;
                    int m = Math.min(O[hi], rc);
                    rp += P[hi] + m; ro = O[hi] + ro - m; rc = C[hi] + rc - m;
                }
            }
            int pairs = lp + rp + Math.min(lo_, rc);
            out.append(2 * pairs).append('\n');
        }
        System.out.print(out);
    }
}
