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
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
            nb[fill[ev[i]]++] = eu[i];
        }
        // distances measured FROM n, so every step can check "is this one closer?"
        int[] d = new int[n + 1];
        Arrays.fill(d, -1);
        int[] q = new int[n];
        int head = 0, tail = 0;
        d[n] = 0;
        q[tail++] = n;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (d[nb[k]] == -1) { d[nb[k]] = d[u] + 1; q[tail++] = nb[k]; }
        }
        if (d[1] == -1) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        sb.append(d[1]).append('\n').append(1);
        int u = 1;
        while (u != n) {
            int best = Integer.MAX_VALUE;
            for (int k = start[u]; k < start[u + 1]; k++)
                if (d[nb[k]] == d[u] - 1 && nb[k] < best) best = nb[k]; // smallest step that stays shortest
            u = best;
            sb.append(' ').append(u);
        }
        System.out.println(sb);
    }
}
