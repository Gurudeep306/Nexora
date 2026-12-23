import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int R = ni(), C = ni();
        int[][] g = new int[R][C];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) g[r][c] = ni();
        int sr = ni(), sc = ni(), x = ni();
        int old = g[sr][sc];
        if (old != x) { // same colour: nothing to do, and filling would never stop
            int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
            int[] sR = new int[R * C], sC = new int[R * C];
            int top = 0;
            g[sr][sc] = x; // recolouring doubles as the "seen" mark
            sR[top] = sr;
            sC[top++] = sc;
            while (top > 0) {
                top--;
                int r = sR[top], c = sC[top];
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == old) {
                        g[nr][nc] = x;
                        sR[top] = nr;
                        sC[top++] = nc;
                    }
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) sb.append(g[r][c]).append(c + 1 == C ? '\n' : ' ');
        System.out.print(sb);
    }
}
