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
    static int[] parent, size;

    static int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];  // path halving
            x = parent[x];
        }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int k = ni(), a = ni(), b = ni();
            int ra = find(a), rb = find(b);
            if (k == 1) {
                if (ra != rb) {
                    if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
                    parent[rb] = ra;
                    size[ra] += size[rb];
                }
            } else {
                sb.append(ra == rb ? "YES\n" : "NO\n");
            }
        }
        System.out.print(sb);
    }
}
