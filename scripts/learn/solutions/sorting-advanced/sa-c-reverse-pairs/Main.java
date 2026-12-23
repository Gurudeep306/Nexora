import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    static long[] a, tmp;

    static long solve(int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = (lo + hi) / 2;
        long cnt = solve(lo, mid) + solve(mid + 1, hi);
        int j = mid + 1;
        for (int i = lo; i <= mid; i++) {
            while (j <= hi && a[i] > 2 * a[j]) j++;
            cnt += j - (mid + 1);
        }
        int i = lo, k = lo;
        j = mid + 1;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
        return cnt;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        a = new long[n];
        tmp = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        System.out.println(solve(0, n - 1));
    }
}
