import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int[] best = new int[n + 1];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = 0;
        for (int i = 1; i <= n; i++)
            for (int k = 1; k * k <= i; k++)         // the last square is k*k
                best[i] = Math.min(best[i], best[i - k * k] + 1);
        System.out.println(best[n]);
    }
}
