import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), k = (int) next(in);
        long[] a = new long[n], best = new long[n];
        for (int i = 0; i < n; i++) a[i] = next(in);
        int[] d = new int[n];
        int h = 0, t = 0;                                // indices, best values decreasing
        long ans = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            if (h < t && d[h] < i - k) h++;
            best[i] = a[i] + (h < t ? Math.max(0, best[d[h]]) : 0);   // extend, or start fresh
            while (h < t && best[d[t - 1]] <= best[i]) t--;
            d[t++] = i;
            ans = Math.max(ans, best[i]);
        }
        System.out.println(ans);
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
