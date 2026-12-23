import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    // Sift a[i] down inside a[0 .. n-1]; max = true for a max-heap. Returns the swaps made.
    static long siftDown(long[] a, int i, int n, boolean mx) {
        long s = 0;
        while (true) {
            int c = 2 * i + 1;
            if (c >= n) return s;
            if (c + 1 < n && (mx ? a[c + 1] > a[c] : a[c + 1] < a[c])) c++;   // the better child; ties go left
            if (!(mx ? a[c] > a[i] : a[c] < a[i])) return s;
            long t = a[i]; a[i] = a[c]; a[c] = t;
            i = c;
            s++;
        }
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] v = new long[n], a = new long[n];
        for (int i = 0; i < n; i++) v[i] = nextLong();
        long up = 0;
        for (int t = 0; t < n; t++) {                    // method 1: push one by one
            a[t] = v[t];
            int i = t;
            while (i > 0 && a[(i - 1) / 2] > a[i]) {
                int p = (i - 1) / 2;
                long tmp = a[i]; a[i] = a[p]; a[p] = tmp;
                i = p;
                up++;
            }
        }
        long down = 0;
        for (int i = n / 2 - 1; i >= 0; i--) down += siftDown(v, i, n, false);   // method 2: build-heap
        System.out.println(up + " " + down);
    }
}
