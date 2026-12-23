import java.util.*;

public class Main {
    static int n;
    static StringBuilder out = new StringBuilder();

    static void go(StringBuilder cur, int open, int close) {
        if (cur.length() == 2 * n) { out.append(cur).append('\n'); return; }
        if (open < n) { cur.append('('); go(cur, open + 1, close); cur.setLength(cur.length() - 1); }
        if (close < open) { cur.append(')'); go(cur, open, close + 1); cur.setLength(cur.length() - 1); }
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        go(new StringBuilder(), 0, 0);
        System.out.print(out);
    }
}
