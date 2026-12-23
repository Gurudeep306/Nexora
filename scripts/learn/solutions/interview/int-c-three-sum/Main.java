import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        Arrays.sort(a);
        long res = 0;
        for (int i = 0; i < n; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;      // same smallest value: same triples
            int lo = i + 1, hi = n - 1;
            while (lo < hi) {
                long t = a[i] + a[lo] + a[hi];
                if (t < 0) lo++;
                else if (t > 0) hi--;
                else {
                    res++;
                    long x = a[lo], y = a[hi];
                    while (lo < hi && a[lo] == x) lo++;   // skip copies of this pair
                    while (lo < hi && a[hi] == y) hi--;
                }
            }
        }
        System.out.println(res);
    }
}
