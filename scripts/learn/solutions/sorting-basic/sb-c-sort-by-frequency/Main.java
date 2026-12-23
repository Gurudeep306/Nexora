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
        Arrays.sort(a);
        int m = 0;
        long[] key = new long[n];
        long[] val = new long[n];
        int[] cnt = new int[n];
        for (int i = 0; i < n;) {
            int j = i;
            while (j < n && a[j] == a[i]) j++;
            val[m] = a[i];
            cnt[m] = j - i;
            // higher count first, then smaller value: (2^18 - count) in the high bits, the run index (already by value) low
            key[m] = ((long) ((1 << 18) - cnt[m]) << 20) | m;
            m++;
            i = j;
        }
        long[] ks = Arrays.copyOf(key, m);
        Arrays.sort(ks);
        StringBuilder sb = new StringBuilder();
        for (long k : ks) {
            int r = (int) (k & ((1 << 20) - 1));
            for (int t = 0; t < cnt[r]; t++) sb.append(val[r]).append(' ');
        }
        sb.setCharAt(sb.length() - 1, '\n');
        System.out.print(sb);
    }
}
