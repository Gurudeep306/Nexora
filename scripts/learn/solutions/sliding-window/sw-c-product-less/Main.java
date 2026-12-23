import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long k = nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        if (k <= 1) { System.out.println(0); return; }
        long prod = 1, count = 0;
        int l = 0;
        for (int r = 0; r < n; r++) {
            prod *= a[r];
            while (prod >= k) prod /= a[l++];
            count += r - l + 1;
        }
        System.out.println(count);
    }
}
