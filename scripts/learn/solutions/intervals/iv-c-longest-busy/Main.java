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
        Arrays.sort(key);
        long mask = (1L << 31) - 1;
        long cs = key[0] >> 31, ce = key[0] & mask, best = 0;
        for (int i = 1; i < n; i++) {
            long s = key[i] >> 31, e = key[i] & mask;
            if (s <= ce) ce = Math.max(ce, e);
            else { best = Math.max(best, ce - cs); cs = s; ce = e; }
        }
        System.out.println(Math.max(best, ce - cs));
    }
}
