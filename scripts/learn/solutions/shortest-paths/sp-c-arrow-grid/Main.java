import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        char[][] g = new char[r][];
        for (int y = 0; y < r; y++) g[y] = br.readLine().trim().toCharArray();
        String dirs = "RLDU";
        int[] dy = {0, 0, 1, -1}, dx = {1, -1, 0, 0};
        int[] d = new int[r * c];
        Arrays.fill(d, Integer.MAX_VALUE);
        ArrayDeque<Integer> dq = new ArrayDeque<>();
        d[0] = 0;
        dq.add(0);
        while (!dq.isEmpty()) {
            int i = dq.pollFirst(), y = i / c, x = i % c;
            for (int k = 0; k < 4; k++) {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
                int w = g[y][x] == dirs.charAt(k) ? 0 : 1; // follow the sign, or change it
                int j = ny * c + nx;
                if (d[i] + w < d[j]) {
                    d[j] = d[i] + w;
                    if (w == 0) dq.addFirst(j);
                    else dq.addLast(j);
                }
            }
        }
        System.out.println(d[r * c - 1]);
    }
}
