import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = br.readLine().trim().toCharArray();
        int[] dist = new int[r * c], q = new int[r * c];
        Arrays.fill(dist, -1);
        int head = 0, tail = 0;
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) if (g[i][j] == 'S') { dist[i * c + j] = 0; q[tail++] = i * c + j; }
        int[] dx = {1, -1, 0, 0}, dy = {0, 0, 1, -1};
        while (head < tail) {
            int cell = q[head++], x = cell / c, y = cell % c;
            if (g[x][y] == 'T') { System.out.println(dist[cell]); return; }   // first arrival is the shortest
            for (int d = 0; d < 4; d++) {
                int nx = x + dx[d], ny = y + dy[d];
                if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] == '#' || dist[nx * c + ny] >= 0) continue;
                dist[nx * c + ny] = dist[cell] + 1;                          // mark when pushed
                q[tail++] = nx * c + ny;
            }
        }
        System.out.println(-1);
    }
}
