import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int R = Integer.parseInt(tk.nextToken()), C = Integer.parseInt(tk.nextToken());
        int[] dist = new int[R * C], q = new int[R * C];
        int head = 0, tail = 0;
        for (int r = 0; r < R; r++) {
            String row = br.readLine().trim();
            for (int c = 0; c < C; c++) {
                int i = r * C + c;
                dist[i] = -1;
                if (row.charAt(c) == '1') { dist[i] = 0; q[tail++] = i; } // every 1 is a source
            }
        }
        while (head < tail) {
            int u = q[head++], r = u / C, c = u % C;
            if (r > 0 && dist[u - C] == -1) { dist[u - C] = dist[u] + 1; q[tail++] = u - C; }
            if (r < R - 1 && dist[u + C] == -1) { dist[u + C] = dist[u] + 1; q[tail++] = u + C; }
            if (c > 0 && dist[u - 1] == -1) { dist[u - 1] = dist[u] + 1; q[tail++] = u - 1; }
            if (c < C - 1 && dist[u + 1] == -1) { dist[u + 1] = dist[u] + 1; q[tail++] = u + 1; }
        }
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) sb.append(dist[r * C + c]).append(c + 1 == C ? '\n' : ' ');
        System.out.print(sb);
    }
}
