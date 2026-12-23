import java.io.*;
import java.util.*;

public class Main {
    static long orient(long[] a, long[] b, long[] c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    static long dist2(long[] a, long[] b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }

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
        int m = p.size(), k = 0;
        long[][] h = new long[2 * m + 1][];
        if (m < 3) { for (long[] q : p) h[k++] = q; }
        else {
            for (int i = 0; i < m; i++) {
                while (k >= 2 && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            for (int i = m - 2, t = k + 1; i >= 0; i--) {
                while (k >= t && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            k--;
        }
        if (k <= 2) { System.out.println(dist2(h[0], h[k - 1])); return; }
        long best = 0;
        for (int i = 0, j = 1; i < k; i++) {
            int i2 = (i + 1) % k;
            // move the caliper while the next corner is farther from edge i → i2
            while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
            best = Math.max(best, Math.max(dist2(h[i], h[j]), dist2(h[i2], h[j])));
        }
        System.out.println(best);
    }
}
