import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = br.readLine().trim().toCharArray();
        int[] dx = {1, -1, 0, 0}, dy = {0, 0, 1, -1};
        int[] stack = new int[r * c];                        // an explicit stack: no deep recursion
        int best = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                if (g[i][j] != '1') continue;
                int top = 0, size = 0;
                g[i][j] = '0'; stack[top++] = i * c + j;     // sink when pushed: counted once
                while (top > 0) {
                    int cell = stack[--top], x = cell / c, y = cell % c;
                    size++;
                    for (int d = 0; d < 4; d++) {
                        int nx = x + dx[d], ny = y + dy[d];
                        if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] == '1') { g[nx][ny] = '0'; stack[top++] = nx * c + ny; }
                    }
                }
                best = Math.max(best, size);
            }
        System.out.println(best);
    }
}
