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
        int[] nxt = new int[n + 1];
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            if (nxt[u] == 0 || v < nxt[u]) nxt[u] = v; // keep the smallest way out of u
        }
        int u = ni(), steps = 0;
        while (nxt[u] != 0) { // no cycle, so this stops within n - 1 steps
            u = nxt[u];
            steps++;
        }
        System.out.println(u + " " + steps);
    }
}
