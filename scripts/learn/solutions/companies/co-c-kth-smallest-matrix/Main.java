import java.io.*;

public class Main {
    static long[][] g;
    static int n;

    static long count(long v) {                              // how many values are <= v (staircase walk)
        long cnt = 0; int i = n - 1, j = 0;
        while (i >= 0 && j < n) {
            if (g[i][j] <= v) { cnt += i + 1; j++; }         // the whole column up to row i counts
            else i--;
        }
        return cnt;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); n = (int) in.nval;
        in.nextToken(); long k = (long) in.nval;
        g = new long[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { in.nextToken(); g[i][j] = (long) in.nval; }
        long lo = g[0][0], hi = g[n - 1][n - 1];
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;                   // floor, also for negative values
            if (count(mid) >= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
