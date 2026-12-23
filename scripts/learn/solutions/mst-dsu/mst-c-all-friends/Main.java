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
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] A = new int[m], B = new int[m];
        long[] key = new long[m];
        for (int i = 0; i < m; i++) { key[i] = ((long) ni() << 20) | i; A[i] = ni(); B[i] = ni(); }
        Arrays.sort(key);
        parent = new int[n + 1];
        for (int i = 0; i <= n; i++) parent[i] = i;
        int groups = n;
        long ans = n == 1 ? 0 : -1;
        if (n > 1)
            for (long k : key) {  // replay the log in time order
                int i = (int) (k & ((1 << 20) - 1));
                int x = find(A[i]), y = find(B[i]);
                if (x == y) continue;
                parent[x] = y;
                if (--groups == 1) { ans = k >> 20; break; }
            }
        System.out.println(ans);
    }
}
