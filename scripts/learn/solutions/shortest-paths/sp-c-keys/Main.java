import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        int start = 0, keys = 0;
        for (int y = 0; y < r; y++) {
            g[y] = br.readLine().trim().toCharArray();
            for (int x = 0; x < c; x++) {
                if (g[y][x] == '@') start = y * c + x;
                if (Character.isLowerCase(g[y][x])) keys++;
            }
        }
        int full = (1 << keys) - 1;
        // state = cell * 64 + mask
        int[] d = new int[r * c * 64], q = new int[r * c * 64];
        Arrays.fill(d, -1);
        int head = 0, tail = 0;
        d[start * 64] = 0;
        q[tail++] = start * 64;
        int[] dy = {1, -1, 0, 0}, dx = {0, 0, 1, -1};
        while (head < tail) {
            int s = q[head++], cell = s / 64, mask = s % 64;
            if (mask == full) { System.out.println(d[s]); return; }
            int y = cell / c, x = cell % c;
            for (int k = 0; k < 4; k++) {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                char ch = g[ny][nx];
                if (ch == '#') continue;
                if (Character.isUpperCase(ch) && (mask >> (ch - 'A') & 1) == 0) continue; // locked: no key yet
                int nm = Character.isLowerCase(ch) ? mask | 1 << (ch - 'a') : mask;
                int t = (ny * c + nx) * 64 + nm;
                if (d[t] < 0) { d[t] = d[s] + 1; q[tail++] = t; }
            }
        }
        System.out.println(-1);
    }
}
