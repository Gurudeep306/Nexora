import java.io.*;
import java.util.*;

public class Main {
    static final int MAXN = 20005;
    static int[] L = new int[MAXN], R = new int[MAXN], sz = new int[MAXN], pri = new int[MAXN];
    static long[] val = new long[MAXN], sum = new long[MAXN];
    static boolean[] rev = new boolean[MAXN];
    static int nodes = 0;                                // node 0 = empty
    static Random rng = new Random(20261222);
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }
    static int newNode(long x) { ++nodes; val[nodes] = sum[nodes] = x; sz[nodes] = 1; pri[nodes] = rng.nextInt(); return nodes; }
    static void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; sum[t] = val[t] + sum[L[t]] + sum[R[t]]; }
    static void push(int t) {                            // hand the reverse flag to the children
        if (t != 0 && rev[t]) { int x = L[t]; L[t] = R[t]; R[t] = x; rev[L[t]] ^= true; rev[R[t]] ^= true; rev[t] = false; }
    }
    static int sa, sb;                                   // results of split
    static void split(int t, int k) {                    // sa: the first k elements, sb: the rest
        if (t == 0) { sa = sb = 0; return; }
        push(t);
        if (sz[L[t]] < k) { split(R[t], k - sz[L[t]] - 1); R[t] = sa; pull(t); sa = t; }
        else { split(L[t], k); L[t] = sb; pull(t); sb = t; }
    }
    static int merge(int a, int b) {                     // a's elements come first
        if (a == 0 || b == 0) return a | b;
        if (pri[a] > pri[b]) { push(a); R[a] = merge(R[a], b); pull(a); return a; }
        push(b); L[b] = merge(a, L[b]); pull(b); return b;
    }
    static void collect(int t, StringBuilder out) {      // in-order, without recursion
        int[] st = new int[nodes + 1];
        int top = 0;
        boolean first = true;
        while (t != 0 || top > 0) {
            while (t != 0) { push(t); st[top++] = t; t = L[t]; }
            t = st[--top];
            if (!first) out.append(' ');
            out.append(val[t]);
            first = false;
            t = R[t];
        }
        out.append('\n');
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), m = (int) nl(), root = 0;
        for (int i = 0; i < n; i++) root = merge(root, newNode(nl()));
        StringBuilder out = new StringBuilder();
        while (m-- > 0) {
            int t = (int) nl(), l = (int) nl(), r = (int) nl();
            split(root, l - 1);
            int a = sa;
            split(sb, r - l + 1);                        // sa = the piece l..r
            int b = sa, c = sb;
            if (t == 1) rev[b] ^= true;                  // reversing keeps the sum
            else out.append(sum[b]).append('\n');
            root = merge(merge(a, b), c);
        }
        System.out.print(out);
    }
}
