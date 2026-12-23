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
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) order[tail++] = x;
        while (head < tail) {
            int u = order[head++];
            for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) order[tail++] = nb[j];
        }
        int[] best = new int[n + 1]; // most flights from u to n; -1: n can't be reached
        java.util.Arrays.fill(best, -1);
        best[n] = 0;
        for (int k = tail - 1; k >= 0; k--) {
            int u = order[k];
            if (u == n) continue;
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                if (best[v] >= 0) best[u] = Math.max(best[u], best[v] + 1);
            }
        }
        if (best[1] < 0) {
            System.out.println("IMPOSSIBLE");
            return;
        }
        StringBuilder sb = new StringBuilder("1");
        int u = 1, cnt = 1;
        while (u != n) { // the smallest next city that keeps the route longest
            int pick = Integer.MAX_VALUE;
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                if (best[v] == best[u] - 1) pick = Math.min(pick, v);
            }
            u = pick;
            sb.append(' ').append(u);
            cnt++;
        }
        System.out.println(cnt + "\n" + sb);
    }
}
