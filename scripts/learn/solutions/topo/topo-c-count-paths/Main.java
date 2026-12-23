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
        final long MOD = 1000000007L;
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
        long[] ways = new long[n + 1];
        ways[1] = 1;
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x; // every source
        while (head < tail) {
            int u = q[head++];
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                ways[v] = (ways[v] + ways[u]) % MOD; // routes to v through u -> v
                if (--ind[v] == 0) q[tail++] = v;
            }
        }
        System.out.println(ways[n]);
    }
}
