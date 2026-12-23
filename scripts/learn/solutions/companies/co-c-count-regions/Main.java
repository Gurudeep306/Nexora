import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = br.readLine().trim().toCharArray();
        boolean[] seen = new boolean[r * c];
        int[] stack = new int[r * c];                            // an explicit stack: no deep recursion
        int[] dx = {1, -1, 0, 0}, dy = {0, 0, 1, -1};
        int cnt = 0;
        for (int s = 0; s < r * c; s++) {
            if (seen[s]) continue;
            cnt++;                                               // a new region starts here
            int top = 0;
            seen[s] = true; stack[top++] = s;
            while (top > 0) {
                int cell = stack[--top], x = cell / c, y = cell % c;
                for (int d = 0; d < 4; d++) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx < 0 || nx >= r || ny < 0 || ny >= c) continue;
                    int nb = nx * c + ny;
                    if (!seen[nb] && g[nx][ny] == g[x][y]) { seen[nb] = true; stack[top++] = nb; }   // same letter
                }
            }
        }
        System.out.println(cnt);
    }
}
