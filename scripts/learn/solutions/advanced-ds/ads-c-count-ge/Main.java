import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    // first index in s[0..len) with s[k] >= x
    static int lowerBound(int[] s, int len, int x) {
        int lo = 0, hi = len;
        while (lo < hi) { int m = (lo + hi) >>> 1; if (s[m] < x) lo = m + 1; else hi = m; }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int B = 1;
        while (B * B < n) B++;
        int nb = (n + B - 1) / B;
        int[][] blocks = new int[nb][];                // each block kept sorted
        for (int b = 0; b < nb; b++) {
            blocks[b] = Arrays.copyOfRange(a, b * B, Math.min(n, b * B + B));
            Arrays.sort(blocks[b]);
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = ni();
            if (t == 1) {
                int i = ni() - 1, x = ni();
                int[] s = blocks[i / B];
                int len = s.length, k = lowerBound(s, len, a[i]);
                System.arraycopy(s, k + 1, s, k, len - 1 - k);       // remove the old value
                int j = lowerBound(s, len - 1, x);
                System.arraycopy(s, j, s, j + 1, len - 1 - j);       // insert the new one
                s[j] = x;
                a[i] = x;
            } else {
                int l = ni() - 1, r = ni() - 1, x = ni(), c = 0;
                while (l <= r && l % B != 0) { if (a[l] >= x) c++; l++; }
                while (l + B - 1 <= r) {                              // values >= x in a whole block
                    int[] s = blocks[l / B];
                    c += s.length - lowerBound(s, s.length, x);
                    l += B;
                }
                while (l <= r) { if (a[l] >= x) c++; l++; }
                sb.append(c).append('\n');
            }
        }
        System.out.print(sb);
    }
}
