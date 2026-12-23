import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        int src = 0, dst = 0;
        for (int y = 0; y < r; y++) {
            g[y] = br.readLine().trim().toCharArray();
            for (int x = 0; x < c; x++) {
                if (g[y][x] == 'S') src = y * c + x;
                if (g[y][x] == 'T') dst = y * c + x;
            }
        }
        int[] dy = {1, -1, 0, 0}, dx = {0, 0, 1, -1};
        int n = r * c, cap = 8 * n + 2;
        int[] d = new int[n], dq = new int[cap];
        Arrays.fill(d, Integer.MAX_VALUE);
        int head = 0, size = 1;
        d[src] = 0;
        dq[0] = src;
        while (size > 0) {
            int i = dq[head];
            head = (head + 1) % cap;
            size--;
            int y = i / c, x = i % c;
            for (int k = 0; k < 4; k++) {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                int j = ny * c + nx, w = g[ny][nx] == '#' ? 1 : 0; // entering a wall breaks it
                if (d[i] + w < d[j]) {
                    d[j] = d[i] + w;
                    if (w == 0) { head = (head - 1 + cap) % cap; dq[head] = j; }
                    else dq[(head + size) % cap] = j;
                    size++;
                }
            }
        }
        System.out.println(d[dst]);
    }
}
