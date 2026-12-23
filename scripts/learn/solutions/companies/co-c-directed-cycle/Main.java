import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        int[] eu = new int[m], ev = new int[m], start = new int[n + 2], indeg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            in.nextToken(); eu[i] = (int) in.nval; in.nextToken(); ev[i] = (int) in.nval;
            start[eu[i] + 1]++; indeg[ev[i]]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];   // out-neighbours of u: adj[start[u] .. start[u+1])
        int[] fill = Arrays.copyOf(start, n + 2), adj = new int[m];
        for (int i = 0; i < m; i++) adj[fill[eu[i]]++] = ev[i];
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int u = 1; u <= n; u++) if (indeg[u] == 0) q[tail++] = u;   // free to go first
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) if (--indeg[adj[k]] == 0) q[tail++] = adj[k];
        }
        System.out.println(tail < n ? "YES" : "NO");                     // stuck tasks mean a cycle
    }
}
