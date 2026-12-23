import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long m = nl();
        long[] h = new long[n];
        long lo = 0, hi = 0;
        for (int i = 0; i < n; i++) { h[i] = nl(); hi = Math.max(hi, h[i]); }
        while (lo < hi) {
            long mid = lo + (hi - lo + 1) / 2, got = 0;
            for (long x : h) if (x > mid) got += x - mid;
            if (got >= m) lo = mid; else hi = mid - 1;
        }
        System.out.println(lo);
    }
}
