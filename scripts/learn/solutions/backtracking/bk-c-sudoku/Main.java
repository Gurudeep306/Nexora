import java.util.*;

public class Main {
    static int[][] g = new int[9][9];
    static int[] rowM = new int[9], colM = new int[9], boxM = new int[9];

    static int boxOf(int r, int c) { return r / 3 * 3 + c / 3; }

    static boolean solve() {
        int br = -1, bc = -1, bestFree = 0, bestCnt = 10;
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (g[r][c] != 0) continue;
                int fr = ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3FE;   // bits 1..9
                int cnt = Integer.bitCount(fr);
                if (cnt < bestCnt) { bestCnt = cnt; br = r; bc = c; bestFree = fr; }
            }
        if (br < 0) return true;                   // no empty cell left
        if (bestCnt == 0) return false;            // a cell with no digit: dead end
        int b = boxOf(br, bc);
        for (int d = 1; d <= 9; d++) {
            if ((bestFree >> d & 1) == 0) continue;
            g[br][bc] = d; rowM[br] |= 1 << d; colM[bc] |= 1 << d; boxM[b] |= 1 << d;
            if (solve()) return true;
            g[br][bc] = 0; rowM[br] &= ~(1 << d); colM[bc] &= ~(1 << d); boxM[b] &= ~(1 << d);
        }
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        for (int r = 0; r < 9; r++) {
            String s = sc.next();
            for (int c = 0; c < 9; c++) {
                int d = s.charAt(c) - '0';
                g[r][c] = d;
                if (d != 0) { rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
            }
        }
        solve();
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) sb.append(g[r][c]);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
