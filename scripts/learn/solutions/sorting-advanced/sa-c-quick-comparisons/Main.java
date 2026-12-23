import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        long cnt = 0;
        int[] los = new int[2 * n + 2], his = new int[2 * n + 2];
        int top = 0;
        los[top] = 0; his[top] = n - 1; top++;
        while (top > 0) {
            top--;
            int lo = los[top], hi = his[top];
            if (lo >= hi) continue;
            long p = a[hi], t;
            int i = lo - 1;
            for (int j = lo; j < hi; j++) {
                cnt++;
                if (a[j] <= p) { i++; t = a[i]; a[i] = a[j]; a[j] = t; }
            }
            t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
            los[top] = i + 2; his[top] = hi; top++;
            los[top] = lo; his[top] = i; top++;
        }
        System.out.println(cnt);
    }
}
