import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    static int n, D;
    static long[] w;

    static boolean fits(long cap) {
        int days = 1;
        long load = 0;
        for (long x : w) {
            if (load + x > cap) { days++; load = 0; }
            load += x;
        }
        return days <= D;
    }

    public static void main(String[] args) throws IOException {
        n = ni(); D = ni();
        w = new long[n];
        long lo = 0, hi = 0;
        for (int i = 0; i < n; i++) { w[i] = nl(); lo = Math.max(lo, w[i]); hi += w[i]; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (fits(mid)) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
