import java.util.*;

public class Main {
    static int n;
    static boolean[] used = new boolean[20];

    static long go(int pos) {
        if (pos > n) return 1;
        long total = 0;
        for (int v = 1; v <= n; v++) {
            if (used[v] || (v % pos != 0 && pos % v != 0)) continue;   // rule checked now
            used[v] = true;
            total += go(pos + 1);
            used[v] = false;
        }
        return total;
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        System.out.println(go(1));
    }
}
