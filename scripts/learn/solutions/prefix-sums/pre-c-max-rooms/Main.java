import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] D = new int[1000002];
        for (int i = 0; i < n; i++) { D[ni()]++; D[ni()]--; }
        int run = 0, best = 0;
        for (int x : D) { run += x; if (run > best) best = run; }
        System.out.println(best);
    }
}
