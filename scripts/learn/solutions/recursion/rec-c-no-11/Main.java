import java.util.*;

public class Main {
    static int n;
    static StringBuilder out = new StringBuilder();

    static void go(StringBuilder cur) {
        if (cur.length() == n) { out.append(cur).append('\n'); return; }
        cur.append('0'); go(cur); cur.setLength(cur.length() - 1);
        if (cur.length() == 0 || cur.charAt(cur.length() - 1) == '0') {   // a 1 may follow only a 0
            cur.append('1'); go(cur); cur.setLength(cur.length() - 1);
        }
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        go(new StringBuilder());
        System.out.print(out);
    }
}
