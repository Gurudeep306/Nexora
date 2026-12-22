import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static final int MAXNODES = 20005 * 36;
    static int[] lc = new int[MAXNODES], rc = new int[MAXNODES], cnt = new int[MAXNODES];
    static int nodes = 1;                                    // node 0 is the empty tree

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    static int add(int prev, int lo, int hi, int i, int d) { // a copy of prev with d added at i
        int cur = nodes++;
        lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + d;
        if (lo < hi) {
            int mid = (lo + hi) / 2;
            if (i <= mid) lc[cur] = add(lc[prev], lo, mid, i, d);
            else rc[cur] = add(rc[prev], mid + 1, hi, i, d);
        }
        return cur;
    }
    static int fromPos(int node, int lo, int hi, int l) {    // marks at positions >= l
        if (hi < l) return 0;
        if (lo >= l) return cnt[node];
        int mid = (lo + hi) / 2;
        return fromPos(lc[node], lo, mid, l) + fromPos(rc[node], mid + 1, hi, l);
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] root = new int[n + 1];
        HashMap<Integer, Integer> lastPos = new HashMap<>();
        // version r marks, for each value in a[0..r-1], only its last position
        for (int i = 0; i < n; i++) {
            int x = ni(), r = root[i];
            Integer prev = lastPos.get(x);
            if (prev != null) r = add(r, 0, n - 1, prev, -1);
            root[i + 1] = add(r, 0, n - 1, i, 1);
            lastPos.put(x, i);
        }
        StringBuilder sb = new StringBuilder();
        int last = 0;
        while (q-- > 0) {
            int l = ni() ^ last, r = ni() ^ last;
            last = fromPos(root[r], 0, n - 1, l - 1);
            sb.append(last).append('\n');
        }
        System.out.print(sb);
    }
}
