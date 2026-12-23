import java.util.*;

public class Main {
    static int R, C;
    static String[] g;
    static String w;
    static boolean[][] used;

    static boolean dfs(int r, int c, int k) {
        if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r].charAt(c) != w.charAt(k)) return false;
        if (k + 1 == w.length()) return true;
        used[r][c] = true;                                        // choose
        boolean ok = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) ||
                     dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1); // explore
        used[r][c] = false;                                       // un-choose
        return ok;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        R = sc.nextInt(); C = sc.nextInt();
        g = new String[R];
        for (int i = 0; i < R; i++) g[i] = sc.next();
        w = sc.next();
        used = new boolean[R][C];
        int[] have = new int[26], need = new int[26];
        for (String s : g) for (char ch : s.toCharArray()) have[ch - 'a']++;
        for (char ch : w.toCharArray()) need[ch - 'a']++;
        for (int i = 0; i < 26; i++) if (need[i] > have[i]) { System.out.println("NO"); return; }
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                if (dfs(r, c, 0)) { System.out.println("YES"); return; }
        System.out.println("NO");
    }
}
