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
    static long[] fw, a;                              // Fenwick tree of b[i] = (-1)^(i+1) * a[i]

    static void add(int i, long d) { for (; i <= n; i += i & -i) fw[i] += d; }

    static long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

    static long sgn(int i) { return i % 2 == 1 ? 1 : -1; }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        fw = new long[n + 1];
        a = new long[n + 1];
        for (int i = 1; i <= n; i++) { a[i] = nextLong(); add(i, sgn(i) * a[i]); }
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), u = nextInt();
            long v = nextLong();
            if (k == 1) { add(u, sgn(u) * (v - a[u])); a[u] = v; }
            else out.append(sgn(u) * (prefix((int) v) - prefix(u - 1))).append('\n');   // flip when l is even
        }
        System.out.print(out);
    }
}
