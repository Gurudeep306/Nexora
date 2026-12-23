import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int n;
    static int[] par, heavy, head, pos, depth, sz, adjStart, adjList;
    static long[] val;

    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }

    // Reads values and edges, then builds the heavy-light decomposition from root 1 without recursion.
    static void readTree() throws IOException {
        val = new long[n + 1];
        for (int v = 1; v <= n; v++) val[v] = nl();
        int[] ea = new int[n - 1], eb = new int[n - 1], deg = new int[n + 2];
        for (int i = 0; i < n - 1; i++) { ea[i] = (int) nl(); eb[i] = (int) nl(); deg[ea[i]]++; deg[eb[i]]++; }
        adjStart = new int[n + 2];                          // adjacency in one array (CSR)
        for (int v = 1; v <= n; v++) adjStart[v + 1] = adjStart[v] + deg[v];
        adjList = new int[2 * (n - 1)];
        int[] fill = adjStart.clone();
        for (int i = 0; i < n - 1; i++) { adjList[fill[ea[i]]++] = eb[i]; adjList[fill[eb[i]]++] = ea[i]; }
        par = new int[n + 1]; heavy = new int[n + 1]; head = new int[n + 1];
        pos = new int[n + 1]; depth = new int[n + 1]; sz = new int[n + 1];
        int[] order = new int[n];
        int len = 0;
        order[len++] = 1; par[1] = 1;
        for (int i = 0; i < len; i++) {                     // BFS: parents before children
            int v = order[i];
            for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                int u = adjList[k];
                if (u != par[v]) { par[u] = v; depth[u] = depth[v] + 1; order[len++] = u; }
            }
        }
        Arrays.fill(sz, 1);
        for (int i = n - 1; i > 0; i--) sz[par[order[i]]] += sz[order[i]];
        for (int v = 1; v <= n; v++)                        // heavy child = biggest subtree
            for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                int u = adjList[k];
                if (u != par[v] && (heavy[v] == 0 || sz[u] > sz[heavy[v]])) heavy[v] = u;
            }
        int cur = 0, top = 0;
        int[] stack = new int[n];
        stack[top++] = 1;
        while (top > 0) {                                   // each popped node starts a chain
            int h = stack[--top];
            for (int v = h; v != 0; v = heavy[v]) {
                head[v] = h; pos[v] = cur++;
                for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                    int u = adjList[k];
                    if (u != par[v] && u != heavy[v]) stack[top++] = u;
                }
            }
        }
    }
    static int size;
    static long[] seg;                                      // iterative max segment tree over positions
    static long acc;
    static void take(int l, int r) {
        for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) acc = Math.max(acc, seg[l++]);
            if ((r & 1) == 1) acc = Math.max(acc, seg[--r]);
        }
    }

    public static void main(String[] args) throws IOException {
        n = (int) nl();
        int q = (int) nl();
        readTree();
        size = 1;
        while (size < n) size *= 2;
        seg = new long[2 * size];
        Arrays.fill(seg, -1);
        for (int v = 1; v <= n; v++) seg[size + pos[v]] = val[v];
        for (int i = size - 1; i > 0; i--) seg[i] = Math.max(seg[2 * i], seg[2 * i + 1]);
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int t = (int) nl(), a = (int) nl();
            long b = nl();
            if (t == 1) {
                int i = size + pos[a];
                for (seg[i] = b, i >>= 1; i > 0; i >>= 1) seg[i] = Math.max(seg[2 * i], seg[2 * i + 1]);
                continue;
            }
            acc = -1;
        // the O(log n) position ranges of the path u-v
        int u = a, v = (int) b;
        while (head[u] != head[v]) {
            if (depth[head[u]] < depth[head[v]]) { int t2 = u; u = v; v = t2; }
            take(pos[head[u]], pos[u]);
            u = par[head[u]];
        }
        if (depth[u] > depth[v]) { int t2 = u; u = v; v = t2; }
        take(pos[u], pos[v]);
            out.append(acc).append('\n');
        }
        System.out.print(out);
    }
}
