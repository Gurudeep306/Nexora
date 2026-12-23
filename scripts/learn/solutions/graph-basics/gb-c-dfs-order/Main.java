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
        for (int u = 1; u <= n; u++) Arrays.sort(nb, start[u], start[u + 1]);
        boolean[] seen = new boolean[n + 1];
        int[] st = new int[2 * m + 2]; // our own stack: no recursion limit on a long path
        int top = 0;
        st[top++] = 1;
        StringBuilder sb = new StringBuilder();
        while (top > 0) {
            int u = st[--top];
            if (seen[u]) continue; // pushed earlier by another parent, already entered
            seen[u] = true;
            if (sb.length() > 0) sb.append(' ');
            sb.append(u);
            for (int k = start[u + 1] - 1; k >= start[u]; k--) // smallest ends on top
                if (!seen[nb[k]]) st[top++] = nb[k];
        }
        System.out.println(sb);
    }
}
