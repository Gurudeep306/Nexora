import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long p = nl();
        long[] a = new long[n];
        long r = 0;
        for (int i = 0; i < n; i++) { a[i] = nl(); r = (r + a[i]) % p; }
        if (r == 0) { System.out.println(0); return; }
        HashMap<Long, Integer> last = new HashMap<>(2 * n + 2);
        last.put(0L, -1);
        long cur = 0;
        int best = n;
        for (int j = 0; j < n; j++) {
            cur = (cur + a[j]) % p;
            Integer i = last.get(Math.floorMod(cur - r, p));
            if (i != null) best = Math.min(best, j - i);
            last.put(cur, j);
        }
        System.out.println(best < n ? best : -1);
    }
}
