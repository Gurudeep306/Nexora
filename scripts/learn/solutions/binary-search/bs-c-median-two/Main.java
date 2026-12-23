import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] A = new long[n];
        for (int i = 0; i < n; i++) A[i] = nl();
        int m = ni();
        long[] B = new long[m];
        for (int i = 0; i < m; i++) B[i] = nl();
        if (A.length > B.length) { long[] tmp = A; A = B; B = tmp; }
        int a = A.length, b = B.length, half = (a + b + 1) / 2, lo = 0, hi = a;
        final long NEG = Long.MIN_VALUE / 4, POS = Long.MAX_VALUE / 4;
        long t = 0;
        while (lo <= hi) {
            int i = (lo + hi) / 2, j = half - i;
            long aL = i > 0 ? A[i - 1] : NEG, aR = i < a ? A[i] : POS;
            long bL = j > 0 ? B[j - 1] : NEG, bR = j < b ? B[j] : POS;
            if (aL > bR) hi = i - 1;
            else if (bL > aR) lo = i + 1;
            else { t = (a + b) % 2 == 1 ? 2 * Math.max(aL, bL) : Math.max(aL, bL) + Math.min(aR, bR); break; }
        }
        if (t % 2 == 0) System.out.println(t / 2);
        else System.out.println((t < 0 ? "-" : "") + (Math.abs(t) / 2) + ".5");
    }
}
