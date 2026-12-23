import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        int N = R * C;
        int[] dist = new int[N], q = new int[N];
        int head = 0, tail = 0;
        for (int r = 0; r < R; r++) {
            String row = br.readLine().trim();
            for (int c = 0; c < C; c++) {
                int i = r * C + c;
                dist[i] = -1;
                if (row.charAt(c) == '1') { dist[i] = 0; q[tail++] = i; } // all land starts together
            }
        }
        if (tail == 0 || tail == N) { System.out.println(-1); return; }
        while (head < tail) {
            int u = q[head++], r = u / C, c = u % C;
            if (r > 0 && dist[u - C] == -1) { dist[u - C] = dist[u] + 1; q[tail++] = u - C; }
            if (r < R - 1 && dist[u + C] == -1) { dist[u + C] = dist[u] + 1; q[tail++] = u + C; }
            if (c > 0 && dist[u - 1] == -1) { dist[u - 1] = dist[u] + 1; q[tail++] = u - 1; }
            if (c < C - 1 && dist[u + 1] == -1) { dist[u + 1] = dist[u] + 1; q[tail++] = u + 1; }
        }
        System.out.println(dist[q[tail - 1]]); // the last cell reached is the farthest from land
    }
}
