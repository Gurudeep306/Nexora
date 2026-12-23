import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        for (int y = 0; y < r; y++) g[y] = br.readLine().trim().toCharArray();
        int[] best = new int[r * c]; // most blasts left on arrival so far
        Arrays.fill(best, -1);
        ArrayDeque<int[]> q = new ArrayDeque<>(); // cell, blasts left, steps
        best[0] = k;
        q.add(new int[] {0, k, 0});
        int[] dy = {1, -1, 0, 0}, dx = {0, 0, 1, -1};
        while (!q.isEmpty()) {
            int[] s = q.poll();
            if (s[0] == r * c - 1) { System.out.println(s[2]); return; }
            int y = s[0] / c, x = s[0] % c;
            for (int t = 0; t < 4; t++) {
                int ny = y + dy[t], nx = x + dx[t];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                int nl = s[1] - (g[ny][nx] == '1' ? 1 : 0), j = ny * c + nx;
                if (nl >= 0 && nl > best[j]) { // only an arrival with more blasts left is worth keeping
                    best[j] = nl;
                    q.add(new int[] {j, nl, s[2] + 1});
                }
            }
        }
        System.out.println(-1);
    }
}
