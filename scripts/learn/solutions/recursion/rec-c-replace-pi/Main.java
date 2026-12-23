import java.util.*;

public class Main {
    static String s;
    static StringBuilder out = new StringBuilder();

    static void go(int i) {
        if (i >= s.length()) return;
        if (s.charAt(i) == 'p' && i + 1 < s.length() && s.charAt(i + 1) == 'i') { out.append("3.14"); go(i + 2); }
        else { out.append(s.charAt(i)); go(i + 1); }
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        go(0);
        System.out.println(out);
    }
}
