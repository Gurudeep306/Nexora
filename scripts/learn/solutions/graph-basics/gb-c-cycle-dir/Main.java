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
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
        }
        final int WHITE = 0, GREY = 1, BLACK = 2;
        int[] color = new int[n + 1];
        int[] nxt = start.clone(); // next arrow per node
        int[] st = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            if (color[s] != WHITE) continue;
            int top = 0;
            color[s] = GREY;
            st[top++] = s;
            while (top > 0) {
                int u = st[top - 1];
                if (nxt[u] < start[u + 1]) {
                    int v = nb[nxt[u]++];
                    if (color[v] == GREY) { System.out.println("YES"); return; } // arrow back into the path
                    if (color[v] == WHITE) { color[v] = GREY; st[top++] = v; }
                } else {
                    color[u] = BLACK; // fully explored
                    top--;
                }
            }
        }
        System.out.println("NO");
    }
}
