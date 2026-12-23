import java.util.*;

public class Main {
    static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    static String d;
    static char[] path;
    static int cnt = 0;
    static StringBuilder out = new StringBuilder();

    static void go(int i) {
        if (i == d.length()) { out.append(path).append('\n'); cnt++; return; }
        for (char ch : KEYS[d.charAt(i) - '0'].toCharArray()) { path[i] = ch; go(i + 1); }
    }

    public static void main(String[] args) {
        d = new Scanner(System.in).next();
        path = new char[d.length()];
        go(0);
        System.out.print(cnt + "\n" + out);
    }
}
