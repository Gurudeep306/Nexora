import java.io.*;
import java.util.*;

public class Main {
    static int R, C;
    static char[][] g;

    static boolean land(int r, int c) { return r >= 0 && r < R && c >= 0 && c < C && g[r][c] == '1'; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        R = Integer.parseInt(tk.nextToken());
        C = Integer.parseInt(tk.nextToken());
        g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = br.readLine().trim().toCharArray();
        long p = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (g[r][c] != '1') continue;
                // a side not facing another land cell is part of the outline
                if (!land(r - 1, c)) p++;
                if (!land(r + 1, c)) p++;
                if (!land(r, c - 1)) p++;
                if (!land(r, c + 1)) p++;
            }
        System.out.println(p);
    }
}
