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

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            start[eu[i] + 1]++;
            start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
            nb[fill[ev[i]]++] = eu[i];
        }
        int[] tin = new int[n + 1], tout = new int[n + 1], parent = new int[n + 1];
        int[] nxt = start.clone(); // progress through each list
        int[] st = new int[n + 1];
        int top = 0, timer = 1;
        tin[1] = 1;
        st[top++] = 1;
        while (top > 0) {
            int u = st[top - 1];
            if (nxt[u] < start[u + 1]) {
                int v = nb[nxt[u]++];
                if (v != parent[u]) { parent[v] = u; tin[v] = ++timer; st[top++] = v; } // enter v
            } else {
                tout[u] = ++timer; // leave u: its whole subtree is done
                top--;
            }
        }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = ni(), b = ni();
            sb.append(tin[a] <= tin[b] && tout[b] <= tout[a] ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}
