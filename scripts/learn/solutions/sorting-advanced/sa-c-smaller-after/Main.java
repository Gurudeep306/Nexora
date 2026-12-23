import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    static long[] a;
    static int[] idx, tmp;
    static long[] cnt;

    static void solve(int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        solve(lo, mid);
        solve(mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) {
            if (a[idx[i]] <= a[idx[j]]) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
            else tmp[k++] = idx[j++];
        }
        while (i <= mid) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
        while (j <= hi) tmp[k++] = idx[j++];
        System.arraycopy(tmp, lo, idx, lo, hi - lo + 1);
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        idx = new int[n];
        tmp = new int[n];
        cnt = new long[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        solve(0, n - 1);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(cnt[i]); }
        System.out.println(sb);
    }
}
