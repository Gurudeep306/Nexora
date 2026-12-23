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
        int m0 = p.size(), k = 0;
        long[][] h = new long[2 * m0 + 1][];
        if (m0 >= 3) {
            for (int i = 0; i < m0; i++) {
                while (k >= 2 && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            for (int i = m0 - 2, t = k + 1; i >= 0; i--) {
                while (k >= t && orient(h[k - 2], h[k - 1], p.get(i)) <= 0) k--;
                h[k++] = p.get(i);
            }
            k--;
        }
        long best = 0;
        if (k >= 3)
            for (int i = 0; i < k; i++) {
                int m = (i + 2) % k;
                for (int step = 1; step < k - 1; step++) {
                    int j = (i + step) % k;
                    if (m == j) m = (m + 1) % k;
                    // for the chord i–j, move m forward while the triangle grows
                    while ((m + 1) % k != i && orient(h[i], h[j], h[(m + 1) % k]) >= orient(h[i], h[j], h[m])) m = (m + 1) % k;
                    best = Math.max(best, orient(h[i], h[j], h[m]));
                }
            }
        System.out.println(best);
    }
}
