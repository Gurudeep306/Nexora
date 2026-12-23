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
        int n = ni();
        int[][] keys = new int[n][];
        for (int i = 0; i < n; i++) {
            int k = ni();
            keys[i] = new int[k]; // key v in room i: arrow i -> v
            for (int j = 0; j < k; j++) keys[i][j] = ni();
        }
        boolean[] opened = new boolean[n];
        int[] st = new int[n];
        int top = 0, count = 1;
        opened[0] = true;
        st[top++] = 0;
        while (top > 0) {
            int u = st[--top];
            for (int v : keys[u])
                if (!opened[v]) { opened[v] = true; count++; st[top++] = v; }
        }
        System.out.println(count == n ? "YES" : "NO");
    }
}
