import java.util.*;

public class Main {
    static int[] rowM = new int[4], colM = new int[4], boxM = new int[4];
    static List<int[]> cells = new ArrayList<>();

    static int boxOf(int r, int c) { return r / 2 * 2 + c / 2; }

    static long go(int k) {
        if (k == cells.size()) return 1;
        int r = cells.get(k)[0], c = cells.get(k)[1], b = boxOf(r, c);
        int used = rowM[r] | colM[c] | boxM[b];
        long total = 0;
        for (int d = 1; d <= 4; d++) {
            if ((used >> d & 1) != 0) continue;
            rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
            total += go(k + 1);
            rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d);
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        for (int r = 0; r < 4; r++) {
            String s = sc.next();
            for (int c = 0; c < 4; c++) {
                int d = s.charAt(c) - '0', b = boxOf(r, c);
                if (d == 0) { cells.add(new int[]{r, c}); continue; }
                if (((rowM[r] | colM[c] | boxM[b]) >> d & 1) != 0) { System.out.println(0); return; }
                rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
            }
        }
        System.out.println(go(0));
    }
}
