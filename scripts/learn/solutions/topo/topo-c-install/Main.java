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
        int t = ni();
        int[] ind = new int[n + 1], rstart = new int[n + 2];
        for (int i = 0; i < m; i++) {
            ind[ev[i]]++;
            rstart[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) rstart[u] += rstart[u - 1];
        int[] rfill = rstart.clone(), rnb = new int[m];
        for (int i = 0; i < m; i++) rnb[rfill[ev[i]]++] = eu[i];
        boolean[] need = new boolean[n + 1];
        need[t] = true;
        int[] st = new int[n];
        int sp = 0;
        st[sp++] = t;
        while (sp > 0) { // walk arrows backwards: everything t depends on
            int u = st[--sp];
            for (int j = rstart[u]; j < rstart[u + 1]; j++) {
                int v = rnb[j];
                if (!need[v]) { need[v] = true; st[sp++] = v; }
            }
        }
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x = 1; x <= n; x++) if (need[x] && ind[x] == 0) pq.add(x);
        StringBuilder sb = new StringBuilder();
        int cnt = 0;
        while (!pq.isEmpty()) {
            int u = pq.poll();
            if (cnt++ > 0) sb.append(' ');
            sb.append(u);
            for (int j = start[u]; j < start[u + 1]; j++) {
                int v = nb[j];
                if (need[v] && --ind[v] == 0) pq.add(v); // only needed packages
            }
        }
        System.out.println(cnt + "\n" + sb);
    }
}
