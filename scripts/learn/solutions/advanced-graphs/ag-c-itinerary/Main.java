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
        long[] key = new long[m];
        int[] outd = new int[n + 1], ind = new int[n + 1];
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            outd[u]++; ind[v]++;
            key[i] = (long) u * (n + 1) + v;
        }
        Arrays.sort(key);                               // each stop's tickets, smallest first
        int start = -1, plus = 0, minus = 0;
        for (int v = 1; v <= n; v++) {
            int d = outd[v] - ind[v];
            if (d == 1) { plus++; start = v; }
            else if (d == -1) minus++;
            else if (d != 0) { System.out.println("IMPOSSIBLE"); return; }
        }
        if (plus > 1 || plus != minus) { System.out.println("IMPOSSIBLE"); return; }
        if (start == -1) start = (int) (key[0] / (n + 1));   // the smallest stop with a ticket
        int[] first = new int[n + 2];
        for (long k : key) first[(int) (k / (n + 1)) + 1]++;
        for (int v = 1; v <= n + 1; v++) first[v] += first[v - 1];
        int[] ptr = first.clone(), st = new int[m + 1], path = new int[m + 1];
        int top = 0, len = 0;
        st[top++] = start;
        while (top > 0) {
            int u = st[top - 1];
            if (ptr[u] < first[u + 1]) st[top++] = (int) (key[ptr[u]++] % (n + 1));
            else { path[len++] = u; top--; }
        }
        if (len != m + 1) { System.out.println("IMPOSSIBLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = m; i >= 0; i--) sb.append(path[i]).append(i > 0 ? ' ' : '\n');
        System.out.print(sb);
    }
}
