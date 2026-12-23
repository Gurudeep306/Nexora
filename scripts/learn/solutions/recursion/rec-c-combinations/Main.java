import java.util.*;

public class Main {
    static int n, k;
    static int[] cur;
    static StringBuilder out = new StringBuilder();

    static void go(int start, int len) {
        if (len == k) {
            for (int i = 0; i < k; i++) out.append(cur[i]).append(i + 1 < k ? ' ' : '\n');
            return;
        }
        for (int x = start; x <= n && n - x + 1 >= k - len; x++) {
            cur[len] = x;
            go(x + 1, len + 1);
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        n = in.nextInt(); k = in.nextInt();
        cur = new int[k];
        go(1, 0);
        System.out.print(out);
    }
}
