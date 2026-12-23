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
            start[ev[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
            nb[fill[ev[i]]++] = eu[i];
        }
        int[] col = new int[n + 1], q = new int[n];
        long total = 0;
        for (int s = 1; s <= n; s++) {
            if (col[s] != 0) continue;
            int[] side = {0, 1, 0}; // how many of this group got each colour
            int head = 0, tail = 0;
            col[s] = 1;
            q[tail++] = s;
            while (head < tail) {
                int u = q[head++];
                for (int k = start[u]; k < start[u + 1]; k++) {
                    int v = nb[k];
                    if (col[v] == 0) { col[v] = 3 - col[u]; side[col[v]]++; q[tail++] = v; }
                    else if (col[v] == col[u]) { System.out.println(-1); return; }
                }
            }
            total += Math.max(side[1], side[2]); // flip this group so its bigger side joins team 1
        }
        System.out.println(total);
    }
}
