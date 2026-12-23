import java.util.*;

public class Main {
    static int n, cells;
    static boolean[][] taken = new boolean[8][8];

    static boolean safe(int r, int c) {
        for (int dr = -1; dr <= 1; dr++)
            for (int dc = -1; dc <= 1; dc++) {
                int rr = r + dr, cc = c + dc;
                if (rr >= 0 && rr < n && cc >= 0 && cc < n && taken[rr][cc]) return false;
            }
        return true;
    }

    static long go(int idx, int left) {
        if (left == 0) return 1;
        long total = 0;
        for (int i = idx; cells - i >= left; i++) {  // enough cells must remain
            int r = i / n, c = i % n;
            if (!safe(r, c)) continue;
            taken[r][c] = true;
            total += go(i + 1, left - 1);
            taken[r][c] = false;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        int k = sc.nextInt();
        cells = n * n;
        System.out.println(go(0, k));
    }
}
