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
        int n = ni(), m = ni(), E = n + m;
        int[] eu = new int[E], ev = new int[E];
        long[] key = new long[E];
        for (int i = 0; i < n; i++) { eu[i] = 0; ev[i] = i + 1; key[i] = ((long) ni() << 20) | i; }  // node 0: ground water
        for (int i = n; i < E; i++) { eu[i] = ni(); ev[i] = ni(); key[i] = ((long) ni() << 20) | i; }
        Arrays.sort(key);
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        long total = 0;
        for (long k : key) {
            int i = (int) (k & ((1 << 20) - 1));
            int a = find(eu[i]), b = find(ev[i]);
            if (a == b) continue;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            parent[b] = a;
            size[a] += size[b];
            total += k >> 20;
        }
        System.out.println(total);
    }
}
