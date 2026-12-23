import java.io.*;

public class Main {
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
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String[] first = in.readLine().trim().split("\\s+");
        int r = Integer.parseInt(first[0]), c = Integer.parseInt(first[1]);
        String[] g = new String[r];
        for (int i = 0; i < r; i++) g[i] = in.readLine().trim();
        final long INF = 1_000_000_000L;
        flowInit(2 * r * c, 5 * r * c);   // square v: in = 2v, out = 2v + 1
        int src = 0, snk = 0;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                char ch = g[i].charAt(j);
                if (ch == '#') continue;
                int v = i * c + j;
                if (ch == 'S') src = 2 * v + 1;
                if (ch == 'E') snk = 2 * v;
                addArc(2 * v, 2 * v + 1, ch == '.' ? 1 : INF, 0);
                for (int d = 0; d < 4; d++) {
                    int ii = i + dr[d], jj = j + dc[d];
                    if (ii < 0 || ii >= r || jj < 0 || jj >= c || g[ii].charAt(jj) == '#') continue;
                    if (ch == 'S' && g[ii].charAt(jj) == 'E') { System.out.println(-1); return; }
                    addArc(2 * v + 1, 2 * (ii * c + jj), INF, 0);
                }
            }
        System.out.println(maxflow(src, snk));
    }
}
