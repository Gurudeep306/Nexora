import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int[] a, cnt, of;
    static int cur = 0;                          // of[k] counts values seen exactly k times, so the maximum can step down after a removal

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    static void add(int i) { int x = a[i]; { int k = cnt[x]++; of[k]--; of[k + 1]++; if (k + 1 > cur) cur = k + 1; } }
    static void remove(int i) { int x = a[i]; { int k = cnt[x]--; of[k]--; of[k - 1]++; if (k == cur && of[k] == 0) cur = k - 1; } }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] vals = a.clone();                    // values become 0 .. n-1
        Arrays.sort(vals);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
        for (int i = 0; i < n; i++) a[i] = Arrays.binarySearch(vals, 0, m, a[i]);
        int V = n;
        cnt = new int[V + 1];
        of = new int[n + 2];                       // of[k] = values seen exactly k times (if used)
        int[] L = new int[q], R = new int[q];
        for (int i = 0; i < q; i++) { L[i] = ni() - 1; R[i] = ni() - 1; }
        int B0 = 1;
        while (B0 * B0 < n) B0++;
        final int B = B0;
        Integer[] order = new Integer[q];
        for (int i = 0; i < q; i++) order[i] = i;
        Arrays.sort(order, (x, y) -> {
            int bx = L[x] / B, by = L[y] / B;
            if (bx != by) return bx - by;
            return (bx & 1) == 1 ? R[y] - R[x] : R[x] - R[y];   // odd blocks sweep r downwards
        });
        int[] ans = new int[q];
        int curL = 0, curR = -1;
        for (int id : order) {
            while (curR < R[id]) add(++curR);       // grow first ...
            while (curL > L[id]) add(--curL);
            while (curR > R[id]) remove(curR--);    // ... then shrink
            while (curL < L[id]) remove(curL++);
            ans[id] = cur;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(ans[i]).append('\n');
        System.out.print(sb);
    }
}
