import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long p = nl();
        long[] t = new long[n];
        long mn = Long.MAX_VALUE;
        for (int i = 0; i < n; i++) { t[i] = nl(); mn = Math.min(mn, t[i]); }
        long lo = 1, hi = mn * p;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2, made = 0;
            for (long x : t) { made += mid / x; if (made >= p) break; }
            if (made >= p) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
