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

    static long[] sm, sv, ad;                         // sum; pending set value; pending add
    static boolean[] has;                             // is a set pending?

    static void setAll(int v, int len, long x) { sm[v] = x * len; has[v] = true; sv[v] = x; ad[v] = 0; }

    static void addAll(int v, int len, long x) {
        sm[v] += x * len;
        if (has[v]) sv[v] += x; else ad[v] += x;      // fold an add into a pending set
    }

    static void push(int v, int l, int m, int r) {
        if (has[v]) { setAll(2 * v, m - l + 1, sv[v]); setAll(2 * v + 1, r - m, sv[v]); has[v] = false; }
        if (ad[v] != 0) { addAll(2 * v, m - l + 1, ad[v]); addAll(2 * v + 1, r - m, ad[v]); ad[v] = 0; }
    }

    static void build(int v, int l, int r, long[] a) {
        if (l == r) { sm[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        sm[v] = sm[2 * v] + sm[2 * v + 1];
    }

    static void update(int v, int l, int r, int ql, int qr, int kind, long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { if (kind == 1) addAll(v, r - l + 1, x); else setAll(v, r - l + 1, x); return; }
        int m = (l + r) / 2;
        push(v, l, m, r);
        update(2 * v, l, m, ql, qr, kind, x); update(2 * v + 1, m + 1, r, ql, qr, kind, x);
        sm[v] = sm[2 * v] + sm[2 * v + 1];
    }

    static long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return sm[v];
        int m = (l + r) / 2;
        push(v, l, m, r);
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] a = new long[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextLong();
        sm = new long[4 * n]; sv = new long[4 * n]; ad = new long[4 * n]; has = new boolean[4 * n];
        build(1, 1, n, a);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), l = nextInt(), r = nextInt();
            if (k == 3) out.append(query(1, 1, n, l, r)).append('\n');
            else update(1, 1, n, l, r, k, nextLong());
        }
        System.out.print(out);
    }
}
