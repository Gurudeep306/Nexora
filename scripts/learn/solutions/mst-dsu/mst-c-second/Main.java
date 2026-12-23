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
        int[] U = new int[m], V = new int[m], Wt = new int[m];
        long[] key = new long[m];
        for (int i = 0; i < m; i++) { U[i] = ni(); V[i] = ni(); Wt[i] = ni(); key[i] = ((long) Wt[i] << 20) | i; }
        Arrays.sort(key);
        parent = new int[n + 1];
        for (int i = 0; i <= n; i++) parent[i] = i;
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n], wt = new int[2 * n];
        Arrays.fill(head, -1);
        boolean[] inTree = new boolean[m];
        long W = 0;
        int cnt = 0;
        for (long k : key) {
            int i = (int) (k & ((1 << 20) - 1));
            int a = find(U[i]), b = find(V[i]);
            if (a == b) continue;
            parent[a] = b;
            inTree[i] = true;
            W += Wt[i];
            to[cnt] = V[i]; wt[cnt] = Wt[i]; nxt[cnt] = head[U[i]]; head[U[i]] = cnt++;
            to[cnt] = U[i]; wt[cnt] = Wt[i]; nxt[cnt] = head[V[i]]; head[V[i]] = cnt++;
        }
        // m1: largest edge on the tree path; m2: largest edge strictly smaller (-1 if none)
        int[][] m1 = new int[n + 1][], m2 = new int[n + 1][];
        int[] st = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            int[] a1 = new int[n + 1], a2 = new int[n + 1];
            boolean[] seen = new boolean[n + 1];
            Arrays.fill(a1, -1);
            Arrays.fill(a2, -1);
            seen[s] = true;
            int top = 0;
            st[top++] = s;
            while (top > 0) {
                int u = st[--top];
                for (int e = head[u]; e >= 0; e = nxt[e]) {
                    int v = to[e], w = wt[e];
                    if (seen[v]) continue;
                    seen[v] = true;
                    int x = a1[u], y = a2[u];
                    if (w > x) { a1[v] = w; a2[v] = x; }
                    else if (w < x) { a1[v] = x; a2[v] = Math.max(w, y); }
                    else { a1[v] = x; a2[v] = y; }
                    st[top++] = v;
                }
            }
            m1[s] = a1;
            m2[s] = a2;
        }
        long best = -1;
        for (int i = 0; i < m; i++) {
            if (inTree[i] || U[i] == V[i]) continue;
            int x = m1[U[i]][V[i]], y = m2[U[i]][V[i]];
            long c;
            if (Wt[i] > x) c = W - x + Wt[i];
            else if (y >= 0) c = W - y + Wt[i];
            else continue;
            if (best < 0 || c < best) best = c;
        }
        System.out.println(best);
    }
}
