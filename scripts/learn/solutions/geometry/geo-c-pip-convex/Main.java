import java.io.*;

public class Main {
    static long[] X, Y;

    static long orient(int i, int j, long qx, long qy) { return (X[j] - X[i]) * (qy - Y[i]) - (Y[j] - Y[i]) * (qx - X[i]); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        X = new long[n]; Y = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); X[i] = (long) in.nval;
            in.nextToken(); Y[i] = (long) in.nval;
        }
        in.nextToken();
        int q = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); long qx = (long) in.nval;
            in.nextToken(); long qy = (long) in.nval;
            long a = orient(0, 1, qx, qy), b = orient(0, n - 1, qx, qy);
            if (a < 0 || b > 0) { out.append("OUTSIDE\n"); continue; }      // outside the wedge at P_0
            int lo = 1, hi = n - 1;                                         // find the wedge P_0, P_lo, P_(lo+1) holding Q
            while (hi - lo > 1) {
                int mid = (lo + hi) / 2;
                if (orient(0, mid, qx, qy) >= 0) lo = mid; else hi = mid;
            }
            long w = orient(lo, lo + 1, qx, qy);
            if (w < 0) out.append("OUTSIDE\n");
            else if (w == 0 || (lo == 1 && a == 0) || (lo + 1 == n - 1 && b == 0)) out.append("BOUNDARY\n");   // far edge, or an edge at P_0
            else out.append("INSIDE\n");
        }
        System.out.print(out);
    }
}
