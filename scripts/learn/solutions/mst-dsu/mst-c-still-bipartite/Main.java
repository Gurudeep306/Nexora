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
    static int[] p, x;  // x: colour relative to the parent (to the root after find)

    static int find(int a) {
        int r = a, acc = 0;
        while (p[r] != r) { acc ^= x[r]; r = p[r]; }
        while (p[a] != a) {
            int nxt = p[a], old = x[a];
            x[a] = acc; p[a] = r;
            acc ^= old;
            a = nxt;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        p = new int[n + 1];
        x = new int[n + 1];
        for (int i = 0; i <= n; i++) p[i] = i;
        char[] out = new char[m];
        boolean ok = true;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            if (ok) {
                int ru = find(u), rv = find(v);
                if (ru == rv) {
                    if (x[u] == x[v]) ok = false;  // an odd cycle: no split from now on
                } else {
                    p[ru] = rv;
                    x[ru] = x[u] ^ x[v] ^ 1;
                }
            }
            out[i] = ok ? '1' : '0';
        }
        System.out.println(new String(out));
    }
}
