import java.util.*;

public class Main {
    static String s;

    static boolean pal(int i, int j) {
        if (i >= j) return true;                    // 0 or 1 letters
        if (s.charAt(i) != s.charAt(j)) return false;
        return pal(i + 1, j - 1);                   // the middle decides
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        System.out.println(pal(0, s.length() - 1) ? "YES" : "NO");
    }
}
