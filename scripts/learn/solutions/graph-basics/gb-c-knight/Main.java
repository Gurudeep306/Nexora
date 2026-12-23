import java.io.*;
import java.util.*;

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
        int N = ni(), r1 = ni(), c1 = ni(), r2 = ni(), c2 = ni();
        int[][] dist = new int[N + 1][N + 1];
        for (int[] row : dist) Arrays.fill(row, -1);
        int[] dr = {1, 2, -1, -2, 1, 2, -1, -2};
        int[] dc = {2, 1, 2, 1, -2, -1, -2, -1};
        int[] qr = new int[N * N], qc = new int[N * N];
        int head = 0, tail = 0;
        dist[r1][c1] = 0;
        qr[tail] = r1;
        qc[tail++] = c1;
        while (head < tail && dist[r2][c2] == -1) {
            int r = qr[head], c = qc[head++];
            for (int k = 0; k < 8; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 1 && nr <= N && nc >= 1 && nc <= N && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    qr[tail] = nr;
                    qc[tail++] = nc;
                }
            }
        }
        System.out.println(dist[r2][c2]);
    }
}
