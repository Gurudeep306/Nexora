import java.util.*;

public class Main {
    static String s;
    static StringBuilder out = new StringBuilder();

    static void go(int start, StringBuilder cur) {
        for (int i = start; i < s.length(); i++) {
            cur.append(s.charAt(i));
            out.append(cur).append('\n');      // print, then extend
            go(i + 1, cur);
            cur.setLength(cur.length() - 1);
        }
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        go(0, new StringBuilder());
        System.out.print(out);
    }
}
