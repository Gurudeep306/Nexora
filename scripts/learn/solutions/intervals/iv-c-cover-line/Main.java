import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) {
            long s = ni(), e = ni();
            key[i] = s << 31 | e;
        }
        long L = ni();
        Arrays.sort(key);
        long mask = (1L << 31) - 1, reach = 0;
        int used = 0, i = 0;
        while (reach < L) {
            long best = reach;
            while (i < n && (key[i] >> 31) <= reach) { best = Math.max(best, key[i] & mask); i++; }
            if (best == reach) { System.out.println(-1); return; }
            reach = best;
            used++;
        }
        System.out.println(used);
    }
}
