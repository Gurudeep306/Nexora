import java.util.*;

public class Main {
    static int n, k, seen = 0;
    static char[] path;

    static boolean go(int len) {
        if (len == n) return ++seen == k;
        for (char ch = 'a'; ch <= 'c'; ch++) {
            if (len > 0 && path[len - 1] == ch) continue;   // neighbours must differ
            path[len] = ch;
            if (go(len + 1)) return true;                   // stop at the k-th
        }
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt(); k = sc.nextInt();
        path = new char[n];
        System.out.println(go(0) ? new String(path) : "-1");
    }
}
