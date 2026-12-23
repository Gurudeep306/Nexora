import java.io.*;
import java.util.*;

public class Main {
    static long[][] p;
    static long orient(int a, int b, int c) {
        return (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
    }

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
        List<long[]> spots = new ArrayList<>();       // distinct spots
        List<Integer> cnt = new ArrayList<>();        // posts at each spot
        for (long[] q : all) {
            int last = spots.size() - 1;
            if (last < 0 || spots.get(last)[0] != q[0] || spots.get(last)[1] != q[1]) { spots.add(q); cnt.add(0); last++; }
            cnt.set(last, cnt.get(last) + 1);
        }
        p = spots.toArray(new long[0][]);
        int m = p.length;
        boolean line = true;
        for (int i = 0; i < m; i++) if (orient(0, m - 1, i) != 0) line = false;
        if (m <= 2 || line) { System.out.println(n); return; }   // all on one line: every post touches
        boolean[] on = new boolean[m];
        int[] h = new int[m];
        for (int pass = 0; pass < 2; pass++) {                    // lower chain, then upper chain
            int k = 0;
            for (int s = 0; s < m; s++) {
                int i = pass == 0 ? s : m - 1 - s;
                while (k >= 2 && orient(h[k - 2], h[k - 1], i) < 0) k--;   // pop only on a right turn
                h[k++] = i;
            }
            for (int j = 0; j < k; j++) on[h[j]] = true;
        }
        long total = 0;
        for (int i = 0; i < m; i++) if (on[i]) total += cnt.get(i);
        System.out.println(total);
    }
}
