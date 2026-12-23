import java.io.*;
import java.math.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int t = ni();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long x = nl();
            double y = (double) (x < 0 ? -x : x);
            double lo = 0, hi = Math.max(1.0, y);
            for (int it = 0; it < 100; it++) {
                double mid = (lo + hi) / 2;
                if (mid * mid * mid < y) lo = mid; else hi = mid;
            }
            double r = x < 0 ? -lo : lo;
            sb.append(new BigDecimal(r).setScale(6, RoundingMode.HALF_EVEN).toPlainString()).append('\n');
        }
        System.out.print(sb);
    }
}
