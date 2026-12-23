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

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] coin = new long[n + 1];
        for (int v = 1; v <= n; v++) coin[v] = ni();
        int[] eu = new int[m], ev = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); }
        int[] start = csrStart(n, eu), to = csrTo(start, eu, ev), comp = new int[n + 1];
        int k = sccLabels(n, start, to, comp);
        long[] total = new long[k], best = new long[k];
        // nodes grouped by component
        int[] cs = new int[k + 1], byComp = new int[n];
        for (int v = 1; v <= n; v++) { total[comp[v]] += coin[v]; cs[comp[v] + 1]++; }
        for (int c = 0; c < k; c++) cs[c + 1] += cs[c];
        int[] fill = cs.clone();
        for (int v = 1; v <= n; v++) byComp[fill[comp[v]]++] = v;
        long ans = 0;
        for (int c = 0; c < k; c++) {
            long more = 0;
            for (int j = cs[c]; j < cs[c + 1]; j++) {
                int u = byComp[j];
                for (int e = start[u]; e < start[u + 1]; e++)
                    if (comp[to[e]] != c) more = Math.max(more, best[comp[to[e]]]);
            }
            best[c] = total[c] + more;
            ans = Math.max(ans, best[c]);
        }
        System.out.println(ans);
    }
}
