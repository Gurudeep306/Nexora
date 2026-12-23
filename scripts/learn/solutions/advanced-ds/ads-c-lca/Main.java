import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b < '0' || b > '9') b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        int[][] up = new int[LOG][n + 1];
        int[] depth = new int[n + 1];
        up[0][1] = 1;                               // the root points to itself
        for (int v = 2; v <= n; v++) {
            up[0][v] = ni();
            depth[v] = depth[up[0][v]] + 1;
        }
        for (int b = 1; b < LOG; b++)
            for (int v = 1; v <= n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int u = ni(), v = ni();
            if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
            for (int k = depth[u] - depth[v], b = 0; k > 0; b++, k >>= 1)   // level the depths
                if ((k & 1) == 1) u = up[b][u];
            if (u != v) {
                for (int b = LOG - 1; b >= 0; b--)                           // biggest jumps first
                    if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
                u = up[0][u];
            }
            sb.append(u).append('\n');
        }
        System.out.print(sb);
    }
}
