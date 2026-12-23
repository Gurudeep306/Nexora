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
            start[ev[i] + 1]++;
        }
        int s = ni();
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
            nb[fill[ev[i]]++] = eu[i];
        }
        // neighbours in increasing order
        for (int u = 1; u <= n; u++) Arrays.sort(nb, start[u], start[u + 1]);
        boolean[] seen = new boolean[n + 1];
        int[] q = new int[n];
        int head = 0, tail = 0;
        seen[s] = true;
        q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (!seen[nb[k]]) { seen[nb[k]] = true; q[tail++] = nb[k]; } // mark on push
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < tail; i++) sb.append(q[i]).append(i + 1 == tail ? '\n' : ' ');
        System.out.print(sb);
    }
}
