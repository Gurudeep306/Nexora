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
    static int groups;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    static boolean unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        size[a] += size[b];
        groups--;
        return true;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
        groups = n;
        int[] eu = new int[m], ev = new int[m];
        long[] key = new long[m];
        int cnt = 0;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), w = ni(), b = ni();
            if (b == 1) unite(u, v);  // already built: free
            else { eu[cnt] = u; ev[cnt] = v; key[cnt] = ((long) w << 20) | cnt; cnt++; }
        }
        Arrays.sort(key, 0, cnt);
        long total = 0;
        for (int j = 0; j < cnt; j++) {
            int i = (int) (key[j] & ((1 << 20) - 1));
            if (unite(eu[i], ev[i])) total += key[j] >> 20;
        }
        System.out.println(groups == 1 ? total : -1);
    }
}
