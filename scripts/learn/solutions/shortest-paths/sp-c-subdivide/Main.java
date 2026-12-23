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
        // unit edges after cutting every road into pieces of length 1
        int[] a = new int[3 * m], b = new int[3 * m];
        int cnt = 0, towns = n;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), w = ni();
            int prev = u;
            for (int k = 1; k < w; k++) { // w - 1 new towns in the middle
                int x = ++towns;
                a[cnt] = prev; b[cnt++] = x;
                prev = x;
            }
            a[cnt] = prev; b[cnt++] = v;
        }
        int[] start = new int[towns + 2];
        for (int i = 0; i < cnt; i++) { start[a[i] + 1]++; start[b[i] + 1]++; }
        for (int u = 1; u <= towns + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone(), nb = new int[2 * cnt];
        for (int i = 0; i < cnt; i++) { nb[fill[a[i]]++] = b[i]; nb[fill[b[i]]++] = a[i]; }
        int[] d = new int[towns + 1], q = new int[towns + 1];
        Arrays.fill(d, -1);
        d[1] = 0;
        int head = 0, tail = 0;
        q[tail++] = 1;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = nb[k];
                if (d[v] < 0) { d[v] = d[u] + 1; q[tail++] = v; }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 1; u <= n; u++) sb.append(d[u]).append(u == n ? '\n' : ' ');
        System.out.print(sb);
    }
}
