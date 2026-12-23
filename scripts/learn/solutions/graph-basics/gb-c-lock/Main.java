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

    public static void main(String[] args) throws IOException {
        int target = ni(), k = ni();
        boolean[] dead = new boolean[10000];
        for (int i = 0; i < k; i++) dead[ni()] = true;
        if (dead[0]) { System.out.println(-1); return; }
        int[] place = {1, 10, 100, 1000};
        int[] dist = new int[10000];
        Arrays.fill(dist, -1);
        int[] q = new int[10000];
        int head = 0, tail = 0;
        dist[0] = 0;
        q[tail++] = 0;
        while (head < tail) {
            int u = q[head++];
            if (u == target) { System.out.println(dist[u]); return; }
            for (int p : place) {
                int d = (u / p) % 10;
                for (int nd : new int[] {(d + 1) % 10, (d + 9) % 10}) { // one step up or down, wrapping
                    int v = u + (nd - d) * p;
                    if (dist[v] == -1 && !dead[v]) { dist[v] = dist[u] + 1; q[tail++] = v; }
                }
            }
        }
        System.out.println(-1);
    }
}
