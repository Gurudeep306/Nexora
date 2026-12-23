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
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        parent = new int[n + 1];
        size = new int[n + 1];
        long[] money = new long[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        for (int i = 1; i <= n; i++) money[i] = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int k = ni(), a = ni();
            if (k == 1) {
                int ra = find(a), rb = find(ni());
                if (ra != rb) {
                    if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
                    parent[rb] = ra;
                    size[ra] += size[rb];
                    money[ra] += money[rb];
                }
            } else if (k == 2) {
                sb.append(money[find(a)]).append('\n');
            } else {
                money[find(a)] += ni();
            }
        }
        System.out.print(sb);
    }
}
