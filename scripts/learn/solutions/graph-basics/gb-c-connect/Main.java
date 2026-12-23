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
        boolean[] seen = new boolean[n + 1];
        int[] q = new int[n], reps = new int[n];
        int k = 0;
        for (int s = 1; s <= n; s++) {
            if (seen[s]) continue;
            reps[k++] = s; // first city found in its component = its smallest
            int head = 0, tail = 0;
            seen[s] = true;
            q[tail++] = s;
            while (head < tail) {
                int u = q[head++];
                for (int j = start[u]; j < start[u + 1]; j++)
                    if (!seen[nb[j]]) { seen[nb[j]] = true; q[tail++] = nb[j]; }
            }
        }
        StringBuilder sb = new StringBuilder();
        sb.append(k - 1).append('\n');
        for (int i = 0; i + 1 < k; i++) sb.append(reps[i]).append(' ').append(reps[i + 1]).append('\n');
        System.out.print(sb);
    }
}
