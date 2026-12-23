import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int n;
    static int[] adjStart, adjList, sz, bpar, queue, sv, sp, sd;
    static boolean[] removed;

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    static void readTree() throws IOException {
        int[] ea = new int[Math.max(0, n - 1)], eb = new int[Math.max(0, n - 1)], deg = new int[n + 2];
        for (int i = 0; i < n - 1; i++) { ea[i] = ni(); eb[i] = ni(); deg[ea[i]]++; deg[eb[i]]++; }
        adjStart = new int[n + 2];                           // adjacency in one array (CSR)
        for (int v = 1; v <= n; v++) adjStart[v + 1] = adjStart[v] + deg[v];
        adjList = new int[Math.max(1, 2 * (n - 1))];
        int[] fill = adjStart.clone();
        for (int i = 0; i < n - 1; i++) { adjList[fill[ea[i]]++] = eb[i]; adjList[fill[eb[i]]++] = ea[i]; }
        sz = new int[n + 1]; bpar = new int[n + 1]; queue = new int[n + 1];
        sv = new int[n + 1]; sp = new int[n + 1]; sd = new int[n + 1];
        removed = new boolean[n + 1];
    }

    // Finds the centroid of the piece that contains start (iteratively).
    static int centroidOf(int start) {
        int len = 0;
        queue[len++] = start; bpar[start] = 0;
        for (int i = 0; i < len; i++) {                      // BFS over the piece
            int v = queue[i];
            for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                int u = adjList[k];
                if (u != bpar[v] && !removed[u]) { bpar[u] = v; queue[len++] = u; }
            }
        }
        for (int i = len - 1; i >= 0; i--) {                 // subtree sizes, children first
            int v = queue[i];
            sz[v] = 1;
            for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                int u = adjList[k];
                if (u != bpar[v] && !removed[u]) sz[v] += sz[u];
            }
        }
        int c = start;
        while (true) {                                       // walk towards a part bigger than half
            int next = 0;
            for (int k = adjStart[c]; k < adjStart[c + 1]; k++) {
                int u = adjList[k];
                if (u != bpar[c] && !removed[u] && sz[u] > len / 2) next = u;
            }
            if (next == 0) return c;
            c = next;
        }
    }

    // BFS from v0 (whose parent is p0, at distance d0 from the centroid); returns how many nodes it
    // reached, with nodes in sv and their distances in sd.
    static int bfs(int v0, int p0, int d0) {
        int len = 0;
        sv[len] = v0; sp[len] = p0; sd[len++] = d0;
        for (int i = 0; i < len; i++) {
            int v = sv[i];
            for (int k = adjStart[v]; k < adjStart[v + 1]; k++) {
                int w = adjList[k];
                if (w != sp[i] && !removed[w]) { sv[len] = w; sp[len] = v; sd[len++] = sd[i] + 1; }
            }
        }
        return len;
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        int m = ni();
        readTree();
        final int LOGN = 17;
        int[][] ancC = new int[n + 1][LOGN], ancD = new int[n + 1][LOGN];   // (centroid ancestor, distance)
        int[] ancN = new int[n + 1];
        int[] pieces = new int[n + 1];
        int top = 0;
        pieces[top++] = 1;
        while (top > 0) {
            int c = centroidOf(pieces[--top]);
            int len = bfs(c, 0, 0);                          // BFS from c over its piece
            for (int i = 0; i < len; i++) { int v = sv[i]; ancC[v][ancN[v]] = c; ancD[v][ancN[v]++] = sd[i]; }
            removed[c] = true;
            for (int e = adjStart[c]; e < adjStart[c + 1]; e++) if (!removed[adjList[e]]) pieces[top++] = adjList[e];
        }
        final int INF = 1_000_000_000;
        int[] best = new int[n + 1];                         // best[c]: nearest red node to centroid c
        Arrays.fill(best, INF);
        for (int i = 0; i < ancN[1]; i++) best[ancC[1][i]] = Math.min(best[ancC[1][i]], ancD[1][i]);
        StringBuilder out = new StringBuilder();
        while (m-- > 0) {
            int t = ni(), v = ni();
            if (t == 1) {
                for (int i = 0; i < ancN[v]; i++) best[ancC[v][i]] = Math.min(best[ancC[v][i]], ancD[v][i]);
            } else {
                int r = INF;
                for (int i = 0; i < ancN[v]; i++) r = Math.min(r, best[ancC[v][i]] + ancD[v][i]);
                out.append(r).append('\n');
            }
        }
        System.out.print(out);
    }
}
