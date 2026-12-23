import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        int[] head = new int[n + 1], nxt = new int[m], to = new int[m], indeg = new int[n + 1];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            in.nextToken(); int a = (int) in.nval;
            in.nextToken(); int b = (int) in.nval;
            to[i] = b; nxt[i] = head[a]; head[a] = i;
            indeg[b]++;
        }
        PriorityQueue<Integer> ready = new PriorityQueue<>();   // smallest ready course first
        for (int u = 1; u <= n; u++) if (indeg[u] == 0) ready.add(u);
        StringBuilder sb = new StringBuilder();
        int taken = 0;
        while (!ready.isEmpty()) {
            int u = ready.poll();
            sb.append(taken++ == 0 ? "" : " ").append(u);
            for (int e = head[u]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) ready.add(to[e]);
        }
        System.out.println(taken < n ? "-1" : sb.toString());   // short means a cycle
    }
}
