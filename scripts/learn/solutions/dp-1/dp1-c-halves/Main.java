import java.util.*;

public class Main {
    static HashMap<Long, Long> memo = new HashMap<>();

    static long f(long k) {
        if (k == 0) return 1;
        Long hit = memo.get(k);
        if (hit != null) return hit;
        long v = f(k / 2) + f(k / 3);
        memo.put(k, v);
        return v;
    }

    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        System.out.println(f(n));
    }
}
