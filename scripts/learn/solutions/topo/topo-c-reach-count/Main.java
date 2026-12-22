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
        int[] ind = new int[n + 1];
        for (int i = 0; i < m; i++) ind[ev[i]]++;
        int[] order = new int[n];
        int tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) order[tail++] = x;
        for (int h = 0; h < tail; h++) {
            int u = order[h];
            for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) order[tail++] = nb[j];
        }
        int W = (n >> 6) + 1; // 64-bit words per bitset
        long[][] bits = new long[n + 1][W];
        int[] ans = new int[n + 1];
        for (int k = tail - 1; k >= 0; k--) { // everything u points to is already done
            int u = order[k];
            long[] bu = bits[u];
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                long[] bv = bits[v];
                for (int w = 0; w < W; w++) bu[w] |= bv[w];
                bu[v >> 6] |= 1L << (v & 63);
            }
            int c = 0;
            for (int w = 0; w < W; w++) c += Long.bitCount(bu[w]);
            ans[u] = c;
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 1; u <= n; u++) {
            sb.append(ans[u]);
            if (u < n) sb.append(' ');
        }
        System.out.println(sb);
    }
}
