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
        int[] eu = new int[m], ev = new int[m], ew = new int[m];
        int[] start = new int[n + 2], ind = new int[n + 1];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            ew[i] = ni();
            start[eu[i] + 1]++;
            ind[ev[i]]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[m];
        long[] wt = new long[m];
        for (int i = 0; i < m; i++) {
            int j = fill[eu[i]]++;
            nb[j] = ev[i];
            wt[j] = ew[i];
        }
        int a = ni(), b = ni();
        final long NONE = Long.MIN_VALUE; // not reachable from a
        long[] best = new long[n + 1];
        java.util.Arrays.fill(best, NONE);
        best[a] = 0;
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
        while (head < tail) {
            int u = q[head++];
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                if (best[u] != NONE && best[u] + wt[j] > best[v]) best[v] = best[u] + wt[j];
                if (--ind[v] == 0) q[tail++] = v;
            }
        }
        System.out.println(best[b] == NONE ? "UNREACHABLE" : String.valueOf(best[b]));
    }
}
