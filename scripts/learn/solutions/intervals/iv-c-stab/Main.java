import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    // first index with a[i] > x (strict) or a[i] >= x
    static int bound(int[] a, int x, boolean strict) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (strict ? a[mid] <= x : a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] S = new int[n], E = new int[n];
        for (int i = 0; i < n; i++) { S[i] = ni(); E[i] = ni(); }
        Arrays.sort(S);
        Arrays.sort(E);
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = ni();
            sb.append(bound(S, x, true) - bound(E, x, false)).append('\n');
        }
        System.out.print(sb);
    }
}
