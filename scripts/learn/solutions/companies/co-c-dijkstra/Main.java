import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        int[] eu = new int[m], ev = new int[m], start = new int[n + 2];
        long[] ew = new long[m];
        for (int i = 0; i < m; i++) {
            in.nextToken(); eu[i] = (int) in.nval; in.nextToken(); ev[i] = (int) in.nval; in.nextToken(); ew[i] = (long) in.nval;
            start[eu[i] + 1]++; start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = Arrays.copyOf(start, n + 2), to = new int[2 * m];
        long[] cost = new long[2 * m];
        for (int i = 0; i < m; i++) {
            to[fill[eu[i]]] = ev[i]; cost[fill[eu[i]]++] = ew[i];
            to[fill[ev[i]]] = eu[i]; cost[fill[ev[i]]++] = ew[i];
        }
        long[] dist = new long[n + 1];
        Arrays.fill(dist, Long.MAX_VALUE);
        PriorityQueue<long[]> h = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        dist[1] = 0; h.add(new long[]{0, 1});
        while (!h.isEmpty()) {
            long[] top = h.poll();
            long d = top[0]; int u = (int) top[1];
            if (d > dist[u]) continue;                           // an old entry: skip
            for (int k = start[u]; k < start[u + 1]; k++)
                if (d + cost[k] < dist[to[k]]) { dist[to[k]] = d + cost[k]; h.add(new long[]{dist[to[k]], to[k]}); }
        }
        System.out.println(dist[n] == Long.MAX_VALUE ? -1 : dist[n]);
    }
}
