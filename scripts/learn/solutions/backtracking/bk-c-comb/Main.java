import java.util.*;

public class Main {
    static int n, k, cnt = 0, len = 0;
    static int[] cur;
    static StringBuilder out = new StringBuilder();

    static void go(int start) {
        if (len == k) {
            for (int i = 0; i < k; i++) { if (i > 0) out.append(' '); out.append(cur[i]); }
            out.append('\n'); cnt++; return;
        }
        for (int x = start; x <= n - (k - len) + 1; x++) {   // leave room for the rest
            cur[len++] = x;
            go(x + 1);
            len--;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt(); k = sc.nextInt();
        cur = new int[k];
        go(1);
        System.out.print(cnt + "\n" + out);
    }
}
