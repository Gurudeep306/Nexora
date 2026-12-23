import java.io.*;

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
        parent = new int[n + 1];
        for (int i = 0; i <= n; i++) parent[i] = i;
        int[] deg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            deg[u]++; deg[v]++;
            parent[find(u)] = find(v);
        }
        int root = -1, odd = 0;
        for (int v = 1; v <= n; v++) {
            if (deg[v] == 0) continue;
            odd += deg[v] % 2;
            if (root == -1) root = find(v);
            else if (find(v) != root) { System.out.println("none"); return; }
        }
        System.out.println(odd == 0 ? "circuit" : odd == 2 ? "path" : "none");
    }
}
