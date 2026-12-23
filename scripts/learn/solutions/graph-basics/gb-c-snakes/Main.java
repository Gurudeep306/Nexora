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
        int N = ni(), k = ni();
        int[] jump = new int[N + 1];
        for (int x = 0; x <= N; x++) jump[x] = x;
        for (int i = 0; i < k; i++) {
            int a = ni(), b = ni();
            jump[a] = b;
        }
        int[] dist = new int[N + 1];
        Arrays.fill(dist, -1);
        int[] q = new int[N + 1];
        int head = 0, tail = 0;
        dist[1] = 0;
        q[tail++] = 1;
        while (head < tail) {
            int u = q[head++];
            for (int d = 1; d <= 6 && u + d <= N; d++) {
                int v = jump[u + d]; // where you end up after any snake or ladder
                if (dist[v] == -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
            }
        }
        System.out.println(dist[N]);
    }
}
