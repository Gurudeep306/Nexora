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

    static int n;
    static long[] fw;                                 // Fenwick tree over the differences

    static void add(int i, long d) { for (; i <= n + 1; i += i & -i) fw[i] += d; }

    static long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        fw = new long[n + 2];
        for (int i = 1; i <= n; i++) { long x = nextLong(); add(i, x); add(i + 1, -x); }
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int l = nextInt(), r = nextInt();
                long x = nextLong();
                add(l, x);                            // the jump up at l
                add(r + 1, -x);                       // and back down after r
            } else out.append(prefix(nextInt())).append('\n');
        }
        System.out.print(out);
    }
}
