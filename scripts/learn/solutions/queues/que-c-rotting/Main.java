import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer tk = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(tk.nextToken()), c = Integer.parseInt(tk.nextToken());
        char[][] g = new char[r][];
        for (int i = 0; i < r; i++) g[i] = br.readLine().trim().toCharArray();
        int[] q = new int[r * c], tm = new int[r * c];   // queue of cells (i*c+j) with their minute
        int h = 0, t = 0, fresh = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                if (g[i][j] == '2') { q[t] = i * c + j; tm[t++] = 0; }
                else if (g[i][j] == '1') fresh++;
            }
        int last = 0;
        int[] di = {1, -1, 0, 0}, dj = {0, 0, 1, -1};
        while (h < t) {
            int cell = q[h], m = tm[h++], i = cell / c, j = cell % c;
            last = m;
            for (int k = 0; k < 4; k++) {
                int a = i + di[k], b = j + dj[k];
                if (a >= 0 && a < r && b >= 0 && b < c && g[a][b] == '1') {
                    g[a][b] = '2';                       // mark when enqueuing
                    fresh--;
                    q[t] = a * c + b;
                    tm[t++] = m + 1;
                }
            }
        }
        System.out.println(fresh > 0 ? -1 : last);
    }
}
