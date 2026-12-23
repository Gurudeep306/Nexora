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
    static final long INF = Long.MAX_VALUE / 4;
    static long[] x, P, prv, cur;

    static long cost(int j, int i) {                  // villages j..i-1 share an office at their median
        int m = (j + i - 1) / 2;
        return x[m] * (m - j) - (P[m] - P[j]) + (P[i] - P[m + 1]) - x[m] * (i - 1 - m);
    }

    static void solve(int lo, int hi, int olo, int ohi) {
        if (lo > hi) return;
        int mid = (lo + hi) / 2, opt = olo;
        long best = INF;
        for (int j = olo; j <= Math.min(mid - 1, ohi); j++) {
            if (prv[j] >= INF) continue;
            long c = prv[j] + cost(j, mid);
            if (c < best) { best = c; opt = j; }
        }
        cur[mid] = best;
        solve(lo, mid - 1, olo, opt);
        solve(mid + 1, hi, opt, ohi);
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        x = new long[n];
        P = new long[n + 1];
        for (int i = 0; i < n; i++) { x[i] = nl(); P[i + 1] = P[i] + x[i]; }
        prv = new long[n + 1];
        Arrays.fill(prv, INF);
        prv[0] = 0;
        for (int d = 0; d < k; d++) {
            cur = new long[n + 1];
            Arrays.fill(cur, INF);
            solve(1, n, 0, n - 1);
            prv = cur;
        }
        System.out.println(prv[n]);
    }
}
