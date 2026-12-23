import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(tk.nextToken()), c = Integer.parseInt(tk.nextToken());
        char[][] g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = br.readLine().trim().toCharArray();
        int N = r * c, cap = 4 * N + 8;
        int[] dist = new int[N];
        Arrays.fill(dist, Integer.MAX_VALUE);
        int[] d = new int[cap];                         // circular deque of cells
        int head = 0, size = 0;
        dist[0] = g[0][0] == '#' ? 1 : 0;
        d[0] = 0; size = 1;
        int[] di = {1, -1, 0, 0}, dj = {0, 0, 1, -1};
        while (size > 0) {
            int cell = d[head];
            head = (head + 1) % cap; size--;
            int i = cell / c, j = cell % c;
            for (int k = 0; k < 4; k++) {
                int a = i + di[k], b = j + dj[k];
                if (a < 0 || a >= r || b < 0 || b >= c) continue;
                int w = g[a][b] == '#' ? 1 : 0, nxt = a * c + b;
                if (dist[cell] + w < dist[nxt]) {
                    dist[nxt] = dist[cell] + w;
                    if (w == 1) d[(head + size) % cap] = nxt;          // one more wall: back
                    else { head = (head - 1 + cap) % cap; d[head] = nxt; }   // free step: front
                    size++;
                }
            }
        }
        System.out.println(dist[N - 1]);
    }
}
