import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long T = nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int lo = 0, hi = n - 1;
        long cnt = 0;
        while (lo < hi) {
            long s = a[lo] + a[hi];
            if (s < T) lo++;
            else if (s > T) hi--;
            else if (a[lo] == a[hi]) { long k = hi - lo + 1; cnt += k * (k - 1) / 2; break; }
            else {
                int l2 = lo, h2 = hi;
                while (a[l2] == a[lo]) l2++;
                while (a[h2] == a[hi]) h2--;
                cnt += (long) (l2 - lo) * (hi - h2);
                lo = l2; hi = h2;
            }
        }
        System.out.println(cnt);
    }
}
