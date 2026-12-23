import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int m = ni();
        HashMap<Long, Integer> rank = new HashMap<>(m * 2);
        for (int i = 0; i < m; i++) rank.put(nl(), i);
        long[] key = new long[n];
        for (int i = 0; i < n; i++) {
            long r = rank.getOrDefault(a[i], m);
            key[i] = (r << 31) | (a[i] + 1_000_000_000L);    // (rank, value) in one long
        }
        Arrays.sort(key);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append((key[i] & ((1L << 31) - 1)) - 1_000_000_000L).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
