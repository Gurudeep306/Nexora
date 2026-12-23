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
        boolean[] win = new boolean[n + 1];
        for (int k = n - 1; k >= 0; k--) { // every move from u is already settled
            int u = order[k];
            for (int j = start[u]; j < start[u + 1]; j++) if (!win[nb[j]]) { win[u] = true; break; }
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 1; u <= n; u++) sb.append(win[u] ? 'W' : 'L');
        System.out.println(sb);
    }
}
