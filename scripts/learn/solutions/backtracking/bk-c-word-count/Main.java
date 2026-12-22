import java.util.*;

public class Main {
    static int R, C;
    static String[] g;
    static String w;
    static boolean[][] used;

    static long dfs(int r, int c, int k) {
        if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r].charAt(c) != w.charAt(k)) return 0;
        if (k + 1 == w.length()) return 1;                         // one more spelling
        used[r][c] = true;
        long total = dfs(r + 1, c, k + 1) + dfs(r - 1, c, k + 1) +
                     dfs(r, c + 1, k + 1) + dfs(r, c - 1, k + 1);
        used[r][c] = false;
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        R = sc.nextInt(); C = sc.nextInt();
        g = new String[R];
        for (int i = 0; i < R; i++) g[i] = sc.next();
        w = sc.next();
        used = new boolean[R][C];
        long total = 0;
        for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) total += dfs(r, c, 0);
        System.out.println(total);
    }
}
