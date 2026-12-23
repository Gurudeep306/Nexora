import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        int[] st = new int[R * C];
        int best = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (g[r][c] != '1') continue;
                int top = 0, area = 0;
                g[r][c] = '0';
                st[top++] = r * C + c;
                while (top > 0) {
                    int cur = st[--top], y = cur / C, x = cur % C;
                    area++; // each cell counted once, when popped
                    for (int k = 0; k < 4; k++) {
                        int ny = y + dr[k], nx = x + dc[k];
                        if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                            g[ny][nx] = '0';
                            st[top++] = ny * C + nx;
                        }
                    }
                }
                best = Math.max(best, area);
            }
        System.out.println(best);
    }
}
