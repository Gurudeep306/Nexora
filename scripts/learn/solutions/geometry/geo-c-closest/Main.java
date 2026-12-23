import java.io.*;
import java.util.*;

public class Main {
    static long[] X, Y, TX, TY, BX, BY;
    static long best = Long.MAX_VALUE;

    static long dist2(long ax, long ay, long bx, long by) { return (ax - bx) * (ax - bx) + (ay - by) * (ay - by); }

    // points l..r-1 are sorted by x; on return they are sorted by y.
    static void rec(int l, int r) {
        if (r - l <= 3) {
            for (int i = l; i < r; i++)
                for (int j = i + 1; j < r; j++) best = Math.min(best, dist2(X[i], Y[i], X[j], Y[j]));
            for (int i = l + 1; i < r; i++)                        // insertion sort by y
                for (int j = i; j > l && Y[j - 1] > Y[j]; j--) {
                    long t = X[j]; X[j] = X[j - 1]; X[j - 1] = t;
                    t = Y[j]; Y[j] = Y[j - 1]; Y[j - 1] = t;
                }
            return;
        }
        int m = (l + r) / 2;
        long midx = X[m];
        rec(l, m);
        rec(m, r);
        for (int i = l, j = m, t = 0; t < r - l; t++) {           // merge the halves by y
            boolean left = j >= r || (i < m && Y[i] <= Y[j]);
            int s = left ? i++ : j++;
            BX[t] = X[s]; BY[t] = Y[s];
        }
        System.arraycopy(BX, 0, X, l, r - l);
        System.arraycopy(BY, 0, Y, l, r - l);
        int k = 0;
        for (int i = l; i < r; i++) {
            if ((X[i] - midx) * (X[i] - midx) >= best) continue;  // too far from the split line
            for (int j = k - 1; j >= 0 && (Y[i] - TY[j]) * (Y[i] - TY[j]) < best; j--)
                best = Math.min(best, dist2(X[i], Y[i], TX[j], TY[j]));
            TX[k] = X[i]; TY[k] = Y[i]; k++;
        }
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        long[][] p = new long[n][2];
        for (int i = 0; i < n; i++) {
            in.nextToken(); p[i][0] = (long) in.nval;
            in.nextToken(); p[i][1] = (long) in.nval;
        }
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        X = new long[n]; Y = new long[n]; TX = new long[n]; TY = new long[n]; BX = new long[n]; BY = new long[n];
        for (int i = 0; i < n; i++) { X[i] = p[i][0]; Y[i] = p[i][1]; }
        rec(0, n);
        System.out.println(best);
    }
}
