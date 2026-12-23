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
    static int n;
    static long[] P, prv, cur;

    static long cost(int j, int i) { long s = P[i] - P[j]; return s * s; }   // one day doing tasks j..i-1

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
        solve(lo, mid - 1, olo, opt);                 // the best split never moves left
        solve(mid + 1, hi, opt, ohi);
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        int g = ni();
        P = new long[n + 1];
        for (int i = 1; i <= n; i++) P[i] = P[i - 1] + nl();
        prv = new long[n + 1];
        Arrays.fill(prv, INF);
        prv[0] = 0;
        for (int d = 0; d < g; d++) {
            cur = new long[n + 1];
            Arrays.fill(cur, INF);
            solve(1, n, 0, n - 1);
            prv = cur;
        }
        System.out.println(prv[n]);
    }
}
