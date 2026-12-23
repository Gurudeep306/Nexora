import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(st.nextToken()), C = Integer.parseInt(st.nextToken());
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        boolean[] seen = new boolean[R * C];
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        int[] stack = new int[R * C];
        int islands = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (g[r][c] != '#' || seen[r * C + c]) continue;
                islands++;                              // a new island: flood it
                int top = 0;
                seen[r * C + c] = true;
                stack[top++] = r * C + c;
                while (top > 0) {
                    int cell = stack[--top], x = cell / C, y = cell % C;
                    for (int k = 0; k < 4; k++) {
                        int nx = x + dr[k], ny = y + dc[k];
                        if (nx < 0 || ny < 0 || nx >= R || ny >= C) continue;
                        if (g[nx][ny] != '#' || seen[nx * C + ny]) continue;
                        seen[nx * C + ny] = true;      // mark when pushed
                        stack[top++] = nx * C + ny;
                    }
                }
            }
        System.out.println(islands);
    }
}
