import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        long[] row = new long[c];
        Arrays.fill(row, 1);                        // the top row: one route each
        for (int i = 1; i < r; i++)
            for (int j = 1; j < c; j++)
                row[j] = (row[j] + row[j - 1]) % MOD;   // from above + from the left
        System.out.println(row[c - 1]);
    }
}
