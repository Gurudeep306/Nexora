import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int[] best = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            int b = Integer.MAX_VALUE;
            for (int x = i; x > 0; x /= 10) {
                int d = x % 10;
                if (d != 0) b = Math.min(b, best[i - d]);   // first move: subtract d
            }
            best[i] = b + 1;
        }
        System.out.println(best[n]);
    }
}
