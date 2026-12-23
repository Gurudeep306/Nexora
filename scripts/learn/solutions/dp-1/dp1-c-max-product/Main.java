import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        long hi = a[0], lo = a[0], best = a[0];    // largest and smallest product ending here
        for (int i = 1; i < n; i++) {
            long x = a[i];
            long nh = Math.max(x, Math.max(hi * x, lo * x));
            long nl = Math.min(x, Math.min(hi * x, lo * x));
            hi = nh; lo = nl;
            best = Math.max(best, hi);
        }
        System.out.println(best);
    }
}
