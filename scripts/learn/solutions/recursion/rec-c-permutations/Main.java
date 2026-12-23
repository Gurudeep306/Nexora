import java.util.*;

public class Main {
    static String s;
    static boolean[] used;
    static StringBuilder cur = new StringBuilder(), out = new StringBuilder();

    static void go() {
        if (cur.length() == s.length()) { out.append(cur).append('\n'); return; }
        for (int i = 0; i < s.length(); i++) {
            if (used[i]) continue;
            used[i] = true; cur.append(s.charAt(i));
            go();
            cur.setLength(cur.length() - 1); used[i] = false;   // undo the choice
        }
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        used = new boolean[s.length()];
        go();
        System.out.print(out);
    }
}
