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
    static long[] B1, B2;                             // B1: d[j], B2: d[j] * j

    static void upd(long[] b, int i, long v) { for (; i <= n + 1; i += i & -i) b[i] += v; }

    static long pre(long[] b, int i) { long s = 0; for (; i > 0; i -= i & -i) s += b[i]; return s; }

    static void rangeAdd(int l, int r, long x) {
        upd(B1, l, x); upd(B1, r + 1, -x);
        upd(B2, l, x * l); upd(B2, r + 1, -x * (r + 1));
    }

    static long S(int i) { return (i + 1) * pre(B1, i) - pre(B2, i); }   // a[1] + ... + a[i]

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        B1 = new long[n + 2];
        B2 = new long[n + 2];
        for (int i = 1; i <= n; i++) rangeAdd(i, i, nextLong());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), l = nextInt(), r = nextInt();
            if (t == 1) rangeAdd(l, r, nextLong());
            else out.append(S(r) - S(l - 1)).append('\n');
        }
        System.out.print(out);
    }
}
