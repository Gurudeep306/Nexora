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
        int a = ni(), b = ni();
        boolean[] seen = new boolean[n + 1];
        int[] st = new int[n + 1];
        int top = 0;
        seen[a] = true;
        st[top++] = a;
        while (top > 0) {
            int u = st[--top];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (!seen[nb[k]]) { seen[nb[k]] = true; st[top++] = nb[k]; }
        }
        System.out.println(seen[b] ? "YES" : "NO");
    }
}
