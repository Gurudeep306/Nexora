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
    // the first letter of the next word; the rest of the word is skipped
    static int nc() throws IOException {
        int r = in.read();
        while (r <= ' ') r = in.read();
        int first = r;
        while (r > ' ') r = in.read();
        return first;
    }

    static int[] p;
    static long[] off;  // weight[v] − weight[parent] (− weight[root] after find)

    static int find(int a) {
        int r = a;
        long acc = 0;
        while (p[r] != r) { acc += off[r]; r = p[r]; }
        while (p[a] != a) {
            int nxt = p[a];
            long old = off[a];
            off[a] = acc; p[a] = r;
            acc -= old;
            a = nxt;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        p = new int[n + 1];
        off = new long[n + 1];
        for (int i = 0; i <= n; i++) p[i] = i;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int op = nc(), a = ni(), b = ni();
            if (op == '!') {
                long w = ni();
                int ra = find(a), rb = find(b);
                if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }  // weight[b] − weight[a] = w
            } else {
                if (find(a) == find(b)) sb.append(off[b] - off[a]);
                else sb.append("UNKNOWN");
                sb.append('\n');
            }
        }
        System.out.print(sb);
    }
}
