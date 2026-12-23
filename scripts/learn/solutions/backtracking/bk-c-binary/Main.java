import java.util.*;

public class Main {
    static int n;
    static char[] path;
    static StringBuilder out = new StringBuilder();

    static void go(int len) {
        if (len == n) { out.append(path).append('\n'); return; }
        for (char bit = '0'; bit <= '1'; bit++) {
            path[len] = bit;                       // choose
            go(len + 1);                           // explore
        }
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        path = new char[n];
        go(0);
        System.out.print(out);
    }
}
