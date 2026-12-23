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
    static int n, m;
    static int[] U, V, Wt, order, parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    // the best cost with edge `skip` left out and edge `force` taken first; -1 if not connected
    static long kruskal(int skip, int force) {
        for (int i = 0; i <= n; i++) parent[i] = i;
        long total = 0;
        int taken = 0;
        if (force >= 0) { parent[find(U[force])] = find(V[force]); total = Wt[force]; taken = 1; }
        for (int i : order) {
            if (i == skip || i == force) continue;
            int a = find(U[i]), b = find(V[i]);
            if (a == b) continue;
            parent[a] = b;
            total += Wt[i];
            taken++;
        }
        return taken == n - 1 ? total : -1;
    }

    public static void main(String[] args) throws IOException {
        n = ni(); m = ni();
        U = new int[m]; V = new int[m]; Wt = new int[m]; parent = new int[n + 1];
        long[] key = new long[m];
        for (int i = 0; i < m; i++) { U[i] = ni(); V[i] = ni(); Wt[i] = ni(); key[i] = ((long) Wt[i] << 20) | i; }
        Arrays.sort(key);
        order = new int[m];
        for (int i = 0; i < m; i++) order[i] = (int) (key[i] & ((1 << 20) - 1));
        long best = kruskal(-1, -1);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            if (U[i] == V[i]) { sb.append('N'); continue; }
            long without = kruskal(i, -1);
            if (without < 0 || without > best) sb.append('C');
            else if (kruskal(-1, i) == best) sb.append('P');
            else sb.append('N');
        }
        System.out.println(sb);
    }
}
