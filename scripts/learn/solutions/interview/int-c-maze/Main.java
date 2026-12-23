import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(st.nextToken()), C = Integer.parseInt(st.nextToken());
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        int[] dist = new int[R * C], q = new int[R * C];
        Arrays.fill(dist, -1);
        int head = 0, tail = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                if (g[r][c] == 'S') { dist[r * C + c] = 0; q[tail++] = r * C + c; }
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (head < tail) {
            int cell = q[head++], r = cell / C, c = cell % C;
            if (g[r][c] == 'E') { System.out.println(dist[cell]); return; }   // first time = fewest
            for (int d = 0; d < 4; d++) {
                int x = r + dr[d], y = c + dc[d];
                if (x >= 0 && x < R && y >= 0 && y < C && g[x][y] != '#' && dist[x * C + y] < 0) {
                    dist[x * C + y] = dist[cell] + 1;                          // mark when pushed
                    q[tail++] = x * C + y;
                }
            }
        }
        System.out.println(-1);
    }
}
