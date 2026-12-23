import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    static final Random RNG = new Random(12345);

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int t = n - k, lo = 0, hi = n - 1;
        while (true) {
            long p = a[lo + RNG.nextInt(hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;            // three-way partition of a[lo..hi]
            while (i <= gt) {
                if (a[i] < p) { long x = a[lt]; a[lt] = a[i]; a[i] = x; lt++; i++; }
                else if (a[i] > p) { long x = a[gt]; a[gt] = a[i]; a[i] = x; gt--; }
                else i++;
            }
            if (t < lt) hi = lt - 1;
            else if (t > gt) lo = gt + 1;
            else { System.out.println(p); return; }
        }
    }
}
