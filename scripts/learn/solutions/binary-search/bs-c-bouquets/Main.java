import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long m = nl(), k = nl();
        int[] b = new int[n];
        int lo = Integer.MAX_VALUE, hi = 0;
        for (int i = 0; i < n; i++) { b[i] = ni(); lo = Math.min(lo, b[i]); hi = Math.max(hi, b[i]); }
        if (m * k > n) { System.out.println(-1); return; }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long cnt = 0, run = 0;
            for (int x : b) {
                if (x <= mid) { if (++run == k) { cnt++; run = 0; } }
                else run = 0;
            }
            if (cnt >= m) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
