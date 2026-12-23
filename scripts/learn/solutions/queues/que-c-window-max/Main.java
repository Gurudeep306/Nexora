import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), k = (int) next(in);
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = next(in);
        int[] d = new int[n];
        int h = 0, t = 0;                               // deque of indices d[h..t-1], values decreasing
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            while (h < t && a[d[t - 1]] <= a[i]) t--;  // dominated: can never be the maximum
            d[t++] = i;
            if (d[h] <= i - k) h++;                    // the front left the window
            if (i >= k - 1) { if (i > k - 1) sb.append(' '); sb.append(a[d[h]]); }
        }
        System.out.println(sb);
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
