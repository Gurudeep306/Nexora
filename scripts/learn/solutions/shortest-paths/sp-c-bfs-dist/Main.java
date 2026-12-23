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
        int[] fill = start.clone(), nb = new int[m];
        for (int i = 0; i < m; i++) nb[fill[eu[i]]++] = ev[i]; // one-way
        int[] d = new int[n + 1], q = new int[n];
        Arrays.fill(d, -1);
        d[1] = 0;
        int head = 0, tail = 0;
        q[tail++] = 1;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = nb[k];
                if (d[v] < 0) { // first visit = fewest flights
                    d[v] = d[u] + 1;
                    q[tail++] = v;
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 1; u <= n; u++) sb.append(d[u]).append(u == n ? '\n' : ' ');
        System.out.print(sb);
    }
}
