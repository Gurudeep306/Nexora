import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    static long zeros(long n) {
        long z = 0;
        while (n > 0) { n /= 5; z += n; }
        return z;
    }

    public static void main(String[] args) throws IOException {
        int t = ni();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long k = nl();
            long lo = 0, hi = 5 * k;
            while (lo < hi) {
                long mid = lo + (hi - lo) / 2;
                if (zeros(mid) >= k) hi = mid;
                else lo = mid + 1;
            }
            sb.append(lo).append('\n');
        }
        System.out.print(sb);
    }
}
