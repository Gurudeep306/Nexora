import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] pos = new long[2 * n], w = new long[2 * n];
        Integer[] idx = new Integer[2 * n];
        for (int i = 0; i < n; i++) {
            long l = nl(), r = nl(), c = nl();
            pos[2 * i] = l; w[2 * i] = c;
            pos[2 * i + 1] = r + 1; w[2 * i + 1] = -c;
        }
        for (int i = 0; i < 2 * n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Long.compare(pos[a], pos[b]));
        long[] xs = new long[2 * n], pref = new long[2 * n];
        int m = 0;
        long run = 0;
        for (int k = 0; k < 2 * n; k++) {
            run += w[idx[k]];
            if (k + 1 == 2 * n || pos[idx[k + 1]] != pos[idx[k]]) { xs[m] = pos[idx[k]]; pref[m] = run; m++; }
        }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long x = nl();
            int lo = 0, hi = m;                 // first position > x
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (xs[mid] <= x) lo = mid + 1; else hi = mid; }
            sb.append(lo > 0 ? pref[lo - 1] : 0).append('\n');
        }
        System.out.print(sb);
    }
}
