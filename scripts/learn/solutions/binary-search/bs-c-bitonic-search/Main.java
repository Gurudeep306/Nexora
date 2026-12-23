import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
        }
        int p = lo;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = ni();
            int ans = -1;
            lo = 0; hi = p;
            while (lo <= hi) {
                int mid = (lo + hi) >>> 1;
                if (a[mid] == x) { ans = mid; break; }
                if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
            }
            if (ans < 0) {
                lo = p + 1; hi = n - 1;
                while (lo <= hi) {
                    int mid = (lo + hi) >>> 1;
                    if (a[mid] == x) { ans = mid; break; }
                    if (a[mid] > x) lo = mid + 1; else hi = mid - 1;
                }
            }
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}
