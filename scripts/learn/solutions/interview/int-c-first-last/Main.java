import java.io.*;

public class Main {
    static long[] a;

    // first index in [0, n] whose value is >= x (strict = false) or > x (strict = true)
    static int bound(long x, boolean strict) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (strict ? a[mid] > x : a[mid] >= x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        in.nextToken(); int q = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); long x = (long) in.nval;
            int lo = bound(x, false), hi = bound(x, true);
            sb.append(lo < hi ? lo + " " + (hi - 1) : "-1 -1").append('\n');
        }
        System.out.print(sb);
    }
}
