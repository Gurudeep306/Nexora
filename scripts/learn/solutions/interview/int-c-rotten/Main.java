import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int R = (int) in.nval;
        in.nextToken(); int C = (int) in.nval;
        int[][] g = new int[R][C];
        int[] q = new int[R * C];
        int head = 0, tail = 0, fresh = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                in.nextToken(); g[r][c] = (int) in.nval;
                if (g[r][c] == 2) q[tail++] = r * C + c;   // every spoilt mango starts at once
                else if (g[r][c] == 1) fresh++;
            }
        int minute = 0;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (head < tail && fresh > 0) {
            minute++;                                       // one layer = one minute
            int end = tail;
            while (head < end) {
                int cell = q[head++], r = cell / C, c = cell % C;
                for (int d = 0; d < 4; d++) {
                    int x = r + dr[d], y = c + dc[d];
                    if (x >= 0 && x < R && y >= 0 && y < C && g[x][y] == 1) {
                        g[x][y] = 2; fresh--; q[tail++] = x * C + y;
                    }
                }
            }
        }
        System.out.println(fresh == 0 ? minute : -1);
    }
}
