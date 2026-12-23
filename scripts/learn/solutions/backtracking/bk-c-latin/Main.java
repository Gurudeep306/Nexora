import java.util.*;

public class Main {
    static int n;
    static int[] rowM = new int[6], colM = new int[6];
    static List<int[]> cells = new ArrayList<>();

    static long go(int k) {
        if (k == cells.size()) return 1;
        int r = cells.get(k)[0], c = cells.get(k)[1];
        long total = 0;
        for (int v = 1; v <= n; v++) {
            if ((rowM[r] >> v & 1) != 0 || (colM[c] >> v & 1) != 0) continue;   // already used
            rowM[r] |= 1 << v; colM[c] |= 1 << v;
            total += go(k + 1);
            rowM[r] &= ~(1 << v); colM[c] &= ~(1 << v);
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        for (int r = 0; r < n; r++) {
            String s = sc.next();
            for (int c = 0; c < n; c++) {
                int v = s.charAt(c) - '0';
                if (v == 0) { cells.add(new int[]{r, c}); continue; }
                if ((rowM[r] >> v & 1) != 0 || (colM[c] >> v & 1) != 0) { System.out.println(0); return; }
                rowM[r] |= 1 << v; colM[c] |= 1 << v;
            }
        }
        System.out.println(go(0));
    }
}
