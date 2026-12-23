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
    static int[] parent, size;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m], order = new int[m], ans = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); }
        for (int i = 0; i < m; i++) order[i] = ni() - 1;
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        int groups = n;
        for (int k = m - 1; k >= 0; k--) {  // play the closures backwards
            ans[k] = groups;  // state after roads order[0..k] have closed
            int a = find(eu[order[k]]), b = find(ev[order[k]]);
            if (a == b) continue;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            parent[b] = a;
            size[a] += size[b];
            groups--;
        }
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < m; k++) {
            if (k > 0) sb.append(' ');
            sb.append(ans[k]);
        }
        System.out.println(sb);
    }
}
