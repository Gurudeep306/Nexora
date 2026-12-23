import java.io.*;
import java.math.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        double[] x = new double[n], s = new double[n];
        for (int i = 0; i < n; i++) { x[i] = (double) nl(); s[i] = (double) nl(); }
        double lo = 0, hi = 2e9;
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2, L = -1e30, R = 1e30;
            for (int i = 0; i < n; i++) {
                double d = s[i] * mid;
                L = Math.max(L, x[i] - d);
                R = Math.min(R, x[i] + d);
            }
            if (L <= R) hi = mid; else lo = mid;
        }
        System.out.println(new BigDecimal(hi).setScale(6, RoundingMode.HALF_EVEN).toPlainString());
    }
}
