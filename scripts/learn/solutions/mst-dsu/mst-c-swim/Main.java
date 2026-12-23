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
        int n = ni(), N = n * n;
        int[] h = new int[N];
        long[] key = new long[N];
        for (int i = 0; i < N; i++) { h[i] = ni(); key[i] = ((long) h[i] << 20) | i; }
        Arrays.sort(key);
        parent = new int[N];
        for (int i = 0; i < N; i++) parent[i] = i;
        boolean[] on = new boolean[N];
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        int ans = h[0];
        for (long k : key) {  // the water reaches cells by height
            int x = (int) (k & ((1 << 20) - 1));
            on[x] = true;
            int r = x / n, c = x % n;
            for (int d = 0; d < 4; d++) {
                int rr = r + dr[d], cc = c + dc[d];
                if (rr < 0 || rr >= n || cc < 0 || cc >= n || !on[rr * n + cc]) continue;
                int a = find(x), b = find(rr * n + cc);
                if (a != b) parent[a] = b;
            }
            if (on[0] && on[N - 1] && find(0) == find(N - 1)) { ans = h[x]; break; }
        }
        System.out.println(ans);
    }
}
