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
        List<long[]> rest = new ArrayList<>();
        for (long[] q : all)
            if (rest.isEmpty() || rest.get(rest.size() - 1)[0] != q[0] || rest.get(rest.size() - 1)[1] != q[1]) rest.add(q);
        int layers = 0;
        while (!rest.isEmpty()) {
            layers++;
            int m = rest.size();
            boolean line = true;
            for (long[] q : rest) if (orient(rest.get(0), rest.get(m - 1), q) != 0) line = false;
            if (m <= 2 || line) break;                            // one line: the last layer
            boolean[] on = new boolean[m];
            int[] h = new int[m];
            for (int pass = 0; pass < 2; pass++) {                // lower chain, then upper chain
                int k = 0;
                for (int s = 0; s < m; s++) {
                    int i = pass == 0 ? s : m - 1 - s;
                    while (k >= 2 && orient(rest.get(h[k - 2]), rest.get(h[k - 1]), rest.get(i)) < 0) k--;   // right turn only
                    h[k++] = i;
                }
                for (int j = 0; j < k; j++) on[h[j]] = true;
            }
            List<long[]> next = new ArrayList<>();
            for (int i = 0; i < m; i++) if (!on[i]) next.add(rest.get(i));   // stays sorted
            rest = next;
        }
        System.out.println(layers);
    }
}
