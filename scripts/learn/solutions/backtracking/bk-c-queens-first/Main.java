import java.util.*;

public class Main {
    static int n;
    static int[] q;
    static boolean[] col, d1, d2;

    static boolean go(int r) {
        if (r == n) return true;
        for (int c = 0; c < n; c++) {
            if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;   // attacked
            col[c] = d1[r + c] = d2[r - c + n - 1] = true; q[r] = c;
            if (go(r + 1)) return true;                               // first board wins
            col[c] = d1[r + c] = d2[r - c + n - 1] = false;
        }
        return false;
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        q = new int[n]; col = new boolean[n]; d1 = new boolean[2 * n]; d2 = new boolean[2 * n];
        if (!go(0)) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++) { if (r > 0) sb.append(' '); sb.append(q[r] + 1); }
        System.out.println(sb);
    }
}
