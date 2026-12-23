import java.util.*;

public class Main {
    static String s;
    static StringBuilder out = new StringBuilder();

    static void go(int i) {
        if (i == s.length()) return;
        if (i == 0 || s.charAt(i) != s.charAt(i - 1)) out.append(s.charAt(i));   // first of its run
        go(i + 1);
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        go(0);
        System.out.println(out);
    }
}
