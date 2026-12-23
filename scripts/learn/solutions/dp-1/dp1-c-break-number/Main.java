import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long[] best = new long[n + 1];
        best[1] = 1;
        for (int i = 2; i <= n; i++)
            for (int j = 1; j < i; j++)      // first part j; the rest whole or split
                best[i] = Math.max(best[i], j * Math.max(i - j, best[i - j]));
        System.out.println(best[n]);
    }
}
