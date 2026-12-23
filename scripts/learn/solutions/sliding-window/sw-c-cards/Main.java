import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        int w = n - k;
        if (w == 0) { System.out.println(total); return; }
        long s = 0;
        for (int i = 0; i < w; i++) s += a[i];
        long low = s;
        for (int r = w; r < n; r++) {
            s += a[r] - a[r - w];
            low = Math.min(low, s);
        }
        System.out.println(total - low);
    }
}
