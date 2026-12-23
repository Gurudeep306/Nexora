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
        long[] key = new long[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); key[i] = ((long) ni() << 20) | i; }
        Arrays.sort(key);
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        long total = 0;
        boolean unique = true;
        for (int i = 0, j; i < m; i = j) {
            long w = key[i] >> 20;
            for (j = i; j < m && (key[j] >> 20) == w; j++) {}
            int cand = 0, used = 0;
            for (int k = i; k < j; k++) {  // count before any union
                int e = (int) (key[k] & ((1 << 20) - 1));
                if (find(eu[e]) != find(ev[e])) cand++;
            }
            for (int k = i; k < j; k++) {
                int e = (int) (key[k] & ((1 << 20) - 1));
                int a = find(eu[e]), b = find(ev[e]);
                if (a == b) continue;
                if (size[a] < size[b]) { int t = a; a = b; b = t; }
                parent[b] = a;
                size[a] += size[b];
                used++;
                total += w;
            }
            if (cand > used) unique = false;
        }
        System.out.println(total + "\n" + (unique ? "UNIQUE" : "NOT UNIQUE"));
    }
}
