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

    static int n, m;
    static int[] eu, ev, start, ind, nb, q;

    static boolean acyclic(int k) { // do the first k rules still allow an order?
        java.util.Arrays.fill(start, 0);
        java.util.Arrays.fill(ind, 0);
        for (int i = 0; i < k; i++) {
            start[eu[i] + 1]++;
            ind[ev[i]]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        for (int i = 0; i < k; i++) nb[fill[eu[i]]++] = ev[i];
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
        while (head < tail) {
            int u = q[head++];
            for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) q[tail++] = nb[j];
        }
        return tail == n;
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        m = ni();
        eu = new int[m];
        ev = new int[m];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
        }
        start = new int[n + 2];
        ind = new int[n + 1];
        nb = new int[m];
        q = new int[n];
        if (acyclic(m)) {
            System.out.println(0);
            return;
        }
        int lo = 1, hi = m;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (acyclic(mid)) lo = mid + 1; // still fine: the cycle closes later
            else hi = mid;
        }
        System.out.println(lo);
    }
}
