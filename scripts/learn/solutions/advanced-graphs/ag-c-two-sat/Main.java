import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    // Tarjan, iterative: comp[v] = group number, numbered in the order groups close
    // (so an arrow between groups always goes from a higher number to a lower one).
    static int sccLabels(int n, int[] start, int[] to, int[] comp) {
        int[] disc = new int[n + 1], low = new int[n + 1], it = new int[n + 1];
        int[] st = new int[n + 1], cs = new int[n + 1];
        boolean[] on = new boolean[n + 1];
        java.util.Arrays.fill(comp, -1);
        int timer = 0, k = 0, sp = 0, cp = 0;
        for (int s = 1; s <= n; s++) {
            if (disc[s] != 0) continue;
            disc[s] = low[s] = ++timer; it[s] = start[s];
            st[sp++] = s; on[s] = true; cs[cp++] = s;
            while (cp > 0) {
                int u = cs[cp - 1];
                if (it[u] < start[u + 1]) {
                    int v = to[it[u]++];
                    if (disc[v] == 0) {
                        disc[v] = low[v] = ++timer; it[v] = start[v];
                        st[sp++] = v; on[v] = true; cs[cp++] = v;
                    } else if (on[v]) low[u] = Math.min(low[u], disc[v]);
                } else {
                    cp--;
                    if (cp > 0) low[cs[cp - 1]] = Math.min(low[cs[cp - 1]], low[u]);
                    if (low[u] == disc[u]) {
                        int x;
                        do { x = st[--sp]; on[x] = false; comp[x] = k; } while (x != u);
                        k++;
                    }
                }
            }
        }
        return k;
    }

    // Arrows u → v as a compressed list: the targets of u are to[start[u] .. start[u+1]-1].
    static int[] csrStart(int n, int[] eu) {
        int[] start = new int[n + 2];
        for (int u : eu) start[u + 1]++;
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        return start;
    }
    static int[] csrTo(int[] start, int[] eu, int[] ev) {
        int[] fill = start.clone(), to = new int[eu.length];
        for (int i = 0; i < eu.length; i++) to[fill[eu[i]]++] = ev[i];
        return to;
    }

    static int lit(int x) { return x > 0 ? 2 * x - 1 : -2 * x; }   // x -> 2x-1, not x -> 2x
    static int neg(int a) { return a % 2 == 1 ? a + 1 : a - 1; }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[2 * m], ev = new int[2 * m];
        for (int i = 0; i < m; i++) {
            int a = lit(ni()), b = lit(ni());
            eu[2 * i] = neg(a); ev[2 * i] = b;
            eu[2 * i + 1] = neg(b); ev[2 * i + 1] = a;
        }
        int[] start = csrStart(2 * n, eu), to = csrTo(start, eu, ev), comp = new int[2 * n + 1];
        sccLabels(2 * n, start, to, comp);
        for (int x = 1; x <= n; x++)
            if (comp[2 * x - 1] == comp[2 * x]) { System.out.println("NO"); return; }
        System.out.println("YES");
    }
}
