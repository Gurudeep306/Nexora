import java.io.*;
import java.math.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        double[] a = new double[n];
        double lo = 1e18, hi = -1e18;
        for (int i = 0; i < n; i++) { a[i] = ni(); lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
        double[] prev = new double[n + 1];
        for (int it = 0; it < 60; it++) {
            double mid = (lo + hi) / 2, pre = 0, best = 0;
            boolean ok = false;
            prev[0] = 0;
            for (int i = 0; i < n; i++) {
                pre += a[i] - mid;
                prev[i + 1] = pre;
                if (i + 1 >= k) {
                    best = Math.min(best, prev[i + 1 - k]);
                    if (pre - best >= 0) { ok = true; break; }
                }
            }
            if (ok) lo = mid; else hi = mid;
        }
        System.out.println(new BigDecimal(lo).setScale(6, RoundingMode.HALF_EVEN).toPlainString());
    }
}
