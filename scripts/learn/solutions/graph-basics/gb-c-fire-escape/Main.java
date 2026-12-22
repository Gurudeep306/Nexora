import java.io.*;
import java.util.*;

public class Main {
    static int R, C;

    static int nbrs(int u, int[] out) {
        int r = u / C, c = u % C, k = 0;
        if (r > 0) out[k++] = u - C;
        if (r < R - 1) out[k++] = u + C;
        if (c > 0) out[k++] = u - 1;
        if (c < C - 1) out[k++] = u + 1;
        return k;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        R = Integer.parseInt(tk.nextToken());
        C = Integer.parseInt(tk.nextToken());
        StringBuilder all = new StringBuilder();
        for (int r = 0; r < R; r++) all.append(br.readLine().trim());
        char[] g = all.toString().toCharArray(); // cell (r, c) at index r * C + c
        final int N = R * C, INF = 1 << 30;
        int[] fire = new int[N], me = new int[N], q = new int[N], nb = new int[4];
        int head = 0, tail = 0, a = 0;
        for (int i = 0; i < N; i++) {
            fire[i] = INF;
            me[i] = -1;
            if (g[i] == 'F') { fire[i] = 0; q[tail++] = i; } // every fire starts together
            if (g[i] == 'A') a = i;
        }
        while (head < tail) {
            int u = q[head++], k = nbrs(u, nb);
            for (int j = 0; j < k; j++)
                if (g[nb[j]] != '#' && fire[nb[j]] == INF) { fire[nb[j]] = fire[u] + 1; q[tail++] = nb[j]; }
        }
        head = tail = 0;
        me[a] = 0;
        q[tail++] = a;
        while (head < tail) {
            int u = q[head++], r = u / C, c = u % C;
            if (r == 0 || r == R - 1 || c == 0 || c == C - 1) { System.out.println(me[u] + 1); return; } // step off
            int k = nbrs(u, nb);
            for (int j = 0; j < k; j++) {
                int v = nb[j];
                if (g[v] != '#' && me[v] == -1 && me[u] + 1 < fire[v]) { me[v] = me[u] + 1; q[tail++] = v; } // before fire
            }
        }
        System.out.println(-1);
    }
}
