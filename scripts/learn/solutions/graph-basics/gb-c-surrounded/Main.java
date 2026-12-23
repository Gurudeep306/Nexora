import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        char[][] g = new char[R][], out = new char[R][C];
        for (int r = 0; r < R; r++) {
            g[r] = br.readLine().trim().toCharArray();
            Arrays.fill(out[r], 'X'); // 'O' in out = safe
        }
        int[] st = new int[R * C];
        int top = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                // every O on the border escapes, and so does everything it can reach
                if ((r == 0 || r == R - 1 || c == 0 || c == C - 1) && g[r][c] == 'O') {
                    out[r][c] = 'O';
                    st[top++] = r * C + c;
                }
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        while (top > 0) {
            int cur = st[--top], y = cur / C, x = cur % C;
            for (int k = 0; k < 4; k++) {
                int ny = y + dr[k], nx = x + dc[k];
                if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == 'O' && out[ny][nx] == 'X') {
                    out[ny][nx] = 'O';
                    st[top++] = ny * C + nx;
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (char[] row : out) sb.append(row).append('\n');
        System.out.print(sb);
    }
}
