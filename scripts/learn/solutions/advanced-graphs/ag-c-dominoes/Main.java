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
    static int[] parent = new int[7];

    static int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }

    public static void main(String[] args) throws IOException {
        int k = ni();
        int[] cnt = new int[7];
        for (int i = 0; i < 7; i++) parent[i] = i;
        for (int i = 0; i < k; i++) {
            int a = ni(), b = ni();
            cnt[a]++; cnt[b]++;
            parent[find(a)] = find(b);
        }
        int odd = 0, root = -1;
        boolean joined = true;
        for (int x = 0; x < 7; x++) {
            if (cnt[x] == 0) continue;
            odd += cnt[x] % 2;
            if (root == -1) root = find(x);
            else if (find(x) != root) joined = false;
        }
        System.out.println(joined && odd <= 2 ? "YES" : "NO");
    }
}
