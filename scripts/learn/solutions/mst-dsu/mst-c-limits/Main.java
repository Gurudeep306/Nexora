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
        int[] eu = new int[m], ev = new int[m];
        long[] ek = new long[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); ek[i] = ((long) ni() << 20) | i; }
        Arrays.sort(ek);
        int q = ni();
        int[] A = new int[q], B = new int[q];
        long[] qk = new long[q];
        for (int i = 0; i < q; i++) { A[i] = ni(); B[i] = ni(); qk[i] = ((long) ni() << 20) | i; }
        Arrays.sort(qk);
        parent = new int[n + 1];
        for (int i = 0; i <= n; i++) parent[i] = i;
        char[] ans = new char[q];
        Arrays.fill(ans, '0');
        int j = 0;
        for (long k : qk) {  // smallest limit first
            long L = k >> 20;
            int i = (int) (k & ((1 << 20) - 1));
            while (j < m && (ek[j] >> 20) < L) {  // add every road lighter than L
                int e = (int) (ek[j] & ((1 << 20) - 1));
                int x = find(eu[e]), y = find(ev[e]);
                if (x != y) parent[x] = y;
                j++;
            }
            if (find(A[i]) == find(B[i])) ans[i] = '1';
        }
        System.out.println(new String(ans));
    }
}
