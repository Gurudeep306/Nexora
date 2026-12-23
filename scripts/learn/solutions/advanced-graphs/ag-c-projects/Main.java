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

    // Dinic's max flow: build BFS levels from the source, then push blocking
    // flow along level-increasing arcs; repeat until the sink is unreachable.
    static int fn, arcs;
    static int[] head, nxt, to, level, it;
    static long[] cap;                 // arc i and i ^ 1 are a pair

    static void flowInit(int n, int maxArcs) {
        fn = n; arcs = 0;
        head = new int[n];
        java.util.Arrays.fill(head, -1);
        nxt = new int[2 * maxArcs]; to = new int[2 * maxArcs]; cap = new long[2 * maxArcs];
        level = new int[n]; it = new int[n];
    }

    static void addArc(int u, int v, long c, long rc) {
        to[arcs] = v; cap[arcs] = c; nxt[arcs] = head[u]; head[u] = arcs++;
        to[arcs] = u; cap[arcs] = rc; nxt[arcs] = head[v]; head[v] = arcs++;
    }

    static boolean bfs(int s, int t) {
        java.util.Arrays.fill(level, -1);
        int[] q = new int[fn];
        int qh = 0, qt = 0;
        level[s] = 0; q[qt++] = s;
        while (qh < qt) {
            int u = q[qh++];
            for (int i = head[u]; i != -1; i = nxt[i])
                if (cap[i] > 0 && level[to[i]] < 0) { level[to[i]] = level[u] + 1; q[qt++] = to[i]; }
        }
        return level[t] >= 0;
    }

    static long dfs(int u, int t, long f) {
        if (u == t) return f;
        for (; it[u] != -1; it[u] = nxt[it[u]]) {
            int i = it[u], v = to[i];
            if (cap[i] <= 0 || level[v] != level[u] + 1) continue;
            long d = dfs(v, t, Math.min(f, cap[i]));
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
        }
        return 0;
    }

    static long maxflow(int s, int t) {
        long flow = 0;
        while (bfs(s, t)) {
            System.arraycopy(head, 0, it, 0, fn);
            for (long d; (d = dfs(s, t, Long.MAX_VALUE)) > 0; ) flow += d;
        }
        return flow;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        final long INF = 1_000_000_000_000_000L;
        int src = n, snk = n + 1;
        flowInit(n + 2, n + m);
        long gain = 0;
        for (int i = 0; i < n; i++) {
            long p = ni();
            if (p > 0) { gain += p; addArc(src, i, p, 0); }   // lost if left out
            else if (p < 0) addArc(i, snk, -p, 0);            // paid if chosen
        }
        for (int i = 0; i < m; i++) { int a = ni(), b = ni(); addArc(a - 1, b - 1, INF, 0); }   // a forces b
        System.out.println(gain - maxflow(src, snk));
    }
}
