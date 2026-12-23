import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        // sorting is immune to any input: count with two binary searches
        int n = (int) nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        Arrays.sort(a);
        int q = (int) nl();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            long x = nl();
            sb.append(lower(a, x, true) - lower(a, x, false)).append('\n');
        }
        System.out.print(sb);
    }

    static int lower(long[] a, long x, boolean upper) {      // first index with a[i] > x (upper) or >= x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int m = (lo + hi) >>> 1;
            if (a[m] < x || (upper && a[m] == x)) lo = m + 1; else hi = m;
        }
        return lo;
    }
}
