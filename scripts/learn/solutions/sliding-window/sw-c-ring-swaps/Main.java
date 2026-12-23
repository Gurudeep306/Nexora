import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int m = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); m += a[i]; }
        if (m == 0) { System.out.println(0); return; }
        int z = 0;
        for (int i = 0; i < m; i++) if (a[i] == 0) z++;
        int best = z;
        for (int s = 1; s < n; s++) {
            if (a[(s + m - 1) % n] == 0) z++;
            if (a[s - 1] == 0) z--;
            best = Math.min(best, z);
        }
        System.out.println(best);
    }
}
