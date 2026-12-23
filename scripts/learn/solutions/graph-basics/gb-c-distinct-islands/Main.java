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
        int[] st = new int[R * C], buf = new int[R * C];
        HashSet<String> shapes = new HashSet<>();
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (g[r][c] != '1') continue;
                int top = 0, len = 0;
                g[r][c] = '0';
                st[top++] = r * C + c;
                while (top > 0) {
                    int cur = st[--top], y = cur / C, x = cur % C;
                    buf[len++] = (y - r) * 1000 + (x - c + 500); // offset from the island's first cell
                    for (int d = 0; d < 4; d++) {
                        int ny = y + dr[d], nx = x + dc[d];
                        if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                            g[ny][nx] = '0';
                            st[top++] = ny * C + nx;
                        }
                    }
                }
                Arrays.sort(buf, 0, len); // independent of the flood's order
                StringBuilder key = new StringBuilder();
                for (int i = 0; i < len; i++) key.append(buf[i]).append(',');
                shapes.add(key.toString());
            }
        System.out.println(shapes.size());
    }
}
