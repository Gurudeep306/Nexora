import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] par = new int[n], cnt = new int[n + 1];
        int root = 0;
        for (int i = 0; i < n; i++) { in.nextToken(); par[i] = (int) in.nval; if (par[i] < 0) root = i; else cnt[par[i] + 1]++; }
        for (int i = 0; i < n; i++) cnt[i + 1] += cnt[i];      // children of p sit in kids[cnt[p] .. cnt[p+1])
        int[] kids = new int[n], fill = Arrays.copyOf(cnt, n + 1);
        for (int i = 0; i < n; i++) if (par[i] >= 0) kids[fill[par[i]]++] = i;
        int[] depth = new int[n], q = new int[n];               // BFS: a queue, no recursion
        int head = 0, tail = 0, best = 0;
        q[tail++] = root;
        while (head < tail) {
            int u = q[head++];
            best = Math.max(best, depth[u]);
            for (int k = cnt[u]; k < cnt[u + 1]; k++) { depth[kids[k]] = depth[u] + 1; q[tail++] = kids[k]; }
        }
        System.out.println(best);
    }
}
