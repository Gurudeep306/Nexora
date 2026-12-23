import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        HashMap<Integer, Integer> seen = new HashMap<>(2 * n + 2);
        seen.put(0, 1);
        int x = 0;
        long cnt = 0;
        for (int i = 0; i < n; i++) {
            x ^= ni();
            cnt += seen.getOrDefault(x ^ k, 0);
            seen.merge(x, 1, Integer::sum);
        }
        System.out.println(cnt);
    }
}
