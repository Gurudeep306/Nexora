import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        long cnt = 0;
        for (int k = n - 1; k >= 2; k--) {
            int lo = 0, hi = k - 1;
            while (lo < hi) {
                if (a[lo] + a[hi] > a[k]) { cnt += hi - lo; hi--; }
                else lo++;
            }
        }
        System.out.println(cnt);
    }
}
