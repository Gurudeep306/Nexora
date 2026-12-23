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
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        long[] key = new long[m];  // weight * 2^20 + index, so one sort orders by weight
        for (int i = 0; i < m; i++) {
            eu[i] = ni(); ev[i] = ni();
            key[i] = ((long) ni() << 20) | i;
        }
        Arrays.sort(key);
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        long total = 0;
        int taken = 0;
        for (long k : key) {
            int i = (int) (k & ((1 << 20) - 1));
            int a = find(eu[i]), b = find(ev[i]);
            if (a == b) continue;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            parent[b] = a;
            size[a] += size[b];
            total += k >> 20;
            taken++;
        }
        System.out.println(taken == n - 1 ? total : -1);
    }
}
