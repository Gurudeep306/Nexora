import java.io.*;
import java.util.*;

public class Main {
    static long orient(long[] a, long[] b, long[] c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        long[][] all = new long[n][2];
        for (int i = 0; i < n; i++) {
            in.nextToken(); all[i][0] = (long) in.nval;
            in.nextToken(); all[i][1] = (long) in.nval;
        }
        Arrays.sort(all, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        List<long[]> p = new ArrayList<>();
        for (long[] q : all)
            if (p.isEmpty() || p.get(p.size() - 1)[0] != q[0] || p.get(p.size() - 1)[1] != q[1]) p.add(q);
        int m = p.size();
        long s = 0;
        if (m >= 3) {
            long[][] h = new long[2 * m + 1][];
            int k = 0;
            for (int i = 0; i < m; i++) {                          // lower hull
                while (k >= 2 && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            for (int i = m - 2, t = k + 1; i >= 0; i--) {          // upper hull
                while (k >= t && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            k--;
            if (k >= 3)
                for (int i = 0; i < k; i++) s += h[i][0] * h[(i + 1) % k][1] - h[(i + 1) % k][0] * h[i][1];
        }
        System.out.println(s / 2 + (s % 2 == 1 ? ".5" : ""));    // s ≥ 0: the hull is counter-clockwise
    }
}
