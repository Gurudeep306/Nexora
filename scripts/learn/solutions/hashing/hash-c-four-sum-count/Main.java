import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long[][] v = new long[4][n];
        for (int r = 0; r < 4; r++) for (int i = 0; i < n; i++) v[r][i] = nl();
        // sort the n*n sums of A and B, then count each target by two binary searches
        long[] ab = new long[n * n];
        int p = 0;
        for (long a : v[0]) for (long b : v[1]) ab[p++] = a + b;
        Arrays.sort(ab);
        long total = 0;
        for (long c : v[2]) for (long d : v[3]) {
            long want = -(c + d);
            total += lower(ab, want + 1) - lower(ab, want);
        }
        System.out.println(total);
    }

    static int lower(long[] a, long x) {
        int lo = 0, hi = a.length;
        while (lo < hi) { int m = (lo + hi) >>> 1; if (a[m] < x) lo = m + 1; else hi = m; }
        return lo;
    }
}
