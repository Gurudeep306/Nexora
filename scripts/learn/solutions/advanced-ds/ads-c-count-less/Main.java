import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static final int MAXNODES = 20005 * 18;
    static int[] lc = new int[MAXNODES], rc = new int[MAXNODES], cnt = new int[MAXNODES];
    static int nodes = 1;                                    // node 0 is the empty tree

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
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

    // first index k in vals[0..m) with vals[k] >= x
    static int lowerBound(int[] vals, int m, int x) {
        int lo = 0, hi = m;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (vals[mid] < x) lo = mid + 1; else hi = mid; }
        return lo;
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
        for (int i = 0; i < n; i++) root[i + 1] = insert(root[i], 0, m - 1, lowerBound(vals, m, a[i]));
        StringBuilder sb = new StringBuilder();
        int last = 0;
        while (q-- > 0) {
            int l = ni() ^ last, r = ni() ^ last, X = ni() ^ last;
            int x = lowerBound(vals, m, X);                  // count positions < x
            int A = root[l - 1], B = root[r], lo = 0, hi = m - 1, res = 0;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (x <= mid) { A = lc[A]; B = lc[B]; hi = mid; }
                else { res += cnt[lc[B]] - cnt[lc[A]]; A = rc[A]; B = rc[B]; lo = mid + 1; }   // left half is below x
            }
            if (lo < x) res += cnt[B] - cnt[A];
            last = res;
            sb.append(res).append('\n');
        }
        System.out.print(sb);
    }
}
