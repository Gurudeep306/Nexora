import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    static long atMost(int[] a, long g) {
        if (g < 0) return 0;
        long s = 0, count = 0;
        int l = 0;
        for (int r = 0; r < a.length; r++) {
            s += a[r];
            while (s > g) s -= a[l++];
            count += r - l + 1;
        }
        return count;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long g = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        System.out.println(atMost(a, g) - atMost(a, g - 1));
    }
}
