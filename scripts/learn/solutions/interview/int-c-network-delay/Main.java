import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        in.nextToken(); int s = (int) in.nval;
        int[] head = new int[n + 1], next = new int[m], to = new int[m];
        long[] wt = new long[m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            in.nextToken(); int a = (int) in.nval;
            in.nextToken(); to[i] = (int) in.nval;
            in.nextToken(); wt[i] = (long) in.nval;
            next[i] = head[a]; head[a] = i;
        }
        long[] dist = new long[n + 1];
        Arrays.fill(dist, -1);
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        pq.add(new long[]{0, s});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (dist[u] >= 0) continue;                 // already settled more cheaply
            dist[u] = top[0];                           // closest unsettled: final
            for (int e = head[u]; e >= 0; e = next[e])
                if (dist[to[e]] < 0) pq.add(new long[]{top[0] + wt[e], to[e]});
        }
        long ans = 0;
        for (int v = 1; v <= n; v++) {
            if (dist[v] < 0) { System.out.println(-1); return; }   // never receives it
            ans = Math.max(ans, dist[v]);
        }
        System.out.println(ans);                        // the last server to receive it
    }
}
