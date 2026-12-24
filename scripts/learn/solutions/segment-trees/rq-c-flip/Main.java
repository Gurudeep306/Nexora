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

    static int[] ones;                                // switches on in the range
    static boolean[] fl;                              // pending flip for the children

    static void apply(int v, int len) { ones[v] = len - ones[v]; fl[v] = !fl[v]; }

    static void push(int v, int l, int m, int r) {
        if (fl[v]) { apply(2 * v, m - l + 1); apply(2 * v + 1, r - m); fl[v] = false; }
    }

    static void build(int v, int l, int r, String s) {
        if (l == r) { ones[v] = s.charAt(l - 1) - '0'; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, s); build(2 * v + 1, m + 1, r, s);
        ones[v] = ones[2 * v] + ones[2 * v + 1];
    }

    static void flip(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(v, r - l + 1); return; }
        int m = (l + r) / 2;
        push(v, l, m, r);
        flip(2 * v, l, m, ql, qr); flip(2 * v + 1, m + 1, r, ql, qr);
        ones[v] = ones[2 * v] + ones[2 * v + 1];
    }

    static int count(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return ones[v];
        int m = (l + r) / 2;
        push(v, l, m, r);
        return count(2 * v, l, m, ql, qr) + count(2 * v + 1, m + 1, r, ql, qr);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        String s = next();
        ones = new int[4 * n];
        fl = new boolean[4 * n];
        build(1, 1, n, s);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), l = nextInt(), r = nextInt();
            if (k == 1) flip(1, 1, n, l, r);
            else out.append(count(1, 1, n, l, r)).append('\n');
        }
        System.out.print(out);
    }
}
