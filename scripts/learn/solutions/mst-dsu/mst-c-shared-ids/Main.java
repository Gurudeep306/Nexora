import java.io.*;
import java.util.*;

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
        int n = ni();
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        // pack (number, account) into one long and sort: equal numbers become neighbours
        long[] pairs = new long[5 * n];
        int cnt = 0;
        for (int p = 1; p <= n; p++) {
            int k = ni();
            for (int j = 0; j < k; j++) pairs[cnt++] = ((long) ni() << 17) | p;
        }
        Arrays.sort(pairs, 0, cnt);
        for (int i = 1; i < cnt; i++) {
            if ((pairs[i] >> 17) != (pairs[i - 1] >> 17)) continue;
            int a = find((int) (pairs[i] & 131071)), b = find((int) (pairs[i - 1] & 131071));
            if (a != b) {
                if (size[a] < size[b]) { int t = a; a = b; b = t; }
                parent[b] = a;
                size[a] += size[b];
            }
        }
        List<Integer> sizes = new ArrayList<>();
        for (int r = 1; r <= n; r++) if (find(r) == r) sizes.add(size[r]);
        sizes.sort(Collections.reverseOrder());
        StringBuilder sb = new StringBuilder();
        sb.append(sizes.size()).append('\n');
        for (int i = 0; i < sizes.size(); i++) { if (i > 0) sb.append(' '); sb.append(sizes.get(i)); }
        System.out.println(sb);
    }
}
