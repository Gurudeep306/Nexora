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
        for (int i = 0; i < n; i++) key[i] = ((nl() + 1_000_000_000L) << 18) | i;   // (value, index) in one long
        if (n == 1) { System.out.println(0); return; }
        Arrays.sort(key);
        int d = 0;
        for (int p = 0; p < n; p++) d = Math.max(d, (int) (key[p] & ((1 << 18) - 1)) - p);
        System.out.println(Math.min(d + 1, n - 1));
    }
}
