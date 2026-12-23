import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) {
            long x = nl();
            key[i] = (Math.abs(x) << 1) | (x < 0 ? 0 : 1);   // |x| first, negative before positive
        }
        Arrays.sort(key);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long v = key[i] >> 1;
            sb.append((key[i] & 1) == 0 ? -v : v).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}
