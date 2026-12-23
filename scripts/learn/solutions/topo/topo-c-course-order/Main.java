import java.io.*;
import java.util.*;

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
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x = 1; x <= n; x++) if (ind[x] == 0) pq.add(x);
        StringBuilder sb = new StringBuilder();
        int done = 0;
        while (!pq.isEmpty()) {
            int u = pq.poll(); // the smallest free course goes next
            if (done++ > 0) sb.append(' ');
            sb.append(u);
            for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) pq.add(nb[j]);
        }
        System.out.println(done == n ? sb.toString() : "IMPOSSIBLE");
    }
}
