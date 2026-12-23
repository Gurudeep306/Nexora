import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st0 = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st0.nextToken()), c = Integer.parseInt(st0.nextToken());
        char[][] g = new char[r][];
        for (int y = 0; y < r; y++) g[y] = br.readLine().trim().toCharArray();
        List<List<Integer>> cells = new ArrayList<>();
        for (int i = 0; i < 26; i++) cells.add(new ArrayList<>());
        int st = 0;
        for (int y = 0; y < r; y++)
            for (int x = 0; x < c; x++) {
                if (g[y][x] == 'S') st = y * c + x;
                if (g[y][x] >= 'a' && g[y][x] <= 'z') cells.get(g[y][x] - 'a').add(y * c + x);
            }
        int[] d = new int[r * c], q = new int[r * c];
        Arrays.fill(d, -1);
        d[st] = 0;
        int head = 0, tail = 0;
        q[tail++] = st;
        int[] dy = {1, -1, 0, 0}, dx = {0, 0, 1, -1};
        while (head < tail) {
            int cur = q[head++], y = cur / c, x = cur % c;
            if (g[y][x] == 'E') { System.out.println(d[cur]); return; }
            for (int k = 0; k < 4; k++) {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                int to = ny * c + nx;
                if (g[ny][nx] != '#' && d[to] < 0) { d[to] = d[cur] + 1; q[tail++] = to; }
            }
            if (g[y][x] >= 'a' && g[y][x] <= 'z') {
                List<Integer> list = cells.get(g[y][x] - 'a');
                for (int to : list) if (d[to] < 0) { d[to] = d[cur] + 1; q[tail++] = to; }
                list.clear(); // this letter's jumps are used up
            }
        }
        System.out.println(-1);
    }
}
