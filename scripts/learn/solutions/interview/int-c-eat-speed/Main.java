import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long h = (long) in.nval;
        long[] p = new long[n];
        long hi = 1;
        for (int i = 0; i < n; i++) { in.nextToken(); p[i] = (long) in.nval; hi = Math.max(hi, p[i]); }
        long lo = 1;
        while (lo < hi) {                         // first speed that works
            long mid = lo + (hi - lo) / 2, t = 0;
            for (long x : p) t += (x + mid - 1) / mid;
            if (t <= h) hi = mid;
            else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
