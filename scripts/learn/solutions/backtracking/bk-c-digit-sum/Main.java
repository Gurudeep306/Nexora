import java.util.*;

public class Main {
    static int n, cnt = 0;
    static char[] path;
    static StringBuilder out = new StringBuilder();

    static void go(int len, int left) {
        if (len == n) { if (left == 0) { out.append(path).append('\n'); cnt++; } return; }
        for (int d = (len == 0 ? 1 : 0); d <= 9; d++) {
            if (d > left) break;                              // overshoots
            if (left - d > 9 * (n - len - 1)) continue;       // the rest cannot catch up
            path[len] = (char) ('0' + d);
            go(len + 1, left - d);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        int S = sc.nextInt();
        path = new char[n];
        go(0, S);
        System.out.print(cnt == 0 ? "0\n" : cnt + "\n" + out);
    }
}
