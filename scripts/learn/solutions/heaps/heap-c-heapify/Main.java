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
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        long swaps = 0;
        for (int i = n / 2 - 1; i >= 0; i--) swaps += siftDown(a, i, n, false);   // last parent first
        StringBuilder sb = new StringBuilder().append(swaps).append('\n');
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(a[i]);
        }
        System.out.println(sb);
    }
}
