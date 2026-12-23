import java.util.*;

public class Main {
    static int k, cnt = 0, len = 0;
    static int[] cur = new int[10];
    static StringBuilder out = new StringBuilder();

    static void go(int start, int left) {
        if (len == k) {
            if (left == 0) {
                for (int i = 0; i < k; i++) { if (i > 0) out.append(' '); out.append(cur[i]); }
                out.append('\n'); cnt++;
            }
            return;
        }
        for (int d = start; d <= 9; d++) {
            if (d > left) break;                  // digits only grow
            cur[len++] = d;
            go(d + 1, left - d);
            len--;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        k = sc.nextInt();
        int T = sc.nextInt();
        go(1, T);
        System.out.print(cnt == 0 ? "0\n" : cnt + "\n" + out);
    }
}
