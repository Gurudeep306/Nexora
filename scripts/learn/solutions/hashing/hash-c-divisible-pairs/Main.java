import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long k = nl();
        HashMap<Long, Integer> seen = new HashMap<>(2 * n);
        long pairs = 0;
        for (int i = 0; i < n; i++) {
            long r = nl() % k;
            pairs += seen.getOrDefault((k - r) % k, 0);
            seen.merge(r, 1, Integer::sum);
        }
        System.out.println(pairs);
    }
}
