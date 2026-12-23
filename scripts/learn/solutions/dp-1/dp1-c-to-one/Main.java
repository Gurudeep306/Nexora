import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int[] best = new int[n + 1];
        for (int i = 2; i <= n; i++) {
            int b = best[i - 1];
            if (i % 2 == 0) b = Math.min(b, best[i / 2]);
            if (i % 3 == 0) b = Math.min(b, best[i / 3]);
            best[i] = b + 1;                     // one move, then the best from there
        }
        System.out.println(best[n]);
    }
}
