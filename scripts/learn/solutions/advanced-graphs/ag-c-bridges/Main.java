import java.io.*;
import java.util.*;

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

    // Undirected low-links, iterative (a recursive DFS can be 10^5 calls deep).
    // Fills bridge[i] for every road i, cut[v] for every town, sub[v] = towns in v's DFS subtree,
    // and pe[v] = the road to v's DFS parent (-1 at a root).
    static boolean[] bridge, cut;
    static int[] sub, pe;

    static void lowLinks(int n, int[] eu, int[] ev) {
        int m = eu.length;
        int[] start = new int[n + 2], nb = new int[2 * m], id = new int[2 * m];
        for (int i = 0; i < m; i++) { start[eu[i] + 1]++; start[ev[i] + 1]++; }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]] = ev[i]; id[fill[eu[i]]++] = i;
            nb[fill[ev[i]]] = eu[i]; id[fill[ev[i]]++] = i;
        }
        int[] tin = new int[n + 1], low = new int[n + 1], it = new int[n + 1], kids = new int[n + 1], cs = new int[n + 1];
        bridge = new boolean[m]; cut = new boolean[n + 1]; sub = new int[n + 1]; pe = new int[n + 1];
        java.util.Arrays.fill(sub, 1);
        java.util.Arrays.fill(pe, -1);
        int timer = 0;
        for (int s = 1; s <= n; s++) {
            if (tin[s] != 0) continue;
            int cp = 0;
            tin[s] = low[s] = ++timer; it[s] = start[s]; cs[cp++] = s;
            while (cp > 0) {
                int u = cs[cp - 1];
                if (it[u] < start[u + 1]) {
                    int v = nb[it[u]], i = id[it[u]++];
                    if (i == pe[u]) continue;                   // the road we came in on
                    if (tin[v] != 0) low[u] = Math.min(low[u], tin[v]);   // back edge
                    else { tin[v] = low[v] = ++timer; it[v] = start[v]; pe[v] = i; cs[cp++] = v; }
                } else {
                    cp--;
                    if (cp == 0) break;
                    int p = cs[cp - 1];
                    low[p] = Math.min(low[p], low[u]); sub[p] += sub[u]; kids[p]++;
                    if (low[u] > tin[p]) bridge[pe[u]] = true;
                    if (low[u] >= tin[p] && pe[p] != -1) cut[p] = true;
                }
            }
            if (kids[s] >= 2) cut[s] = true;
        }
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); }
        lowLinks(n, eu, ev);
        List<long[]> out = new ArrayList<>();
        for (int i = 0; i < m; i++) if (bridge[i]) out.add(new long[]{Math.min(eu[i], ev[i]), Math.max(eu[i], ev[i])});
        out.sort((x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(x[1], y[1]));
        StringBuilder sb = new StringBuilder().append(out.size()).append('\n');
        for (long[] p : out) sb.append(p[0]).append(' ').append(p[1]).append('\n');
        System.out.print(sb);
    }
}
