import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static final int MAXN = 30005;
    static int[] L = new int[MAXN], R = new int[MAXN], key = new int[MAXN], sz = new int[MAXN], pri = new int[MAXN];
    static int nodes = 0;                                   // node 0 = empty
    static Random rng = new Random(20261222);

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }

    static int newNode(int k) { ++nodes; key[nodes] = k; pri[nodes] = rng.nextInt(); sz[nodes] = 1; return nodes; }
    static void pull(int t) { sz[t] = 1 + sz[L[t]] + sz[R[t]]; }

    static int sa, sb;                                      // results of split
    static void split(int t, int k) {                       // sa: keys < k, sb: keys >= k
        if (t == 0) { sa = sb = 0; return; }
        if (key[t] < k) { split(R[t], k); R[t] = sa; pull(t); sa = t; }
        else { split(L[t], k); L[t] = sb; pull(t); sb = t; }
    }
    static int merge(int a, int b) {                        // every key of a < every key of b
        if (a == 0 || b == 0) return a | b;
        if (pri[a] > pri[b]) { R[a] = merge(R[a], b); pull(a); return a; }
        L[b] = merge(a, L[b]); pull(b); return b;
    }
    static boolean contains(int t, int k) {
        while (t != 0) { if (key[t] == k) return true; t = k < key[t] ? L[t] : R[t]; }
        return false;
    }
    static int kth(int t, int k) {                          // k from 1
        while (true) {
            if (k <= sz[L[t]]) t = L[t];
            else if (k == sz[L[t]] + 1) return key[t];
            else { k -= sz[L[t]] + 1; t = R[t]; }
        }
    }
    static int countLess(int t, int x) {
        int c = 0;
        while (t != 0) {
            if (key[t] < x) { c += sz[L[t]] + 1; t = R[t]; }
            else t = L[t];
        }
        return c;
    }

    public static void main(String[] args) throws IOException {
        int q = ni(), root = 0;
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int t = ni(), x = ni();
            if (t == 1) {
                if (contains(root, x)) continue;
                split(root, x);
                int a = sa, b = sb;
                root = merge(merge(a, newNode(x)), b);
            } else if (t == 2) {
                split(root, x);
                int a = sa;
                split(sb, x + 1);                           // sa holds x, if it was there
                root = merge(a, sb);
            } else if (t == 3) {
                out.append(x <= sz[root] ? kth(root, x) : -1).append('\n');
            } else {
                out.append(countLess(root, x)).append('\n');
            }
        }
        System.out.print(out);
    }
}
