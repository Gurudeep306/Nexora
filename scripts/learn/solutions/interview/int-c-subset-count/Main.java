import java.util.*;

public class Main {
    static int n;
    static long k, cnt = 0;
    static long[] a;

    static void go(int i, long sum) {     // decide player i: out, then in
        if (i == n) { if (sum == k) cnt++; return; }
        go(i + 1, sum);
        go(i + 1, sum + a[i]);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt(); k = sc.nextLong();
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        go(0, 0);
        if (k == 0) cnt--;                // the empty group does not count
        System.out.println(cnt);
    }
}
