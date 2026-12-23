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
        long k = nl();
        double[] L = new double[n];
        double hi = 0;
        for (int i = 0; i < n; i++) { L[i] = (double) nl(); hi = Math.max(hi, L[i]); }
        double lo = 0;
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2;
            long cnt = 0;
            for (double x : L) cnt += (long) (x / mid);
            if (cnt >= k) lo = mid; else hi = mid;
        }
        System.out.println(new BigDecimal(lo).setScale(6, RoundingMode.HALF_EVEN).toPlainString());
    }
}
