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
    static long[] fw;                                 // Fenwick tree, 1-based

    static void add(int i, long d) { for (; i <= n; i += i & -i) fw[i] += d; }

    static long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        fw = new long[n + 1];
        for (int i = 1; i <= n; i++) add(i, nextLong());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), u = nextInt();
            long v = nextLong();
            if (t == 1) add(u, v);
            else out.append(prefix((int) v) - prefix(u - 1)).append('\n');
        }
        System.out.print(out);
    }
}
