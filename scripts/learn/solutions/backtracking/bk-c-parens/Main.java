import java.util.*;

public class Main {
    static int n, cnt = 0, len = 0;
    static char[] path;
    static StringBuilder out = new StringBuilder();

    static void go(int open, int close) {
        if (len == 2 * n) { out.append(path).append('\n'); cnt++; return; }
        if (open < n) { path[len++] = '('; go(open + 1, close); len--; }
        if (close < open) { path[len++] = ')'; go(open, close + 1); len--; }   // something to close
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        path = new char[2 * n];
        go(0, 0);
        System.out.print(cnt + "\n" + out);
    }
}
