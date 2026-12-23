import java.util.*;

public class Main {
    static int n;
    static boolean[][] pal;

    static long go(int i) {
        if (i == n) return 1;
        long total = 0;
        for (int j = i; j < n; j++)
            if (pal[i][j]) total += go(j + 1);    // first piece s[i..j], then cut the rest
        return total;
    }

    public static void main(String[] args) {
        String s = new Scanner(System.in).next();
        n = s.length();
        pal = new boolean[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                pal[i][j] = s.charAt(i) == s.charAt(j) && (j - i < 2 || pal[i + 1][j - 1]);
        System.out.println(go(0));
    }
}
