import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long lim = nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int[] mx = new int[n], mn = new int[n];
        int xh = 0, xt = 0, nh = 0, nt = 0, l = 0;
        long count = 0;
        for (int r = 0; r < n; r++) {
            while (xt > xh && a[mx[xt - 1]] <= a[r]) xt--;
            mx[xt++] = r;
            while (nt > nh && a[mn[nt - 1]] >= a[r]) nt--;
            mn[nt++] = r;
            while (a[mx[xh]] - a[mn[nh]] > lim) {
                l++;
                if (mx[xh] < l) xh++;
                if (mn[nh] < l) nh++;
            }
            count += r - l + 1;
        }
        System.out.println(count);
    }
}
