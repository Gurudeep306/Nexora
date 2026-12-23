import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        long lim = next(in);
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = next(in);
        int[] mx = new int[n], mn = new int[n];
        int xh = 0, xt = 0, nh = 0, nt = 0;           // mx: decreasing values, mn: increasing values
        int lo = 0;
        long total = 0;
        for (int hi = 0; hi < n; hi++) {
            while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
            while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
            mx[xt++] = hi;
            mn[nt++] = hi;
            while (a[mx[xh]] - a[mn[nh]] > lim) {
                lo++;
                if (mx[xh] < lo) xh++;
                if (mn[nh] < lo) nh++;
            }
            total += hi - lo + 1;                     // every start from lo to hi is valid
        }
        System.out.println(total);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
