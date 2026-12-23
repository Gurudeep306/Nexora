import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        int[][] dist = new int[R][C];
        int[] q = new int[R * C];
        int head = 0, tail = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                dist[r][c] = -1;
                if (g[r][c] == 'S') { dist[r][c] = 0; q[tail++] = r * C + c; }
            }
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        while (head < tail) {
            int u = q[head++], r = u / C, c = u % C;
            if (g[r][c] == 'E') { System.out.println(dist[r][c]); return; } // first time E leaves = fewest moves
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] != '#' && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    q[tail++] = nr * C + nc;
                }
            }
        }
        System.out.println(-1);
    }
}
