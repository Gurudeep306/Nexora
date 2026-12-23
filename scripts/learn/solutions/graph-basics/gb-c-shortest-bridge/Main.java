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
        int N = R * C, first = -1;
        int[] dist = new int[N], q = new int[N], st = new int[N], nb = new int[4];
        for (int i = 0; i < N; i++) {
            dist[i] = -1;
            if (first < 0 && g[i] == '1') first = i;
        }
        int head = 0, tail = 0, top = 0;
        dist[first] = 0;
        q[tail++] = first;
        st[top++] = first;
        while (top > 0) { // phase 1: flood the first island; all of it starts at distance 0
            int u = st[--top], k = nbrs(u, nb);
            for (int j = 0; j < k; j++)
                if (g[nb[j]] == '1' && dist[nb[j]] == -1) { dist[nb[j]] = 0; q[tail++] = nb[j]; st[top++] = nb[j]; }
        }
        while (head < tail) { // phase 2: multi-source BFS through the water
            int u = q[head++], k = nbrs(u, nb);
            for (int j = 0; j < k; j++) {
                int v = nb[j];
                if (dist[v] != -1) continue;
                if (g[v] == '1') { System.out.println(dist[u]); return; } // land not in the first island
                dist[v] = dist[u] + 1;
                q[tail++] = v;
            }
        }
        System.out.println(-1);
    }
}
