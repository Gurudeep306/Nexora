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

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        long[] len = new long[2 * m];
        Arrays.fill(head, -1);
        for (int j = 0, e = 0; j < m; j++) {
            int u = nextInt(), v = nextInt();
            long w = nextLong();
            to[e] = v; len[e] = w; nxt[e] = head[u]; head[u] = e++;
            to[e] = u; len[e] = w; nxt[e] = head[v]; head[v] = e++;
        }
        long[] best = new long[n + 1], dist = new long[n + 1];
        Arrays.fill(best, Long.MAX_VALUE);
        Arrays.fill(dist, -1);
        PriorityQueue<long[]> h = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        best[1] = 0;
        h.add(new long[]{0, 1});
        while (!h.isEmpty()) {
            long[] top = h.poll();
            int u = (int) top[1];
            if (dist[u] != -1) continue;                 // outdated entry: u is already settled
            dist[u] = top[0];
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (dist[v] == -1 && top[0] + len[e] < best[v]) {
                    best[v] = top[0] + len[e];
                    h.add(new long[]{best[v], v});
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            if (i > 1) sb.append(' ');
            sb.append(dist[i]);
        }
        System.out.println(sb);
    }
}
