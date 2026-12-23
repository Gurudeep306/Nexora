import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long rev = 0;
        for (long m = n; m > 0; m /= 10) rev = rev * 10 + m % 10;   // work on a copy
        System.out.println(rev == n ? "YES" : "NO");
    }
}
