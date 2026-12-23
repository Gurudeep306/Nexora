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

    static int[] p, x;  // x: parity relative to the parent (to the root after find)

    static int find(int a) {
        int r = a, acc = 0;
        while (p[r] != r) { acc ^= x[r]; r = p[r]; }
        while (p[a] != a) {  // point the path at the root, with parities to the root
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
        int ans = m;
        for (int i = 0; i < m; i++) {
            int a = ni() - 1, b = ni();
            int w = nc() == 'e' ? 0 : 1;
            int ra = find(a), rb = find(b);
            if (ra == rb) {
                if ((x[a] ^ x[b]) != w) { ans = i; break; }
            } else {
                p[ra] = rb;
                x[ra] = x[a] ^ x[b] ^ w;
            }
        }
        System.out.println(ans);
    }
}
