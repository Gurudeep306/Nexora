import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        long c1 = 0, c2 = 0; int k1 = 0, k2 = 0;
        for (long x : a) {                                        // pass 1: two candidates
            if (k1 > 0 && x == c1) k1++;
            else if (k2 > 0 && x == c2) k2++;
            else if (k1 == 0) { c1 = x; k1 = 1; }
            else if (k2 == 0) { c2 = x; k2 = 1; }
            else { k1--; k2--; }                                  // three different values cancel
        }
        TreeSet<Long> out = new TreeSet<>();
        for (long c : new long[]{c1, c2}) {                       // pass 2: real counts
            long cnt = 0;
            for (long x : a) if (x == c) cnt++;
            if (3 * cnt > n) out.add(c);
        }
        if (out.isEmpty()) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        for (long x : out) { if (sb.length() > 0) sb.append(' '); sb.append(x); }
        System.out.println(sb);
    }
}
