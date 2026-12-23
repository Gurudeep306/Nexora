import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n], out = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        StringBuilder sb = new StringBuilder();
        for (int w = 1; w < n; w *= 2) {
            for (int lo = 0; lo < n; lo += 2 * w) {
                int mid = Math.min(lo + w, n), hi = Math.min(lo + 2 * w, n);
                int i = lo, j = mid, k = lo;
                while (i < mid && j < hi) out[k++] = a[i] <= a[j] ? a[i++] : a[j++];
                while (i < mid) out[k++] = a[i++];
                while (j < hi) out[k++] = a[j++];
            }
            long[] t = a; a = out; out = t;
            for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
