import java.util.*;

public class Main {
    static int n, cnt = 0;
    static char[] path;
    static StringBuilder out = new StringBuilder();

    static void go(int len) {
        if (len == n) { out.append(path).append('\n'); cnt++; return; }
        path[len] = '0'; go(len + 1);
        if (len == 0 || path[len - 1] == '0') {     // a 1 may not follow a 1
            path[len] = '1'; go(len + 1);
        }
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        path = new char[n];
        go(0);
        System.out.print(cnt + "\n" + out);
    }
}
