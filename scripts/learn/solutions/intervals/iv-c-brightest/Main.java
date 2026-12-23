import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] L = new long[n], R = new long[n];
        for (int i = 0; i < n; i++) {
            long p = nl(), r = nl();
            L[i] = p - r;
            R[i] = p + r;
        }
        Arrays.sort(L);
        Arrays.sort(R);
        int cnt = 0, best = 0, j = 0;
        long at = L[0];
        for (long x : L) {
            while (R[j] < x) { j++; cnt--; }
            if (++cnt > best) { best = cnt; at = x; }
        }
        System.out.println(best + " " + at);
    }
}
