import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        int[] q = new int[R * C];
        int head = 0, tail = 0, fresh = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (g[r][c] == '2') q[tail++] = r * C + c; // every rotten orange starts at minute 0
                else if (g[r][c] == '1') fresh++;
            }
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        int minutes = 0;
        while (head < tail && fresh > 0) {
            minutes++; // one ring of the BFS = one minute
            int end = tail;
            while (head < end) {
                int u = q[head++], r = u / C, c = u % C;
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '1') {
                        g[nr][nc] = '2';
                        fresh--;
                        q[tail++] = nr * C + nc;
                    }
                }
            }
        }
        System.out.println(fresh == 0 ? minutes : -1);
    }
}
