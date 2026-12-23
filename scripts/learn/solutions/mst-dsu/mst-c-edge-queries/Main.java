import java.io.*;
import java.util.*;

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
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        long[] key = new long[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); key[i] = ((long) ni() << 20) | i; }
        Arrays.sort(key);
        parent = new int[n + 1];
        for (int i = 0; i <= n; i++) parent[i] = i;
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n], wt = new int[2 * n];
        Arrays.fill(head, -1);
        long W = 0;
        int cnt = 0;
        for (long k : key) {
            int i = (int) (k & ((1 << 20) - 1));
            int a = find(eu[i]), b = find(ev[i]);
            if (a == b) continue;
            parent[a] = b;
            int w = (int) (k >> 20);
            W += w;
            to[cnt] = ev[i]; wt[cnt] = w; nxt[cnt] = head[eu[i]]; head[eu[i]] = cnt++;
            to[cnt] = eu[i]; wt[cnt] = w; nxt[cnt] = head[ev[i]]; head[ev[i]] = cnt++;
        }
        int[][] mx = new int[n + 1][];
        int[] st = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            int[] row = new int[n + 1];
            Arrays.fill(row, -1);
            row[s] = 0;
            int top = 0;
            st[top++] = s;
            while (top > 0) {
                int u = st[--top];
                for (int e = head[u]; e >= 0; e = nxt[e])
                    if (row[to[e]] < 0) { row[to[e]] = Math.max(row[u], wt[e]); st[top++] = to[e]; }
            }
            mx[s] = row;
        }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = ni(), b = ni(), w = ni();
            int big = mx[a][b];  // largest edge on the loop the new road would close
            sb.append(w < big ? W - big + w : W).append('\n');
        }
        System.out.print(sb);
    }
}
