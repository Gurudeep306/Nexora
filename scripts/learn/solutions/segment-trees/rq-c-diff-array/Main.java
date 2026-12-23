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

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1], d = new long[n + 2];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        while (q-- > 0) {
            int l = nextInt(), r = nextInt();
            long x = nextLong();
            d[l] += x;                                // the jump up at l
            d[r + 1] -= x;                            // and back down after r
        }
        StringBuilder out = new StringBuilder();
        long run = 0;
        for (int i = 1; i <= n; i++) {
            run += d[i];
            out.append(a[i] + run).append(i == n ? '\n' : ' ');
        }
        System.out.print(out);
    }
}
