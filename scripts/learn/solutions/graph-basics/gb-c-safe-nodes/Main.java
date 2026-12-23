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
        int[] start = new int[n + 2], out = new int[n + 1];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            start[ev[i] + 1]++;
            out[eu[i]]++; // arrows of u not yet known to be safe
        }
        for (int v = 1; v <= n + 1; v++) start[v] += start[v - 1];
        int[] fill = start.clone();
        int[] rev = new int[m];
        for (int i = 0; i < m; i++) rev[fill[ev[i]]++] = eu[i]; // who points to v
        boolean[] safe = new boolean[n + 1];
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int x = 1; x <= n; x++)
            if (out[x] == 0) q[tail++] = x; // dead ends are safe
        while (head < tail) {
            int u = q[head++];
            safe[u] = true;
            for (int k = start[u]; k < start[u + 1]; k++)
                if (--out[rev[k]] == 0) q[tail++] = rev[k]; // every arrow leads to a safe node
        }
        StringBuilder sb = new StringBuilder();
        sb.append(tail).append('\n');
        boolean first = true;
        for (int x = 1; x <= n; x++)
            if (safe[x]) { if (!first) sb.append(' '); sb.append(x); first = false; }
        System.out.println(sb.toString().trim());
    }
}
