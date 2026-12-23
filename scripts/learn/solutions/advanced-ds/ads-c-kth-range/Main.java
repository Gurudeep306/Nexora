import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static final int MAXNODES = 20005 * 18;
    static int[] lc = new int[MAXNODES], rc = new int[MAXNODES], cnt = new int[MAXNODES];
    static int nodes = 1;                                    // node 0 is the empty tree

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }

    static int insert(int prev, int lo, int hi, int x) {     // a copy of prev with x added
        int cur = nodes++;
        lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
        if (lo < hi) {
            int mid = (lo + hi) / 2;
            if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
            else rc[cur] = insert(rc[prev], mid + 1, hi, x);
        }
        return cur;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] vals = a.clone();
        Arrays.sort(vals);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
        int[] root = new int[n + 1];
        for (int i = 0; i < n; i++)
            root[i + 1] = insert(root[i], 0, m - 1, Arrays.binarySearch(vals, 0, m, a[i]));
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int l = ni(), r = ni(), k = ni();
            int A = root[l - 1], B = root[r], lo = 0, hi = m - 1;
            while (lo < hi) {                                // walk both versions together
                int mid = (lo + hi) / 2, left = cnt[lc[B]] - cnt[lc[A]];
                if (k <= left) { A = lc[A]; B = lc[B]; hi = mid; }
                else { k -= left; A = rc[A]; B = rc[B]; lo = mid + 1; }
            }
            sb.append(vals[lo]).append('\n');
        }
        System.out.print(sb);
    }
}
