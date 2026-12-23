import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int k = ni();
        long D = ni();
        long[] key = new long[1 << 10];
        int cnt = 0;
        for (int i = 0; i < k; i++) {
            int m = ni();
            for (int j = 0; j < m; j++) {
                long s = ni(), e = ni();
                if (cnt == key.length) key = Arrays.copyOf(key, cnt * 2);
                key[cnt++] = s << 31 | e;
            }
        }
        key = Arrays.copyOf(key, cnt);
        Arrays.sort(key);
        long mask = (1L << 31) - 1, t = 0;
        int found = 0;
        StringBuilder body = new StringBuilder();
        for (int i = 0; i < cnt; i++) {
            long s = key[i] >> 31, e = key[i] & mask;
            if (s > t) { body.append(t).append(' ').append(s).append('\n'); found++; }
            t = Math.max(t, e);
        }
        if (t < D) { body.append(t).append(' ').append(D).append('\n'); found++; }
        System.out.print(found + "\n" + body);
    }
}
