import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int m = (int) in.nval;
        int[] eu = new int[m], ev = new int[m], start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            in.nextToken(); eu[i] = (int) in.nval; in.nextToken(); ev[i] = (int) in.nval;
            start[eu[i] + 1]++; start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];   // neighbours of u: adj[start[u] .. start[u+1])
        int[] fill = Arrays.copyOf(start, n + 2), adj = new int[2 * m];
        for (int i = 0; i < m; i++) { adj[fill[eu[i]]++] = ev[i]; adj[fill[ev[i]]++] = eu[i]; }
        int[] col = new int[n + 1], q = new int[n];
        Arrays.fill(col, -1);
        for (int s = 1; s <= n; s++) {
            if (col[s] >= 0) continue;                               // every part of the graph
            int head = 0, tail = 0;
            col[s] = 0; q[tail++] = s;
            while (head < tail) {
                int u = q[head++];
                for (int k = start[u]; k < start[u + 1]; k++) {
                    int w = adj[k];
                    if (col[w] < 0) { col[w] = col[u] ^ 1; q[tail++] = w; }          // the other team
                    else if (col[w] == col[u]) { System.out.println("NO"); return; } // a clash
                }
            }
        }
        System.out.println("YES");
    }
}
